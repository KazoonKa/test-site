/*
 * ModLoader - temporary, local-only texture packs for Boxel Repacked.
 *
 * Flow: launcher screen -> person picks a .zip -> files are checked against a whitelist
 * -> accepted files become in-memory blob URLs -> the game scripts are loaded afterwards,
 * so AssetManager sees the pack's sounds from its very first request.
 *
 * Nothing is uploaded or stored. Reloading the page returns to the launcher.
 *
 * Only the paths listed in ALLOWED can be replaced (sounds, menu images, fonts).
 * Everything else in a pack - js/, levels/, css/, readmes, stray files - is ignored.
 */
(function (window) {
    'use strict';

    var MAX_ZIP_BYTES = 64 * 1024 * 1024;    // the .zip itself
    var MAX_FILE_BYTES = 25 * 1024 * 1024;   // any single accepted file, unpacked
    var MAX_TOTAL_BYTES = 120 * 1024 * 1024; // all accepted files together, unpacked
    var BLOCKED_FOLDERS = ['js', 'levels', 'css']; // explicitly never read, at any depth

    // ---- whitelist -------------------------------------------------------------------
    var ALLOWED = {};
    function allow(path, kind, mime, families) {
        ALLOWED[path.toLowerCase()] = { path: path, kind: kind, mime: mime, families: families || [] };
    }
    ['music', 'impact', 'select', 'jump', 'success', 'collect'].forEach(function (n) {
        allow('sounds/' + n + '.mp3', 'sound', 'audio/mpeg');
    });
    allow('img/banner.png', 'image', 'image/png');
    ['icon.png', 'icon16.png', 'icon48.png', 'icon128.png'].forEach(function (n) { allow('img/icons/' + n, 'image', 'image/png'); });
    ['add-icon.svg', 'google-icon.svg', 'youtube-icon.svg'].forEach(function (n) { allow('img/icons/' + n, 'image', 'image/svg+xml'); });
    [
        ['prstart', ['prstart']],
        ['Roboto-Regular', ['Roboto']],
        ['Roboto-Black', ['RobotoBlack']],
        ['Boxel-Icons', ['icons', 'Boxel Icons']],
        ['materia-icons', ['Material Icons']]
    ].forEach(function (f) {
        ['woff2', 'woff'].forEach(function (ext) { allow('fonts/' + f[0] + '.' + ext, 'font', 'font/' + ext, f[1]); });
    });

    // ---- state -----------------------------------------------------------------------
    // Canvas sizes, all 9:16 (480 wide is 853.33 tall, rounded to 854). The game derives every size from the canvas width.
    var RESOLUTIONS = { 1440: [1440, 2560], 1080: [1080, 1920], 720: [720, 1280], 480: [480, 854], 360: [360, 640] };
    var DEFAULT_RESOLUTION = 1080;
    var LOAD_TIMEOUT_MS = 30000; // never leave the launcher up forever if the game fails to load
    var MIN_LOADING_MS = 700;    // avoid a one-frame flash of the loading animation

    var ModLoader = {
        resolution: DEFAULT_RESOLUTION, // canvas width chosen in the launcher
        pack: null,      // { name, files: [{path, kind, mime, bytes, url}], report: [{path, status, reason}] }
        manifest: null,  // patched asset manifest for AssetManager, or null to use the default assets.json
        scripts: []
    };
    window.ModLoader = ModLoader;

    // ---- zip reading -----------------------------------------------------------------
    function classify(rawPath) {
        var path = rawPath.replace(/\\/g, '/').replace(/^(\.\/)+/, '').replace(/^\/+/, '');
        var segs = path.split('/');
        var lower = segs.map(function (s) { return s.toLowerCase(); });
        if (lower.indexOf('__macosx') >= 0) return { ignore: 'system file' };
        if (segs[segs.length - 1].charAt(0) === '.') return { ignore: 'hidden file' };
        var folders = lower.slice(0, -1);
        for (var i = 0; i < folders.length; i++) {
            if (BLOCKED_FOLDERS.indexOf(folders[i]) >= 0) return { ignore: folders[i] + '/ folder is not allowed' };
        }
        if (ALLOWED[lower.join('/')]) return { entry: ALLOWED[lower.join('/')] };
        // a single wrapper folder (MyPack/sounds/jump.mp3) is fine
        if (lower.length > 2 && ALLOWED[lower.slice(1).join('/')]) return { entry: ALLOWED[lower.slice(1).join('/')] };
        return { ignore: 'not a replaceable file' };
    }

    function sniff(entry, bytes) {
        if (!bytes.length) return 'empty file';
        if (entry.kind === 'sound') {
            var id3 = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
            var sync = bytes[0] === 0xFF && (bytes[1] & 0xE0) === 0xE0;
            return (id3 || sync) ? null : 'not a valid mp3';
        }
        if (entry.kind === 'font') {
            var tag = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
            return (tag === 'wOFF' || tag === 'wOF2') ? null : 'not a valid font';
        }
        if (entry.mime === 'image/png') {
            return (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) ? null : 'not a valid png';
        }
        if (entry.mime === 'image/svg+xml') {
            var text = new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 200000)));
            if (text.indexOf('<svg') < 0) return 'not a valid svg';
            if (/<script|\son\w+\s*=/i.test(text)) return 'svg contains scripts';
        }
        return null;
    }

    // Reads a .zip File and returns a pack. Rejects with an Error whose message is safe to show.
    ModLoader.readZip = function (file) {
        if (!window.JSZip) return Promise.reject(new Error('The zip reader failed to load. Reload the page and try again.'));
        if (!/\.zip$/i.test(file.name)) return Promise.reject(new Error('Pick a .zip file.'));
        if (file.size > MAX_ZIP_BYTES) return Promise.reject(new Error('That zip is over ' + (MAX_ZIP_BYTES / 1048576) + ' MB.'));

        return window.JSZip.loadAsync(file).then(function (zip) {
            var report = [], files = [], seen = {}, total = 0, jobs = [];
            zip.forEach(function (relPath, zipEntry) {
                if (zipEntry.dir) return;
                var c = classify(relPath);
                if (c.ignore) { report.push({ path: relPath, status: 'ignored', reason: c.ignore }); return; }
                var entry = c.entry;
                if (seen[entry.path]) { report.push({ path: relPath, status: 'ignored', reason: 'duplicate of ' + entry.path }); return; }
                var declared = zipEntry._data && zipEntry._data.uncompressedSize;
                if (declared > MAX_FILE_BYTES) { report.push({ path: relPath, status: 'ignored', reason: 'file is too large' }); return; }
                seen[entry.path] = true;
                jobs.push(zipEntry.async('uint8array').then(function (bytes) {
                    var problem = bytes.length > MAX_FILE_BYTES ? 'file is too large' : sniff(entry, bytes);
                    if (!problem && total + bytes.length > MAX_TOTAL_BYTES) problem = 'pack is too large overall';
                    if (problem) { report.push({ path: relPath, status: 'ignored', reason: problem }); return; }
                    total += bytes.length;
                    files.push({ path: entry.path, kind: entry.kind, mime: entry.mime, families: entry.families, bytes: bytes, from: relPath });
                    report.push({ path: relPath, status: 'applied', reason: 'replaces ' + entry.path });
                }));
            });
            return Promise.all(jobs).then(function () {
                report.sort(function (a, b) { return (a.status === b.status ? a.path.localeCompare(b.path) : (a.status === 'applied' ? -1 : 1)); });
                if (!files.length) {
                    throw new Error('No usable files found. A pack can replace files in sounds/, img/ and fonts/.');
                }
                files.forEach(function (f) { f.url = URL.createObjectURL(new Blob([f.bytes], { type: f.mime })); });
                return { name: file.name, files: files, report: report };
            });
        }, function () {
            throw new Error('That file could not be read as a zip. It may be damaged.');
        });
    };

    ModLoader.setPack = function (pack) {
        ModLoader.clearPack();
        ModLoader.pack = pack;
    };
    ModLoader.clearPack = function () {
        if (ModLoader.pack) ModLoader.pack.files.forEach(function (f) { URL.revokeObjectURL(f.url); });
        ModLoader.pack = null;
        ModLoader.manifest = null;
    };

    // ---- applying a pack ---------------------------------------------------------------
    function normalizeSrc(s) { return (s || '').replace(/^(\.\/)+/, '').toLowerCase(); }

    function applyImages(pack) {
        var map = {};
        pack.files.forEach(function (f) { if (f.kind === 'image') map[f.path.toLowerCase()] = f.url; });
        var imgs = document.querySelectorAll('img[src]');
        for (var i = 0; i < imgs.length; i++) {
            var hit = map[normalizeSrc(imgs[i].getAttribute('src'))];
            if (hit) imgs[i].src = hit;
        }
        var icons = document.querySelectorAll('link[rel~="icon"]');
        for (var j = 0; j < icons.length; j++) {
            var hit2 = map[normalizeSrc(icons[j].getAttribute('href'))];
            if (hit2) icons[j].href = hit2;
        }
    }

    function applyFonts(pack) {
        if (!window.FontFace || !document.fonts) return Promise.resolve();
        var loads = [];
        pack.files.forEach(function (f) {
            if (f.kind !== 'font') return;
            f.families.forEach(function (family) {
                var face = new FontFace(family, f.bytes.slice(0).buffer);
                loads.push(face.load().then(function () { document.fonts.add(face); }, function () { /* bad font: keep default */ }));
            });
        });
        return Promise.all(loads);
    }

    // Builds the asset manifest with the pack's sounds swapped in. The ".mp3" fragment is not sent
    // to the server for blob URLs; it only lets SoundJS recognise the file type.
    function buildManifest(pack) {
        var sounds = {};
        pack.files.forEach(function (f) { if (f.kind === 'sound') sounds[f.path.toLowerCase()] = f.url; });
        return fetch('assets.json').then(function (r) {
            if (!r.ok) throw new Error('assets.json ' + r.status);
            return r.json();
        }).then(function (json) {
            return json.manifest.map(function (item) {
                var copy = {};
                for (var k in item) copy[k] = item[k];
                var url = sounds[normalizeSrc(item.src)];
                if (url) copy.src = url + '#.mp3';
                return copy;
            });
        });
    }

    // ---- booting the game ----------------------------------------------------------------
    // SoundJS calls its preload-complete handler twice per sound and clears the sound's instance list
    // after the first call, which throws if a sound was already started (the music, when a pack is on).
    // This keeps the same behaviour but tolerates the repeat call. Only applied while a pack is active.
    function patchSoundJS() {
        var proto = window.createjs && createjs.AbstractPlugin && createjs.AbstractPlugin.prototype;
        if (!proto || proto._modLoaderPatched) return;
        proto._handlePreloadComplete = function (e) {
            var src = e.target.getItem().src;
            this._audioSources[src] = e.result;
            var list = this._soundInstances[src];
            if (!list) return;
            for (var i = 0; i < list.length; i++) list[i].setPlaybackResource(e.result);
            this._soundInstances[src] = null;
        };
        proto._modLoaderPatched = true;
    }

    function loadScriptsInOrder(list) {
        return list.reduce(function (chain, src) {
            return chain.then(function () {
                return new Promise(function (resolve) {
                    var s = document.createElement('script');
                    s.src = src;
                    s.async = false;
                    s.onload = function () { if (ModLoader.pack && /soundjs/i.test(src)) patchSoundJS(); resolve(); };
                    s.onerror = function () { console.error('ModLoader: failed to load ' + src); resolve(); };
                    document.body.appendChild(s);
                });
            });
        }, Promise.resolve());
    }

    // The game reads canvas.width/height once, when Game.js runs, so this must happen before the scripts load.
    ModLoader.applyResolution = function () {
        var size = RESOLUTIONS[ModLoader.resolution] || RESOLUTIONS[DEFAULT_RESOLUTION];
        var canvas = document.getElementById('gameCanvas');
        if (canvas) { canvas.width = size[0]; canvas.height = size[1]; }
    };

    function whenGameReady() {
        return new Promise(function (resolve) {
            var t0 = Date.now();
            (function check() {
                if ((window.Game && window.Game.ready === true) || Date.now() - t0 > LOAD_TIMEOUT_MS) resolve();
                else setTimeout(check, 100);
            }());
        });
    }

    ModLoader.start = function () {
        ModLoader.applyResolution();
        var pack = ModLoader.pack;
        var prep = Promise.resolve();
        if (pack) {
            applyImages(pack);
            prep = applyFonts(pack).then(function () { return buildManifest(pack); }).then(function (m) {
                ModLoader.manifest = m;
            }, function (err) {
                console.warn('ModLoader: could not patch the asset manifest, using default sounds.', err);
            });
        }
        return prep.then(function () { return loadScriptsInOrder(ModLoader.scripts); });
    };

    // ---- launcher UI -----------------------------------------------------------------------
    ModLoader.init = function (options) {
        ModLoader.scripts = options.scripts || [];
        var $ = function (id) { return document.getElementById(id); };
        var root = $('mod-launcher'), card = $('ml-card'), input = $('ml-file'), zone = $('ml-zone');
        var packBox = $('ml-pack'), packName = $('ml-pack-name'), packCount = $('ml-pack-count'), fileList = $('ml-files');
        var remove = $('ml-remove'), errorBox = $('ml-error'), busy = $('ml-busy'), play = $('ml-play');
        var controls = $('ml-controls'), loading = $('ml-loading'), resSelect = $('ml-res'), resHint = $('ml-res-hint');
        var token = 0;

        function showError(msg) { errorBox.textContent = msg; errorBox.hidden = !msg; }
        function render() {
            var pack = ModLoader.pack;
            zone.hidden = !!pack;
            packBox.hidden = !pack;
            play.textContent = pack ? 'Play with pack' : 'Play';
            if (!pack) return;
            var applied = pack.report.filter(function (r) { return r.status === 'applied'; }).length;
            var ignored = pack.report.length - applied;
            packName.textContent = pack.name;
            packCount.textContent = applied + (applied === 1 ? ' file' : ' files') + ' will be used' + (ignored ? ', ' + ignored + ' ignored' : '');
            fileList.innerHTML = '';
            pack.report.forEach(function (r) {
                var li = document.createElement('li');
                li.className = r.status === 'ignored' ? 'is-ignored' : '';
                var tag = document.createElement('span'); tag.className = 'ml-tag'; tag.textContent = r.status === 'applied' ? 'used' : 'ignored';
                var text = document.createElement('span'); text.textContent = r.path + ' (' + r.reason + ')';
                li.appendChild(tag); li.appendChild(text);
                fileList.appendChild(li);
            });
        }

        function handleFile(file) {
            if (!file) return;
            var mine = ++token;
            showError('');
            busy.hidden = false;
            ModLoader.readZip(file).then(function (pack) {
                if (mine !== token) { pack.files.forEach(function (f) { URL.revokeObjectURL(f.url); }); return; }
                ModLoader.setPack(pack);
            }, function (err) {
                if (mine === token) showError(err.message);
            }).then(function () {
                if (mine !== token) return;
                busy.hidden = true;
                input.value = '';
                render();
            });
        }

        zone.addEventListener('click', function () { input.click(); });
        input.addEventListener('change', function () { handleFile(input.files[0]); });
        remove.addEventListener('click', function () { token++; ModLoader.clearPack(); showError(''); render(); });

        ['dragenter', 'dragover'].forEach(function (t) {
            card.addEventListener(t, function (e) { e.preventDefault(); card.classList.add('is-dragging'); });
        });
        ['dragleave', 'drop'].forEach(function (t) {
            card.addEventListener(t, function (e) { e.preventDefault(); if (t === 'drop' || !card.contains(e.relatedTarget)) card.classList.remove('is-dragging'); });
        });
        card.addEventListener('drop', function (e) { handleFile(e.dataTransfer && e.dataTransfer.files[0]); });
        // dropping a file outside the card must not navigate away from the game
        window.addEventListener('dragover', function (e) { e.preventDefault(); });
        window.addEventListener('drop', function (e) { e.preventDefault(); });

        function updateResolution() {
            ModLoader.resolution = parseInt(resSelect.value, 10) || DEFAULT_RESOLUTION;
            var size = RESOLUTIONS[ModLoader.resolution];
            resHint.textContent = size[0] + ' x ' + size[1] + '. Lower settings run smoother on slower devices.';
        }
        resSelect.addEventListener('change', updateResolution);
        updateResolution();

        play.addEventListener('click', function () {
            var startedAt = Date.now();
            controls.hidden = true;
            loading.hidden = false;
            var sub = root.querySelector('.ml-sub');
            if (sub) sub.textContent = 'Getting everything ready.';
            ModLoader.start().then(whenGameReady).then(function () {
                var wait = Math.max(0, MIN_LOADING_MS - (Date.now() - startedAt));
                setTimeout(function () { root.hidden = true; }, wait);
            });
        });

        render();
    };
}(window));
