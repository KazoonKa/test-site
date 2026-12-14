const CONFIG = {
    globalEmbedHosts: [
        'https://hg2.onga.io',
        'https://g2.percentage.onl'
    ],

    globalAllowedEmbedDomains: [
        'onga.io',
        'percentage.onl'
    ],

    globalPlayBaseUrls: [
        'https://onga.io',
        'https://percentage.onl'
    ],

    settings: {
        disableDelay: 60000, // 60-second delay to show modal
        allowDirectAccess: false
    },

    games: [
        {
            id: 'bobtherobber2',
            name: 'Bob the Robber 2'
        },
        {
            id: 'bomberman',
            name: 'Bomberman'
        },
        {
            id: 'boxelrebound',
            name: 'Boxel Rebound',
            embedHosts: ['https://embed.boxelrebound.net'],
            allowedEmbedDomains: ['boxelrebound.net'],
            playUrls: ['https://boxelrebound.net']
        },
        {
            id: 'boxingphysics2',
            name: 'Boxing Physics 2'
        },
        {
            id: 'boxingrandom',
            name: 'Boxing Random'
        },
        {
            id: 'breakingthebank',
            name: 'Breaking the Bank'
        },
        {
            id: 'btd2',
            name: 'Bloons Towner Defense 2'
        },
        {
            id: 'btd3',
            name: 'Bloons Tower Defense 3'
        },
        {
            id: 'btd4',
            name: 'Bloons Tower Defense 4'
        },
        {
            id: 'bubblespinner',
            name: 'Bubble Spinner'
        },
        {
            id: 'bubbletanks2',
            name: 'Bubble Tanks 2'
        },
        {
            id: 'burgerandfrights',
            name: 'Burger and Frights'
        },
        {
            id: 'burritobison',
            name: 'Burritobison'
        },
        {
            id: 'cactusmccoy',
            name: 'Cactus McCoy'
        },
        {
            id: 'cactusmccoy2',
            name: 'Cactus McCoy 2'
        },
        {
            id: 'canopy',
            name: 'Canopy'
        },
        {
            id: 'castlevania',
            name: 'Castle Vania'
        },
        {
            id: 'castlevaniaariaofsorrow',
            name: 'Castle Vania Aria of Sorrow'
        },
        {
            id: 'castlevaniaiii',
            name: 'Castle Vania III'
        },
        {
            id: 'cavechaos',
            name: 'Cave Chaos'
        },
        {
            id: 'celeste',
            name: 'Celeste'
        },
        {
            id: 'cellmachine',
            name: 'Cell Machine'
        },
        {
            id: 'changetype',
            name: 'Change Type'
        },
        {
            id: 'cheesedreams',
            name: 'Cheese Dreams'
        },
        {
            id: 'chess',
            name: 'Chess'
        },
        {
            id: 'chibiknights',
            name: 'Chibi Knights'
        },
        {
            id: 'chisel',
            name: 'Chisel'
        },
        {
            id: 'chisel2',
            name: 'Chisel 2'
        },
        {
            id: 'chooseyourweapon',
            name: 'Choose Your Weapon'
        },
        {
            id: 'chooseyourweapon2',
            name: 'Choose Your Weapon 2'
        },
        {
            id: 'chooseyourweapon3',
            name: 'Choose Your Weapon 3'
        },
        {
            id: 'chromedino',
            name: 'Chrome Dino'
        },
        {
            id: 'chromedinogame',
            name: 'Chrome Dino Game'
        },
        {
            id: 'chronotrigger',
            name: 'Chrono Trigger'
        },
        {
            id: 'clickerheroes',
            name: 'Clicker Heroes'
        },
        {
            id: 'clusterrush',
            name: 'Cluster Rush'
        },
        {
            id: 'colorswitch',
            name: 'Color Switch'
        },
        {
            id: 'comixzone',
            name: 'Comix Zone'
        },
        {
            id: 'connect4',
            name: 'Connect 4'
        },
        {
            id: 'contra',
            name: 'Contra'
        },
        {
            id: 'contraiii',
            name: 'Contra 3'
        },
        {
            id: 'controlcraft2',
            name: 'Control Craft 2'
        },
        {
            id: 'cookingmama',
            name: 'Cooking Mama'
        },
        {
            id: 'corporationinc',
            name: 'Corporation Inc'
        },
        {
            id: 'crazytunnel3d',
            name: 'Crazy Tunnel 3D'
        },
        {
            id: 'crossyroad',
            name: 'Crossy Road'
        },
        {
            id: 'crushthecastle',
            name: 'Crush the Castle'
        },
        {
            id: 'crushthecastle2',
            name: 'Crush the Castle 2'
        },
        {
            id: 'csgoclicker',
            name: 'Csgo Clicker'
        },
        {
            id: 'cubefield',
            name: 'Cube Field'
        },
        {
            id: 'cuttherope',
            name: 'Cut the Rope'
        },
        {
            id: 'stacktris',
            name: 'Stacktris',
            embedHosts: ['https://embed.stacktris.net'],
            allowedEmbedDomains: ['stacktris.net'],
            playUrls: ['https://stacktris.net']
        },
    ]
};

