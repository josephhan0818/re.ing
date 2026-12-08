/**
 * Shared Navbar — re-ing
 * Usage: place <div id="navbar-placeholder"></div> where the <nav> should be,
 * then include this script right after: <script src="PATH/TO/navbar.js"></script>
 * The path to navbar.js automatically determines the root URL.
 */
(function () {
    'use strict';

    // Derive root path from this script's own src attribute.
    // e.g. src="../../navbar.js"  →  root = "../../"
    //      src="navbar.js"        →  root = ""
    var src = document.currentScript ? document.currentScript.getAttribute('src') : 'navbar.js';
    var root = src.split('?')[0].replace(/navbar\.js$/, '');
    var r = root || './';   // use "./" for brand href when root is empty (index page)
    var isFile = window.location.protocol === 'file:';

    // ponytail: clean directory hrefs (e.g. "retwist/", "1-UO", "../#contact") open folder listings under file://; resolve to index.html only for local preview
    function resolveFileHref(href) {
        if (!isFile || !href || /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href)) return href;
        var url;
        try { url = new URL(href, window.location.href); } catch (e) { return href; }
        if (url.protocol !== 'file:') return href;
        var last = url.pathname.split('/').pop();
        if (url.pathname.endsWith('/')) {
            url.pathname += 'index.html';
            return url.href;
        }
        if (last && last.indexOf('.') === -1) {
            url.pathname += '/index.html';
            return url.href;
        }
        return href;
    }
    var items = [
        ['#service-overview', '服務', 'Services', 'サービス', 'Diensten'],
        ['#product-design', '材料與產品', 'Materials & products', '素材と製品', 'Materialen & producten'],
        ['sustainability-cases/', '永續設計案例', 'Sustainability Cases', 'サステナブルデザイン事例', 'Duurzame ontwerpcases'],
        ['srmark/', 'SR MARK', 'SR MARK', 'SR MARK', 'SR MARK'],
        ['retwist/', 'RE:TWIST', 'RE:TWIST', 'RE:TWIST', 'RE:TWIST'],
        ['#mission', '關於 re-ing', 'About re-ing', 're-ingについて', 'Over re-ing'],
        ['#contact', '聯絡我們', 'Contact', 'お問い合わせ', 'Contact']
    ];
    var languageColumn = { zh: 1, en: 2, ja: 3, nl: 4 };


    // Inject canonical navbar CSS — overrides any conflicting per-page CSS
    if (!document.getElementById('navbar-shared-css')) {
        var style = document.createElement('style');
        style.id = 'navbar-shared-css';
        style.textContent = [
            '#re-ing-navbar { background: #fff !important; padding: 1rem 2rem; border-bottom: 1px solid #eee; box-shadow: 0 2px 8px rgba(0,0,0,.1); z-index: 1030; }',
            '#re-ing-navbar, #re-ing-navbar a, #re-ing-navbar button { font-family: "Montserrat", "Noto Sans TC", system-ui, sans-serif !important; line-height: 1.5; }',
            '#re-ing-navbar > .container { width: 100%; max-width: 1320px; margin: 0 auto; padding: 0 .75rem; }',
            '#re-ing-navbar .navbar-brand { margin: 0 1rem 0 0; padding: 0; }',
            '#re-ing-navbar .navbar-brand img { display: block; width: auto; height: 48px; max-height: none; transition: transform .2s ease; }',
            '#re-ing-navbar .navbar-brand:hover img { transform: scale(1.05); }',
            '#re-ing-navbar .navbar-nav { align-items: center; padding: 0; }',
            '#re-ing-navbar .lang-dropdown { display: block; margin: 0; order: 0; }',
            '#re-ing-navbar .nav-link:focus-visible, #re-ing-navbar .navbar-toggler:focus-visible { outline: 2px solid #111; outline-offset: 2px; }',
            '@media (max-width: 1199.98px) { #re-ing-navbar { padding-inline: 1rem; } #re-ing-navbar .navbar-nav { align-items: stretch; padding-top: .75rem; } #re-ing-navbar .navbar-collapse.show { max-height: calc(100dvh - 81px); overflow-y: auto; } }',
            '#re-ing-navbar .nav-link {',
            '    color: #1F2937 !important;',
            '    font-weight: 500;',
            '    font-size: 0.9rem;',
            '    padding: 0.5rem 0.75rem;',
            '    position: relative;',
            '    transition: color 0.3s ease;',
            '    text-decoration: none !important;',
            '    letter-spacing: 0.01em;',
            '}',
            '#re-ing-navbar .nav-link:hover { color: #111 !important; transform: none; text-decoration: underline !important; text-underline-offset: .25em; }',
            '#re-ing-navbar .nav-link::after { content: none; }',
            '#re-ing-navbar .lang-toggle {',
            '    background: transparent !important;',
            '    border: none !important;',
            '    box-shadow: none !important;',
            '    border-radius: 0 !important;',
            '    padding: 0.4rem 0.5rem !important;',
            '    display: flex !important;',
            '    align-items: center !important;',
            '    text-decoration: none !important;',
            '    color: #1F2937;',
            '}',
            '#re-ing-navbar .lang-toggle::after { display: none !important; }',
            '#re-ing-navbar .lang-toggle img { width: 20px; height: auto; margin-right: 0; }',
            '#re-ing-navbar .navbar-toggler { border: none !important; box-shadow: none !important; padding: 0.25rem 0.5rem; color: #111; background: transparent; order: 0; }',
            '#re-ing-navbar .navbar-toggler svg { display: block; }',
            '#re-ing-navbar .dropdown-menu {',
            '    min-width: 120px;',
            '    border-radius: 8px;',
            '    box-shadow: 0 4px 12px rgba(0,0,0,0.1);',
            '    border: none;',
            '    padding: 0.5rem 0;',
            '}',
            '#re-ing-navbar .dropdown-item {',
            '    font-size: 0.9rem;',
            '    padding: 0.5rem 1rem;',
            '    color: #1F2937;',
            '}',
            '#re-ing-navbar .dropdown-item:hover { background: #f0f0f0; color: #111; }'
        ].join('\n');
        var head = document.head || document.getElementsByTagName('head')[0];
        if (head) head.appendChild(style);
    }

    var navHTML = '<nav id="re-ing-navbar" class="navbar navbar-expand-xl fixed-top">\n'
        + '    <div class="container">\n'
        + '        <a class="navbar-brand" href="' + resolveFileHref(r) + '">\n'
        + '            <img src="' + root + 'assets/images/re-ing-logo.png" alt="re-ing-logo">\n'
        + '        </a>\n'
        + '        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"\n'
        + '            aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">\n'
        + '            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>\n'
        + '        </button>\n'
        + '        <div class="collapse navbar-collapse" id="navbarNav">\n'
        + '            <ul class="navbar-nav ms-auto">\n'
        + items.map(function (item, index) {
            return '<li class="nav-item"><a class="nav-link" data-nav-item="' + index + '" href="' + resolveFileHref(r + item[0]) + '">' + item[2] + '</a></li>';
        }).join('')
        + '                <li class="nav-item dropdown lang-dropdown">\n'
        + '                    <a class="lang-toggle dropdown-toggle" href="#" id="langDropdown" role="button"\n'
        + '                        data-bs-toggle="dropdown" aria-expanded="false">\n'
        + '                        <img src="' + root + 'assets/images/language.png" alt="Language" style="width:20px;height:auto;">\n'
        + '                    </a>\n'
        + '                    <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="langDropdown">\n'
        + '                        <li><a class="dropdown-item" href="#" onclick="switchLanguage(\'en\'); return false;">English</a></li>\n'
        + '                        <li><a class="dropdown-item" href="#" onclick="switchLanguage(\'zh\'); return false;">中文</a></li>\n'
        + '                        <li><a class="dropdown-item" href="#" onclick="switchLanguage(\'nl\'); return false;">Nederlands</a></li>\n'
        + '                        <li><a class="dropdown-item" href="#" onclick="switchLanguage(\'ja\'); return false;">日本語</a></li>\n'
        + '                    </ul>\n'
        + '                </li>\n'
        + '            </ul>\n'
        + '        </div>\n'
        + '    </div>\n'
        + '</nav>';

    var el = document.getElementById('navbar-placeholder');
    if (el) {
        el.outerHTML = navHTML;
        var navbar = document.getElementById('re-ing-navbar');
        var links = navbar.querySelectorAll('[data-nav-item]');
        function updateLabels() {
            var page = document.documentElement;
            var lang = page.dataset.lang || page.lang || 'en';
            var column = languageColumn[lang.toLowerCase().split('-')[0]] || 2;
            links.forEach(function (link, index) {
                link.textContent = items[index][column];
            });
        }

        updateLabels();
        new MutationObserver(updateLabels).observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['lang', 'data-lang']
        });
        links.forEach(function (link) {
            link.addEventListener('click', function () {
                var menu = navbar.querySelector('#navbarNav');
                if (menu.classList.contains('show') && window.bootstrap) {
                    bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
                }
            });
        });
    }

    if (isFile) {
        function rewriteLink(link) {
            var raw = link.getAttribute('href');
            var resolved = resolveFileHref(raw);
            if (resolved !== raw) link.setAttribute('href', resolved);
            return resolved;
        }
        document.addEventListener('DOMContentLoaded', function () {
            document.querySelectorAll('a[href]').forEach(rewriteLink);
        });
        document.addEventListener('mousedown', function (e) {
            var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (link) rewriteLink(link);
        }, true);
        document.addEventListener('click', function (e) {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
            var raw = link.getAttribute('href');
            var resolved = rewriteLink(link);
            if (resolved !== raw) {
                e.preventDefault();
                window.location.href = resolved;
            }
        });
    }
}());