function normalizeUrl(url) {
    if (!url) return '';
    if (/^https?:\/\//.test(url)) return url;
    return 'https://' + url;
}

function normalizeDomain(domain) {
    return domain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
}

function dedupe(items) {
    return [...new Set(items.filter(Boolean))];
}

function findGame(gameId) {
    return CONFIG.games.find(g => g.id === gameId) || null;
}

function getResolvedEmbedHosts(gameId) {
    const game = findGame(gameId);
    return dedupe([
        ...CONFIG.globalEmbedHosts,
        ...((game && game.embedHosts) || [])
    ]);
}

function getResolvedAllowedEmbedDomains(gameId) {
    const game = findGame(gameId);
    return dedupe([
        ...CONFIG.globalAllowedEmbedDomains,
        ...((game && game.allowedEmbedDomains) || [])
    ]);
}

function getGameSpecificAllowedEmbedDomains(gameId) {
    const game = findGame(gameId);
    return dedupe(((game && game.allowedEmbedDomains) || []).map(normalizeDomain));
}

function getGameSpecificPlayUrls(gameId) {
    const game = findGame(gameId);
    return dedupe((((game && game.playUrls) || []).map(normalizeUrl)));
}

function getGlobalPlayUrls() {
    return dedupe(CONFIG.globalPlayBaseUrls.map(normalizeUrl));
}

function getResolvedPlayUrls(gameId) {
    const gameSpecificPlayUrls = getGameSpecificPlayUrls(gameId);

    if (gameSpecificPlayUrls.length > 0) {
        return gameSpecificPlayUrls;
    }

    return getGlobalPlayUrls();
}

function getAllBaseUrls() {
    return CONFIG.globalEmbedHosts;
}

function getGameAllowedDomains(gameId) {
    return getResolvedAllowedEmbedDomains(gameId).map(normalizeDomain);
}

function getAllGameUrls(gameId) {
    return getResolvedEmbedHosts(gameId).map(baseUrl => ({
        url: `${baseUrl}/${gameId}/`,
        baseUrl: baseUrl
    }));
}

function getGamesList() {
    return CONFIG.games.sort((a, b) => a.name.localeCompare(b.name));
}

function getHostnameFromUrl(url) {
    if (!url) return '';

    try {
        return new URL(url).hostname;
    } catch (e) {
        return '';
    }
}

function getEmbeddingHostname() {
    if (!isEmbedded()) {
        return window.location.hostname;
    }

    const referrerHostname = getHostnameFromUrl(document.referrer);
    if (referrerHostname) {
        return referrerHostname;
    }

    const ancestorOrigins = window.location.ancestorOrigins;
    if (ancestorOrigins && ancestorOrigins.length > 0) {
        const ancestorHostname = getHostnameFromUrl(ancestorOrigins[0]);
        if (ancestorHostname) {
            return ancestorHostname;
        }
    }

    return '';
}

function isDomainAllowed() {
    const currentDomain = getEmbeddingHostname();
    const gameId = getCurrentGameId();

    if (!currentDomain) {
        return false;
    }

    return getResolvedAllowedEmbedDomains(gameId).some(domain => {
        const cleanDomain = normalizeDomain(domain);

        return currentDomain === cleanDomain || currentDomain.endsWith('.' + cleanDomain);
    });
}

function isEmbedded() {
    try {
        return window.parent !== window;
    } catch (e) {
        return true;
    }
}

function isDirectAccess() {
    return !isEmbedded();
}

function clearGameContent() {
    const body = document.body;
    const modals = document.querySelectorAll('#embed-protection-modal');

    body.innerHTML = '';

    modals.forEach(modal => {
        body.appendChild(modal);
    });

    body.style.margin = '0';
    body.style.padding = '0';
    body.style.overflow = 'hidden';
    body.style.backgroundColor = '#000';
}

function preventDevTools() {
    document.addEventListener('contextmenu', e => e.preventDefault());

    document.addEventListener('keydown', e => {
        if (e.key === 'F12' ||
            (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) ||
            (e.ctrlKey && e.key === 'U')) {
            e.preventDefault();
            return false;
        }
    });

    document.addEventListener('selectstart', e => e.preventDefault());
    document.addEventListener('dragstart', e => e.preventDefault());
}

function getCurrentGameId() {
    const path = window.location.pathname;
    const segments = path.split('/').filter(segment => segment);
    const availableGameIds = new Set(CONFIG.games.map(game => game.id));

    for (const segment of segments) {
        if (availableGameIds.has(segment)) {
            return segment;
        }
    }

    return null;
}

function getAllowedDomainsForCurrentGame() {
    const gameId = getCurrentGameId();
    return getResolvedAllowedEmbedDomains(gameId).map(normalizeDomain);
}

function getPlayUrlsForCurrentGame() {
    const gameId = getCurrentGameId();
    return getResolvedPlayUrls(gameId);
}

function getDomainLabel(url) {
    return new URL(url).hostname.replace(/^www\./, '');
}

function isPagesDevAccess() {
    const hostname = window.location.hostname;
    return hostname === 'pages.dev' || hostname.endsWith('.pages.dev');
}

function getPreferredPublicUrl() {
    const gameId = getCurrentGameId();
    const playUrls = getResolvedPlayUrls(gameId);
    return playUrls[0] || normalizeUrl(CONFIG.globalPlayBaseUrls[0]);
}

function getCurrentGameName() {
    const gameId = getCurrentGameId();
    const game = findGame(gameId);
    return (game && game.name) || 'Full Game';
}

function redirectPagesDevAccess() {
    if (!isPagesDevAccess()) {
        return false;
    }

    const targetUrl = getPreferredPublicUrl();
    if (!targetUrl) {
        return false;
    }

    window.location.replace(targetUrl);
    return true;
}

function getPlayOptionMarkup(url, isPrimary, gameName) {
    const hostname = getDomainLabel(url);

    return `
        <div style="border: 1px solid ${isPrimary ? '#bfdbfe' : '#e2e8f0'}; background: ${isPrimary ? '#eff6ff' : '#ffffff'};
                    border-radius: 12px; padding: 12px; text-align: left;">
            <p style="margin: 0 0 10px 0; color: #0f172a; font-size: 15px; line-height: 1.35; font-weight: 700; word-break: break-word;">
                ${hostname}
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                <a href="${url}"
                   target="_blank"
                   rel="noopener noreferrer"
                   style="flex: 999 1 220px; min-height: 42px; display: inline-flex; align-items: center; justify-content: center;
                          background: ${isPrimary ? '#2563eb' : '#0f172a'}; color: white; text-decoration: none;
                          padding: 10px 14px; border-radius: 9px; font-weight: 600; font-size: 14px; text-align: center; box-sizing: border-box;">
                    Play ${gameName}
                </a>
                <button
                    type="button"
                    data-copy-play-url="${url}"
                    style="flex: 0 0 auto; min-width: 84px; min-height: 42px; border: 1px solid #cbd5e1; background: #fff; color: #1f2937;
                           padding: 10px 14px; border-radius: 9px; font-weight: 600; cursor: pointer; font-size: 14px; box-sizing: border-box;">
                    Copy
                </button>
            </div>
        </div>
    `;
}

function showProtectionModal() {
    clearGameContent();

    const modal = document.createElement('div');
    modal.id = 'embed-protection-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.95);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 99999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    `;

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        padding: clamp(18px, 4vw, 24px);
        border-radius: 18px;
        width: min(460px, calc(100vw - 20px));
        max-width: 460px;
        max-height: min(88vh, 680px);
        overflow-y: auto;
        box-sizing: border-box;
        text-align: center;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
        position: relative;
    `;

    const playUrls = getPlayUrlsForCurrentGame();
    const gameName = getCurrentGameName();
    const playOptionsHtml = playUrls.map((url, index) => getPlayOptionMarkup(url, index === 0, gameName)).join('');

    modalContent.innerHTML = `
        <div style="margin-bottom: 18px;">
            <h2 style="color: #ef4444; margin: 0 0 8px 0; font-size: clamp(22px, 5vw, 24px); font-weight: 700;text-transform:uppercase;">Play the full game</h2>
            <p style="margin: 0; color: #475569; font-size: 14px; line-height: 1.45;">
                Open the ad-free version on one of our sites.
            </p>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px;">
            ${playOptionsHtml}
        </div>
    `;

    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    modal.querySelectorAll('[data-copy-play-url]').forEach(button => {
        button.addEventListener('click', () => {
            window.copyToClipboard(button.dataset.copyPlayUrl, button);
        });
    });

    document.body.style.pointerEvents = 'none';
    modal.style.pointerEvents = 'auto';

    preventDevTools();
}

function initEmbedProtection() {
    const pathname = window.location.pathname;
    const protectionDisabled = document.body && document.body.dataset.disableEmbedProtection === 'true';

    if (protectionDisabled) {
        return;
    }

    if (pathname === '/' || pathname === '/index.html' || pathname === '') {
        return;
    }

    const shouldBlockForDomain = !isDomainAllowed();
    const shouldBlockForDirectAccess = isDirectAccess() && !CONFIG.settings.allowDirectAccess;

    if (shouldBlockForDomain || shouldBlockForDirectAccess) {
        setTimeout(() => {
            showProtectionModal();
        }, CONFIG.settings.disableDelay);
    }
}

function startProtection() {
    setTimeout(initEmbedProtection, 100);
}

if (!redirectPagesDevAccess()) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startProtection);
    } else {
        startProtection();
    }
}

window.copyToClipboard = function (text, button) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showCopyFeedback(button);
        }).catch(err => {
            console.error('Clipboard API failed: ', err);
            fallbackCopy(text, button);
        });
    } else {
        fallbackCopy(text, button);
    }
}

function fallbackCopy(text, button) {
    try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);

        if (successful) {
            showCopyFeedback(button);
        } else {
            showCopyError(button);
        }
    } catch (err) {
        console.error('Fallback copy failed: ', err);
        showCopyError(button);
    }
}

function showCopyFeedback(button) {
    const originalText = button.textContent;
    button.textContent = 'Copied!';
    button.classList.add('copied');

    setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('copied');
    }, 2000);
}

function showCopyError(button) {
    const originalText = button.textContent;
    button.textContent = 'Failed';
    button.style.backgroundColor = '#ef4444';

    setTimeout(() => {
        button.textContent = originalText;
        button.style.backgroundColor = '';
    }, 2000);
}

function displayConfig() {
    const baseUrlsDiv = document.getElementById('base-urls');
    const allowedDomainsDiv = document.getElementById('allowed-domains');
    const playUrlsDiv = document.getElementById('play-urls');

    if (!baseUrlsDiv || !allowedDomainsDiv || !playUrlsDiv) return;

    CONFIG.globalEmbedHosts.forEach((url, index) => {
        const urlDiv = document.createElement('div');
        urlDiv.className = 'flex items-center space-x-2';
        urlDiv.innerHTML = `
            <span class="text-sm text-gray-600">${index + 1}.</span>
            <code class="bg-gray-100 px-2 py-1 rounded text-sm">${url}</code>
        `;
        baseUrlsDiv.appendChild(urlDiv);
    });

    CONFIG.globalAllowedEmbedDomains.forEach((domain, index) => {
        const domainDiv = document.createElement('div');
        domainDiv.className = 'flex items-center space-x-2';
        domainDiv.innerHTML = `
            <span class="text-sm text-gray-600">${index + 1}.</span>
            <span class="text-sm text-gray-800">${domain}</span>
        `;
        allowedDomainsDiv.appendChild(domainDiv);
    });

    CONFIG.globalPlayBaseUrls.forEach((url, index) => {
        const urlDiv = document.createElement('div');
        urlDiv.className = 'flex items-center space-x-2';
        urlDiv.innerHTML = `
            <span class="text-sm text-gray-600">${index + 1}.</span>
            <code class="bg-gray-100 px-2 py-1 rounded text-sm">${url}</code>
        `;
        playUrlsDiv.appendChild(urlDiv);
    });
}

function displayOverview() {
    const totalGamesEl = document.getElementById('hero-total-games');
    const globalHostsEl = document.getElementById('hero-global-hosts');
    const overrideGamesEl = document.getElementById('hero-override-games');

    if (!totalGamesEl || !globalHostsEl || !overrideGamesEl) return;

    const overrideGamesCount = CONFIG.games.filter(game => getGameSpecificAllowedEmbedDomains(game.id).length > 0).length;

    totalGamesEl.textContent = String(CONFIG.games.length);
    globalHostsEl.textContent = String(CONFIG.globalEmbedHosts.length);
    overrideGamesEl.textContent = String(overrideGamesCount);
}

function displayEmbedAudit() {
    const auditDiv = document.getElementById('embed-audit');
    const auditCount = document.getElementById('embed-audit-count');

    if (!auditDiv || !auditCount) return;

    const gamesWithSpecificDomains = getGamesList()
        .map(game => ({
            game,
            domains: getGameSpecificAllowedEmbedDomains(game.id)
        }))
        .filter(entry => entry.domains.length > 0);

    auditCount.textContent = `${gamesWithSpecificDomains.length} game${gamesWithSpecificDomains.length === 1 ? '' : 's'} with overrides`;

    if (gamesWithSpecificDomains.length === 0) {
        auditDiv.innerHTML = '<p class="text-sm text-gray-500">No game-specific embed domain overrides configured.</p>';
        return;
    }

    gamesWithSpecificDomains.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'w-full lg:w-auto lg:min-w-[280px] rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3';
        item.innerHTML = `
            <div class="text-sm font-semibold text-gray-800 mb-2">${entry.game.name}</div>
            <div class="flex flex-wrap gap-2">
                ${entry.domains.map(domain => `
                    <span class="audit-chip">${domain}</span>
                `).join('')}
            </div>
        `;
        auditDiv.appendChild(item);
    });
}

function displayGames() {
    const gamesListDiv = document.getElementById('games-list');
    if (!gamesListDiv) return;

    const games = getGamesList();

    games.forEach((game, index) => {
        const gameDiv = document.createElement('div');
        gameDiv.className = 'game-card bg-gray-50 rounded-lg p-4 border border-gray-200';

        const gameUrls = getAllGameUrls(game.id);
        const allowedDomains = getResolvedAllowedEmbedDomains(game.id).map(normalizeDomain);
        const gameSpecificAllowedDomains = getGameSpecificAllowedEmbedDomains(game.id);
        const playUrls = getResolvedPlayUrls(game.id);
        gameDiv.dataset.search = [
            game.name,
            game.id,
            allowedDomains.join(' '),
            playUrls.join(' '),
            gameUrls.map(gameUrl => gameUrl.url).join(' ')
        ].join(' ');

        gameDiv.innerHTML = `
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-3">
                    <span class="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-semibold">
                        ${index + 1}
                    </span>
                    <h3 class="text-lg font-semibold text-gray-800">${game.name}</h3>
                </div>
            </div>
            <div class="space-y-4">
                <div class="space-y-2">
                    <div class="text-sm font-medium text-gray-700">Embed URLs</div>
                ${gameUrls.map((gameUrl, index) => `
                    <div class="flex items-center space-x-2">
                        <span class="text-sm text-gray-600 w-16">URL ${index + 1}:</span>
                        <code class="bg-gray-100 px-2 py-1 rounded text-sm flex-1">${gameUrl.url}</code>
                        <button onclick="copyToClipboard('${gameUrl.url}', this)" 
                                class="copy-btn bg-primary text-white px-3 py-1 rounded text-sm hover:bg-secondary">
                            Copy
                        </button>
                    </div>
                `).join('')}
                </div>
                ${gameSpecificAllowedDomains.length > 0 ? `
                <div class="space-y-1">
                    <div class="text-sm font-medium text-gray-700">Game-Specific Allowed Embed Domains</div>
                    ${gameSpecificAllowedDomains.map((domain, domainIndex) => `
                        <div class="flex items-center space-x-2">
                            <span class="text-sm text-gray-600 w-16">Domain ${domainIndex + 1}:</span>
                            <span class="text-sm text-gray-800">${domain}</span>
                        </div>
                    `).join('')}
                </div>
                ` : ''}
                <div class="space-y-2">
                    <div class="text-sm font-medium text-gray-700">Play URLs</div>
                    ${playUrls.map((url, urlIndex) => `
                        <div class="flex items-center space-x-2">
                            <span class="text-sm text-gray-600 w-16">Play ${urlIndex + 1}:</span>
                            <code class="bg-gray-100 px-2 py-1 rounded text-sm flex-1">${url}</code>
                            <button onclick="copyToClipboard('${url}', this)" 
                                    class="copy-btn bg-primary text-white px-3 py-1 rounded text-sm hover:bg-secondary">
                                Copy
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        gamesListDiv.appendChild(gameDiv);
    });
}

function filterGames() {
    const searchInput = document.getElementById('game-search');
    const resultsCount = document.getElementById('games-count');
    const gamesListDiv = document.getElementById('games-list');
    const noResults = document.getElementById('no-results');

    if (!searchInput || !resultsCount || !gamesListDiv || !noResults) return;

    const query = searchInput.value.trim().toLowerCase();
    const cards = Array.from(gamesListDiv.querySelectorAll('.game-card'));
    let visibleCount = 0;

    cards.forEach(card => {
        const searchableText = (card.dataset.search || '').toLowerCase();
        const isVisible = query === '' || searchableText.includes(query);

        card.style.display = isVisible ? '' : 'none';
        if (isVisible) {
            visibleCount += 1;
        }
    });

    resultsCount.textContent = `${visibleCount} game${visibleCount === 1 ? '' : 's'}`;
    noResults.classList.toggle('hidden', visibleCount !== 0);
}

if (!isPagesDevAccess()) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            displayOverview();
            displayConfig();
            displayEmbedAudit();
            displayGames();
            filterGames();
            const searchInput = document.getElementById('game-search');
            if (searchInput) {
                searchInput.addEventListener('input', filterGames);
            }
        });
    } else {
        displayOverview();
        displayConfig();
        displayEmbedAudit();
        displayGames();
        filterGames();
        const searchInput = document.getElementById('game-search');
        if (searchInput) {
            searchInput.addEventListener('input', filterGames);
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONFIG,
        getAllBaseUrls,
        getAllGameUrls,
        getGamesList,
        getGameAllowedDomains,
        getGameSpecificAllowedEmbedDomains,
        getResolvedEmbedHosts,
        getResolvedAllowedEmbedDomains,
        getResolvedPlayUrls
    };
}

