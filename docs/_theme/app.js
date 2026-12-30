/* ============================================================
 *  Folio · Docsify 聚合核心脚本
 * ============================================================
 *  包含：
 *   1. 三态系统自适应主题 + 偏好设置弹窗（主题色/字号/正文色/布局）
 *   2. 现代知识库顶栏（导航联动、写作教程、编辑入口、设置、Ctrl+K 搜索）
 *   3. 侧边栏整体折叠 + 分组 SVG 箭头 + 状态记忆
 *   4. 代码块右上角（语言名 + 复制 SVG + 折叠 SVG）
 *   5. PDF 整页内嵌预览 + 一键全屏查看
 *   6. 右侧目录关闭后纯 SVG 图标 + 倒排索引极速搜索 + KaTeX
 * ============================================================ */

(function (window, document) {
    'use strict';

    var PREFS_KEY = 'pw-user-prefs';
    var FOLD_KEY = 'pw-sidebar-fold-state';
    var TOC_HIDDEN_KEY = 'pw-toc-collapsed';
    var SIDE_CLOSED_KEY = 'pw-sidebar-closed';

    var DEFAULT_PREFS = {
        themeMode: 'system',
        accent: '#1f7a4c',
        fontSize: 16.5,
        contentWidth: '920px',
        bodyColor: '#000000',
        showStats: true,
        showWordCount: true,
        showGuideBtn: true,
        showEditBtn: true
    };

    var TOP_LINKS = [
        { label: '首页', href: '#/' },
        { label: '使用教程', href: '#/tutorial/README' },
        { label: '统计面板', href: '#/stats' }
    ];

    /* SVG 图标集 */
    var SYSTEM_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18V4a8 8 0 0 1 0 16z"/></svg>';
    var SUN_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
    var MOON_SVG = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    var SETTINGS_SVG = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
    var HELP_SVG = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    var EDIT_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
    var GITHUB_SVG = '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.95c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.35.78 1.05.78 2.12v3.14c0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
    var SEARCH_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    var HOME_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 3.2 2.5 11.4a.8.8 0 0 0 .5 1.4H5v7.2a1 1 0 0 0 1 1h4.5v-5.5h3V21H18a1 1 0 0 0 1-1v-7.2h2a.8.8 0 0 0 .5-1.4L12 3.2z"/></svg>';
    var BC_ARROW_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
    var CHEVRON_SVG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
    var LIST_SVG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>';
    var SIDEBAR_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>';
    var COPY_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    var CHECK_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
    var FULLSCREEN_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    var EXIT_FS_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';
    var PDF_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#C71D23" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>';

    /* ==================== 1. 偏好配置与主题管理 ==================== */
    var THEME_ORDER = ['system', 'light', 'dark'];
    var THEME_META = {
        system: { icon: SYSTEM_SVG, title: '跟随系统模式（点击切换浅色）' },
        light:  { icon: SUN_SVG,    title: '浅色模式（点击切换深色）' },
        dark:   { icon: MOON_SVG,   title: '深色模式（点击切换跟随系统）' }
    };

    function loadPrefs() {
        try {
            if (!localStorage.getItem('folio-demo-init-v1')) {
                localStorage.setItem('folio-demo-init-v1', '1');
                var old = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
                var upgraded = Object.assign({}, old, { showStats: true, showWordCount: true, showGuideBtn: true, showEditBtn: true });
                localStorage.setItem(PREFS_KEY, JSON.stringify(upgraded));
            }
            return Object.assign({}, DEFAULT_PREFS, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'));
        }
        catch (e) { return Object.assign({}, DEFAULT_PREFS); }
    }

    function persistReaderPrefsToDisk(prefs) {
        if (!window.fetch) return;
        fetch('/__api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scope: 'reader', data: prefs })
        }).catch(function () {});
    }

    function saveAndApplyPrefs(patch, skipDisk) {
        var prefs = Object.assign(loadPrefs(), patch || {});
        try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {}
        if (!skipDisk && patch && Object.keys(patch).length > 0) {
            persistReaderPrefsToDisk(prefs);
        }

        var sysDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
        var isPdfExport = window.location.href.indexOf('export=pdf') !== -1;
        var dark = isPdfExport ? false : (prefs.themeMode === 'dark' || (prefs.themeMode === 'system' && sysDark));
        var root = document.documentElement;

        root.classList.toggle('dark-scheme', dark);
        document.body.classList.toggle('theme-dark', dark);
        root.setAttribute('data-theme-mode', prefs.themeMode);
        root.style.setProperty('--pw-green', prefs.accent || DEFAULT_PREFS.accent);
        root.style.setProperty('--pw-font-size', (prefs.fontSize || DEFAULT_PREFS.fontSize) + 'px');
        root.style.setProperty('--pw-content-max-w', prefs.contentWidth || DEFAULT_PREFS.contentWidth);
        root.classList.toggle('pw-hide-stats', !prefs.showStats);
        root.classList.toggle('pw-hide-wordcount', !prefs.showWordCount);
        root.classList.toggle('pw-hide-guide', !prefs.showGuideBtn);
        root.classList.toggle('pw-hide-edit', prefs.showEditBtn === false);
        if (dark) {
            root.style.removeProperty('--pw-body-color');
        } else {
            root.style.setProperty('--pw-body-color', prefs.bodyColor || DEFAULT_PREFS.bodyColor);
        }

        var btn = document.getElementById('pw-theme-btn');
        if (btn) {
            var info = THEME_META[prefs.themeMode] || THEME_META.system;
            btn.innerHTML = info.icon;
            btn.title = info.title;
        }
        syncSettingsUI(prefs);
        return prefs;
    }

    if (window.matchMedia) {
        try {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
                if (loadPrefs().themeMode === 'system') saveAndApplyPrefs({}, true);
            });
        } catch (e) {}
    }

    // 启动时从磁盘配置文件 docs/_theme/settings.json 同步阅读端持久设置
    if (window.fetch) {
        fetch('_theme/settings.json?t=' + Date.now(), { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (d) {
                if (d && d.reader && typeof d.reader === 'object' && Object.keys(d.reader).length) {
                    saveAndApplyPrefs(d.reader, true);
                }
            }).catch(function () {});
    }

    // 活跃标签页心跳：关闭全部本地浏览页面后自动停止本地服务与托盘（忽略编辑器内嵌预览 iframe）
    (function () {
        if (!/^localhost$|^127\.0\.0\.1$/i.test(location.hostname)) return;
        if (window.location.href.indexOf('embed=1') !== -1 || window.location.href.indexOf('export=pdf') !== -1) return;
        var tid = 'reader_' + Math.random().toString(36).slice(2) + '_' + Date.now();
        var es = null;
        try { if (window.EventSource) es = new EventSource('/__api/session?tabId=' + encodeURIComponent(tid)); } catch (e) {}
        function ping() {
            fetch('/__api/heartbeat', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tabId: tid, action: 'ping' })
            }).catch(function () {});
        }
        function bye() {
            if (es) { try { es.close(); } catch (e) {} es = null; }
            var payload = JSON.stringify({ tabId: tid, action: 'bye' });
            if (navigator.sendBeacon) navigator.sendBeacon('/__api/heartbeat', new Blob([payload], { type: 'application/json' }));
        }
        ping();
        setInterval(ping, 15000);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) ping(); });
        window.addEventListener('pagehide', bye);
        window.addEventListener('beforeunload', bye);
    })();

    /* ==================== 2. 外观配置弹窗（参考图 5） ==================== */
    var ACCENTS = ['#1f7a4c', '#2563eb', '#6366f1', '#d97706', '#e11d48', '#0891b2'];
    var BODY_COLORS = [
        { label: '纯黑', val: '#000000' },
        { label: '炭黑', val: '#1f2937' },
        { label: '深灰', val: '#374151' }
    ];
    var FONT_SIZES = [
        { label: '小', val: 15 },
        { label: '标准', val: 16.5 },
        { label: '大', val: 18 },
        { label: '特大', val: 20 }
    ];
    var CONTENT_WIDTHS = [
        { label: '紧凑', val: '780px' },
        { label: '标准', val: '920px' },
        { label: '宽屏', val: '1120px' },
        { label: '全宽', val: '100%' }
    ];

    function ensureSettingsModal() {
        if (document.getElementById('pw-settings-backdrop')) return;
        var el = document.createElement('div');
        el.id = 'pw-settings-backdrop';
        el.className = 'pw-modal-backdrop';
        el.innerHTML =
            '<div class="pw-settings-modal" role="dialog" aria-modal="true" aria-label="显示与阅读设置">' +
                '<div class="pw-settings-side">' +
                    '<div class="pw-settings-group-label">偏好设置</div>' +
                    '<button class="pw-settings-tab active" data-panel="appearance" type="button">外观与配色</button>' +
                    '<button class="pw-settings-tab" data-panel="typography" type="button">字体与阅读</button>' +
                    '<button class="pw-settings-tab" data-panel="features" type="button">界面与功能</button>' +
                    '<div class="pw-settings-group-label" style="margin-top:auto">关于</div>' +
                    '<div style="padding:4px 10px;font-size:12px;color:var(--pw-muted)">Folio v1.0</div>' +
                '</div>' +
                '<div class="pw-settings-main">' +
                    '<div class="pw-settings-head">' +
                        '<div><h3 id="pw-set-title">外观与配色</h3><p id="pw-set-desc">自定义主题模式、强调色、正文字号与文字颜色</p></div>' +
                        '<button id="pw-settings-close" class="pw-icon-btn" type="button" title="关闭">' + CLOSE_SVG + '</button>' +
                    '</div>' +
                    '<div id="pw-panel-appearance">' +
                        '<div class="pw-setting-card">' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">主题模式</div><div class="pw-setting-desc">支持跟随操作系统自动切换深浅色</div></div>' +
                                '<div class="pw-seg" id="pw-seg-theme">' +
                                    '<button data-val="system" type="button">跟随系统</button>' +
                                    '<button data-val="light" type="button">浅色</button>' +
                                    '<button data-val="dark" type="button">深色</button>' +
                                '</div>' +
                            '</div>' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">主题强调色</div><div class="pw-setting-desc">控制导航高亮、链接与目录激活颜色</div></div>' +
                                '<div class="pw-swatches" id="pw-swatches-accent">' +
                                    ACCENTS.map(function (c) { return '<button class="pw-swatch" data-color="' + c + '" style="background:' + c + '" type="button" title="' + c + '"></button>'; }).join('') +
                                    '<input id="pw-custom-accent" class="pw-color-input" type="color" title="自定义强调色">' +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div id="pw-panel-typography" style="display:none">' +
                        '<div class="pw-setting-card">' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">全局字体大小</div><div class="pw-setting-desc">正文与标题同步等比缩放，支持直接输入精确像素值</div></div>' +
                                '<div class="pw-seg-num-group">' +
                                    '<div class="pw-seg" id="pw-seg-fontsize">' +
                                        FONT_SIZES.map(function (f) { return '<button data-val="' + f.val + '" type="button">' + f.label + '</button>'; }).join('') +
                                    '</div>' +
                                    '<label class="pw-num-wrap" title="输入自定义字号 (11-32px)"><input id="pw-num-fontsize" class="pw-num-inp" type="number" min="11" max="32" step="0.5"><span>px</span></label>' +
                                '</div>' +
                            '</div>' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">正文阅读宽度</div><div class="pw-setting-desc">目录收起时自适应展宽，支持直接输入像素宽度</div></div>' +
                                '<div class="pw-seg-num-group">' +
                                    '<div class="pw-seg" id="pw-seg-width">' +
                                        CONTENT_WIDTHS.map(function (w) { return '<button data-val="' + w.val + '" type="button">' + w.label + '</button>'; }).join('') +
                                    '</div>' +
                                    '<label class="pw-num-wrap" title="输入自定义宽度 (520-1920px)"><input id="pw-num-width" class="pw-num-inp" type="number" min="520" max="1920" step="20"><span>px</span></label>' +
                                '</div>' +
                            '</div>' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">正文文字颜色（浅色模式）</div><div class="pw-setting-desc">默认纯黑，支持切换柔和灰或自定义取色</div></div>' +
                                '<div class="pw-swatches" id="pw-swatches-body">' +
                                    BODY_COLORS.map(function (c) { return '<button class="pw-swatch" data-color="' + c.val + '" style="background:' + c.val + '" type="button" title="' + c.label + '"></button>'; }).join('') +
                                    '<input id="pw-custom-body" class="pw-color-input" type="color" title="自定义正文颜色">' +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div id="pw-panel-features" style="display:none">' +
                        '<div class="pw-setting-card">' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">显示统计面板</div><div class="pw-setting-desc">在顶部导航与侧边栏显示知识库统计面板入口（默认隐藏）</div></div>' +
                                '<label class="pw-toggle"><input id="pw-tog-stats" type="checkbox"><span class="pw-toggle-slider"></span></label>' +
                            '</div>' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">显示字数与阅读时间</div><div class="pw-setting-desc">在文章顶部右侧显示本页字数与预计阅读分钟数（默认开启）</div></div>' +
                                '<label class="pw-toggle"><input id="pw-tog-wc" type="checkbox"><span class="pw-toggle-slider"></span></label>' +
                            '</div>' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">显示使用教程</div><div class="pw-setting-desc">在顶部导航、左侧目录与顶栏右侧显示使用教程（含写作与排版指南，默认隐藏）</div></div>' +
                                '<label class="pw-toggle"><input id="pw-tog-guide" type="checkbox"><span class="pw-toggle-slider"></span></label>' +
                            '</div>' +
                            '<div class="pw-setting-row">' +
                                '<div><div class="pw-setting-label">显示编辑按钮</div><div class="pw-setting-desc">本地预览时在顶栏显示铅笔图标，点击直接用 Notion 编辑器编辑当前页（默认开启）</div></div>' +
                                '<label class="pw-toggle"><input id="pw-tog-edit" type="checkbox"><span class="pw-toggle-slider"></span></label>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div style="display:flex;justify-content:flex-end;margin-top:14px">' +
                        '<button id="pw-prefs-reset" class="pw-reset-btn" type="button">恢复默认设置</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(el);

        el.addEventListener('click', function (e) { if (e.target === el) el.classList.remove('open'); });
        document.getElementById('pw-settings-close').addEventListener('click', function () { el.classList.remove('open'); });

        var activeReaderTab = 'appearance';
        var READER_TAB_KEYS = {
            appearance: ['themeMode', 'accent'],
            typography: ['fontSize', 'contentWidth', 'bodyColor'],
            features: ['showStats', 'showWordCount', 'showGuideBtn', 'showEditBtn']
        };
        el.querySelectorAll('.pw-settings-tab').forEach(function (tab) {
            tab.addEventListener('click', function () {
                el.querySelectorAll('.pw-settings-tab').forEach(function (t) { t.classList.remove('active'); });
                tab.classList.add('active');
                activeReaderTab = tab.getAttribute('data-panel') || 'appearance';
                document.getElementById('pw-panel-appearance').style.display = activeReaderTab === 'appearance' ? 'block' : 'none';
                document.getElementById('pw-panel-typography').style.display = activeReaderTab === 'typography' ? 'block' : 'none';
                document.getElementById('pw-panel-features').style.display = activeReaderTab === 'features' ? 'block' : 'none';
                var titles = { appearance: '外观与配色', typography: '字体与阅读', features: '界面与功能' };
                document.getElementById('pw-set-title').textContent = titles[activeReaderTab] || '偏好设置';
                syncSettingsUI(loadPrefs());
            });
        });

        document.querySelectorAll('#pw-seg-theme button').forEach(function (b) {
            b.addEventListener('click', function () { saveAndApplyPrefs({ themeMode: b.getAttribute('data-val') }); });
        });
        document.querySelectorAll('#pw-swatches-accent .pw-swatch').forEach(function (b) {
            b.addEventListener('click', function () { saveAndApplyPrefs({ accent: b.getAttribute('data-color') }); });
        });
        document.getElementById('pw-custom-accent').addEventListener('input', function (e) {
            saveAndApplyPrefs({ accent: e.target.value });
        });
        document.querySelectorAll('#pw-seg-fontsize button').forEach(function (b) {
            b.addEventListener('click', function () { saveAndApplyPrefs({ fontSize: Number(b.getAttribute('data-val')) }); });
        });
        document.getElementById('pw-num-fontsize').addEventListener('change', function (e) {
            var v = parseFloat(e.target.value);
            if (!isNaN(v)) saveAndApplyPrefs({ fontSize: Math.max(11, Math.min(32, v)) });
        });
        document.querySelectorAll('#pw-seg-width button').forEach(function (b) {
            b.addEventListener('click', function () { saveAndApplyPrefs({ contentWidth: b.getAttribute('data-val') }); });
        });
        document.getElementById('pw-num-width').addEventListener('change', function (e) {
            var v = parseInt(e.target.value, 10);
            if (!isNaN(v)) saveAndApplyPrefs({ contentWidth: Math.max(520, Math.min(1920, v)) + 'px' });
        });
        document.querySelectorAll('#pw-swatches-body .pw-swatch').forEach(function (b) {
            b.addEventListener('click', function () { saveAndApplyPrefs({ bodyColor: b.getAttribute('data-color') }); });
        });
        document.getElementById('pw-custom-body').addEventListener('input', function (e) {
            saveAndApplyPrefs({ bodyColor: e.target.value });
        });
        document.getElementById('pw-tog-stats').addEventListener('change', function (e) {
            saveAndApplyPrefs({ showStats: e.target.checked });
        });
        document.getElementById('pw-tog-wc').addEventListener('change', function (e) {
            saveAndApplyPrefs({ showWordCount: e.target.checked });
        });
        document.getElementById('pw-tog-guide').addEventListener('change', function (e) {
            saveAndApplyPrefs({ showGuideBtn: e.target.checked });
        });
        document.getElementById('pw-tog-edit').addEventListener('change', function (e) {
            saveAndApplyPrefs({ showEditBtn: e.target.checked });
        });
        document.getElementById('pw-prefs-reset').addEventListener('click', function () {
            var activeBtn = el.querySelector('.pw-settings-tab.active');
            var curTab = (activeBtn && activeBtn.getAttribute('data-panel')) || 'appearance';
            var keys = {
                appearance: ['themeMode', 'accent'],
                typography: ['fontSize', 'contentWidth', 'bodyColor'],
                features: ['showStats', 'showWordCount', 'showGuideBtn', 'showEditBtn']
            }[curTab] || [];
            var patch = {};
            keys.forEach(function (k) { patch[k] = DEFAULT_PREFS[k]; });
            saveAndApplyPrefs(patch);
            syncSettingsUI(loadPrefs());
        });
        syncSettingsUI(loadPrefs());
    }

    function isPrefsModified(prefs) {
        var activeBtn = document.querySelector('#pw-settings-backdrop .pw-settings-tab.active');
        var curTab = (activeBtn && activeBtn.getAttribute('data-panel')) || 'appearance';
        var keys = {
            appearance: ['themeMode', 'accent'],
            typography: ['fontSize', 'contentWidth', 'bodyColor'],
            features: ['showStats', 'showWordCount', 'showGuideBtn', 'showEditBtn']
        }[curTab] || Object.keys(DEFAULT_PREFS);
        return keys.some(function (k) {
            var a = prefs[k], b = DEFAULT_PREFS[k];
            if (typeof b === 'number') return Number(a) !== Number(b);
            if (typeof b === 'boolean') return Boolean(a) !== Boolean(b);
            return String(a || '').toLowerCase() !== String(b || '').toLowerCase();
        });
    }

    function syncSettingsUI(prefs) {
        if (!document.getElementById('pw-settings-backdrop')) return;
        document.querySelectorAll('#pw-seg-theme button').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-val') === prefs.themeMode);
        });
        document.querySelectorAll('#pw-swatches-accent .pw-swatch').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-color').toLowerCase() === String(prefs.accent).toLowerCase());
        });
        var ca = document.getElementById('pw-custom-accent');
        if (ca) ca.value = prefs.accent || DEFAULT_PREFS.accent;
        document.querySelectorAll('#pw-seg-fontsize button').forEach(function (b) {
            b.classList.toggle('active', Number(b.getAttribute('data-val')) === Number(prefs.fontSize));
        });
        var nfs = document.getElementById('pw-num-fontsize');
        if (nfs && document.activeElement !== nfs) nfs.value = Number(prefs.fontSize) || DEFAULT_PREFS.fontSize;
        document.querySelectorAll('#pw-seg-width button').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-val') === (prefs.contentWidth || DEFAULT_PREFS.contentWidth));
        });
        var nw = document.getElementById('pw-num-width');
        if (nw && document.activeElement !== nw) {
            var wMatch = String(prefs.contentWidth || DEFAULT_PREFS.contentWidth).match(/(\d+)/);
            nw.value = wMatch ? Number(wMatch[1]) : 860;
        }
        document.querySelectorAll('#pw-swatches-body .pw-swatch').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-color').toLowerCase() === String(prefs.bodyColor).toLowerCase());
        });
        var cb = document.getElementById('pw-custom-body');
        if (cb) cb.value = prefs.bodyColor || DEFAULT_PREFS.bodyColor;
        var ts = document.getElementById('pw-tog-stats');
        if (ts) ts.checked = !!prefs.showStats;
        var tw = document.getElementById('pw-tog-wc');
        if (tw) tw.checked = !!prefs.showWordCount;
        var tg = document.getElementById('pw-tog-guide');
        if (tg) tg.checked = !!prefs.showGuideBtn;
        var te = document.getElementById('pw-tog-edit');
        if (te) te.checked = prefs.showEditBtn !== false;
        var rst = document.getElementById('pw-prefs-reset');
        if (rst) rst.style.display = isPrefsModified(prefs) ? 'inline-flex' : 'none';
    }

    function openSettings() {
        ensureSettingsModal();
        syncSettingsUI(loadPrefs());
        document.getElementById('pw-settings-backdrop').classList.add('open');
    }

    /* ==================== 3. 极速倒排索引搜索 ==================== */
    var indexData = null, indexPromise = null, currentResults = [], selectedIdx = 0;

    function loadIndex() {
        if (indexData) return Promise.resolve(indexData);
        if (indexPromise) return indexPromise;
        indexPromise = fetch('_theme/search-index.json?v=' + Date.now())
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(function (d) { indexData = d; return d; })
            .catch(function () { indexPromise = null; return null; });
        return indexPromise;
    }

    function tokenizeQuery(raw) {
        var text = String(raw || '').toLowerCase().trim();
        var tokens = [], seen = Object.create(null);
        function push(t) { if (t && !seen[t]) { seen[t] = true; tokens.push(t); } }
        (text.match(/[a-z0-9_-]{2,}/g) || []).forEach(push);
        (text.match(/[\u4e00-\u9fff]+/g) || []).forEach(function (run) {
            if (run.length === 1) push(run);
            else {
                for (var i = 0; i < run.length - 1; i++) push(run.slice(i, i + 2));
                if (run.length <= 4) for (var j = 0; j < run.length; j++) push(run.charAt(j));
            }
        });
        return tokens;
    }

    function searchIndex(query) {
        var t0 = performance.now();
        if (!indexData || !query.trim()) return { results: [], elapsedMs: 0 };
        var qLower = query.toLowerCase().trim();
        var tokens = tokenizeQuery(qLower);
        var inv = indexData.inverted || {}, docs = indexData.docs || {}, invKeys = Object.keys(inv);
        var scores = Object.create(null), hits = Object.create(null);

        tokens.forEach(function (tok) {
            var postings = inv[tok];
            if (postings) {
                var idf = Math.log(1 + (docs.length + 1) / (postings.length + 0.5));
                for (var i = 0; i < postings.length; i++) {
                    var id = postings[i][0];
                    scores[id] = (scores[id] || 0) + postings[i][1] * idf;
                    hits[id] = (hits[id] || 0) + 1;
                }
            } else if (/^[a-z0-9_-]{2,}$/.test(tok)) {
                for (var k = 0, m = 0; k < invKeys.length && m < 20; k++) {
                    if (invKeys[k].indexOf(tok) === 0) {
                        m++;
                        var pl = inv[invKeys[k]];
                        var pidf = Math.log(1 + (docs.length + 1) / (pl.length + 0.5)) * 0.7;
                        for (var j = 0; j < pl.length; j++) {
                            var did = pl[j][0];
                            scores[did] = (scores[did] || 0) + pl[j][1] * pidf;
                            hits[did] = (hits[did] || 0) + 0.6;
                        }
                    }
                }
            }
        });

        var list = Object.keys(scores).map(function (idStr) {
            var doc = docs[Number(idStr)], s = scores[idStr];
            if ((doc.t || '').toLowerCase().indexOf(qLower) !== -1) s += 18;
            else if ((doc.b || '').toLowerCase().indexOf(qLower) !== -1) s += 8;
            s *= (1 + 0.25 * Math.min(hits[idStr] || 0, tokens.length));
            return { doc: doc, score: s };
        });
        list.sort(function (a, b) { return b.score - a.score; });
        return { results: list.slice(0, 18), elapsedMs: Math.max(0.1, performance.now() - t0) };
    }

    function esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function snippet(body, query) {
        var text = String(body || ''), lower = text.toLowerCase();
        var terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
        var pos = -1;
        for (var i = 0; i < terms.length; i++) { pos = lower.indexOf(terms[i]); if (pos !== -1) break; }
        var start = pos === -1 ? 0 : Math.max(0, pos - 36);
        var end = Math.min(text.length, start + 140);
        var safe = esc((start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : ''));
        terms.forEach(function (term) {
            var re = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
            safe = safe.replace(re, '<mark>$1</mark>');
        });
        return safe;
    }

    function ensureSearchModal() {
        if (document.getElementById('pw-search-backdrop')) return;
        var el = document.createElement('div');
        el.id = 'pw-search-backdrop';
        el.className = 'pw-search-backdrop';
        el.innerHTML =
            '<div class="pw-search-modal" role="dialog" aria-modal="true">' +
                '<div class="pw-search-header">' + SEARCH_SVG +
                    '<input id="pw-search-input" class="pw-search-input" type="text" placeholder="搜索笔记、博客、论文精读、实验记录或排版教程..." autocomplete="off">' +
                '</div>' +
                '<div class="pw-search-meta"><span>倒排索引极速检索（中英文 / 前缀 / 章节定位）</span><span id="pw-search-stat"></span></div>' +
                '<div id="pw-search-results" class="pw-search-results"><div class="pw-search-empty">输入关键词即可毫秒级检索全站中文文档</div></div>' +
                '<div class="pw-search-footer"><span><kbd>↑</kbd><kbd>↓</kbd> 选择 · <kbd>Enter</kbd> 跳转 · <kbd>Esc</kbd> 关闭</span><span>BM25 Inverted Index</span></div>' +
            '</div>';
        document.body.appendChild(el);

        var input = document.getElementById('pw-search-input');
        var resEl = document.getElementById('pw-search-results');
        var statEl = document.getElementById('pw-search-stat');

        el.addEventListener('click', function (e) { if (e.target === el) closeSearch(); });

        var timer = null;
        input.addEventListener('input', function () {
            clearTimeout(timer);
            timer = setTimeout(function () {
                var q = input.value;
                if (!q.trim()) {
                    currentResults = []; selectedIdx = 0;
                    statEl.textContent = indexData ? ('已索引 ' + indexData.docs.length + ' 个章节') : '';
                    resEl.innerHTML = '<div class="pw-search-empty">输入关键词即可毫秒级检索全站中文文档</div>';
                    return;
                }
                loadIndex().then(function (data) {
                    if (!data) { resEl.innerHTML = '<div class="pw-search-empty">索引未生成，请运行 scripts/build_index.py</div>'; return; }
                    var out = searchIndex(q);
                    currentResults = out.results; selectedIdx = 0;
                    statEl.textContent = '找到 ' + out.results.length + ' 条 · ' + out.elapsedMs.toFixed(1) + ' ms';
                    if (!out.results.length) { resEl.innerHTML = '<div class="pw-search-empty">未找到与「' + esc(q) + '」相关的内容</div>'; return; }
                    resEl.innerHTML = out.results.map(function (item, idx) {
                        var d = item.doc;
                        return '<div class="pw-search-item' + (idx === 0 ? ' selected' : '') + '" data-idx="' + idx + '">' +
                            '<div class="pw-search-item-head"><span class="pw-search-item-title">' + esc(d.t) + '</span><span class="pw-search-item-cat">' + esc(d.c) + '</span></div>' +
                            '<div class="pw-search-item-snippet">' + snippet(d.b, q) + '</div></div>';
                    }).join('');
                    resEl.querySelectorAll('.pw-search-item').forEach(function (node) {
                        node.addEventListener('click', function () {
                            var d = currentResults[Number(node.getAttribute('data-idx'))].doc;
                            closeSearch();
                            window.location.hash = '#' + d.u;
                        });
                    });
                });
            }, 20);
        });

        input.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeSearch();
            else if (e.key === 'ArrowDown' && currentResults.length) {
                e.preventDefault(); selectedIdx = (selectedIdx + 1) % currentResults.length; syncSel(resEl);
            } else if (e.key === 'ArrowUp' && currentResults.length) {
                e.preventDefault(); selectedIdx = (selectedIdx - 1 + currentResults.length) % currentResults.length; syncSel(resEl);
            } else if (e.key === 'Enter' && currentResults[selectedIdx]) {
                e.preventDefault(); var u = currentResults[selectedIdx].doc.u; closeSearch(); window.location.hash = '#' + u;
            }
        });
    }

    function syncSel(container) {
        container.querySelectorAll('.pw-search-item').forEach(function (el, i) {
            el.classList.toggle('selected', i === selectedIdx);
            if (i === selectedIdx) el.scrollIntoView({ block: 'nearest' });
        });
    }

    function openSearch() {
        ensureSearchModal(); loadIndex();
        document.getElementById('pw-search-backdrop').classList.add('open');
        setTimeout(function () { var inp = document.getElementById('pw-search-input'); inp.focus(); inp.select(); }, 20);
    }
    function closeSearch() {
        var el = document.getElementById('pw-search-backdrop');
        if (el) el.classList.remove('open');
    }

    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
        else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); openSearch(); }
        else if (e.key === 'Escape') {
            var setEl = document.getElementById('pw-settings-backdrop');
            if (setEl) setEl.classList.remove('open');
            var codeEl = document.getElementById('pw-code-modal-backdrop');
            if (codeEl) codeEl.classList.remove('open');
            document.querySelectorAll('.pw-pdf-card.fullscreen').forEach(function (c) {
                var btn = c.querySelector('.pw-pdf-fs');
                if (btn) btn.click();
            });
        }
    });

    /* ==================== 4. 顶栏与侧边栏整体/分组折叠 ==================== */
    function buildChrome() {
        if (!document.getElementById('pw-navbar')) {
            var nav = document.createElement('header');
            nav.id = 'pw-navbar';
            nav.className = 'pw-navbar';
            nav.innerHTML =
                '<div class="pw-nav-left">' +
                    '<a class="pw-brand" href="./home.html" title="返回 Folio 引导首页"><img src="./_theme/logo.svg" alt="logo"><span>Folio</span></a>' +
                    '<ul class="pw-nav-links">' + TOP_LINKS.map(function (l) {
                        return '<li><a href="' + l.href + '" data-href="' + l.href + '">' + l.label + '</a></li>';
                    }).join('') + '</ul>' +
                '</div>' +
                '<div class="pw-nav-right">' +
                    '<button id="pw-edit-btn" class="pw-icon-btn" type="button" title="在专属编辑器中编辑当前文档（在线体验沙盒）">' + EDIT_SVG + '</button>' +
                    '<a id="pw-guide-btn" class="pw-icon-btn" href="#/tutorial/README" title="使用教程（含写作与排版指南）">' + HELP_SVG + '</a>' +
                    '<button id="pw-theme-btn" class="pw-icon-btn" type="button" aria-label="切换主题模式"></button>' +
                    '<button id="pw-settings-btn" class="pw-icon-btn" type="button" title="外观与阅读设置">' + SETTINGS_SVG + '</button>' +
                    '<button id="pw-search-btn" class="pw-search-trigger" type="button">' + SEARCH_SVG +
                        '<span>搜索文档</span><span class="pw-kbd-group"><kbd>Ctrl</kbd><kbd>K</kbd></span></button>' +
                '</div>';
            document.body.insertBefore(nav, document.body.firstChild);

            saveAndApplyPrefs({});
            document.getElementById('pw-theme-btn').addEventListener('click', function () {
                var cur = loadPrefs().themeMode;
                var next = THEME_ORDER[(THEME_ORDER.indexOf(cur) + 1) % THEME_ORDER.length];
                saveAndApplyPrefs({ themeMode: next });
            });
            document.getElementById('pw-settings-btn').addEventListener('click', openSettings);
            document.getElementById('pw-search-btn').addEventListener('click', openSearch);
            var editBtn = document.getElementById('pw-edit-btn');
            if (editBtn) {
                editBtn.addEventListener('click', function () {
                    var h = (window.location.hash || '#/').replace(/^#/, '').split('?')[0].replace(/^\/+/, '');
                    if (!h || h.endsWith('/')) h = (h || '') + 'README.md';
                    else if (!/\.md$/i.test(h)) h = h + '.md';
                    window.location.href = 'editor.html?file=' + encodeURIComponent(h);
                });
            }
        }

        if (!document.getElementById('pw-sidebar-toggle')) {
            var st = document.createElement('button');
            st.id = 'pw-sidebar-toggle';
            st.className = 'pw-sidebar-toggle';
            st.type = 'button';
            st.title = '折叠 / 展开左侧目录';
            st.innerHTML = SIDEBAR_SVG;
            document.body.appendChild(st);

            try {
                var isMobile = window.innerWidth <= 900;
                if (isMobile || localStorage.getItem(SIDE_CLOSED_KEY) === '1') {
                    document.body.classList.add('close');
                }
            } catch (e) {}

            st.addEventListener('click', function () {
                var closed = document.body.classList.toggle('close');
                st.blur();
                if (window.innerWidth > 900) {
                    try { localStorage.setItem(SIDE_CLOSED_KEY, closed ? '1' : '0'); } catch (e) {}
                }
            });

            var mask = document.createElement('div');
            mask.id = 'pw-mobile-mask';
            mask.className = 'pw-mobile-mask';
            mask.addEventListener('click', function () { document.body.classList.add('close'); });
            document.body.appendChild(mask);
        }
    }

    function loadFoldState() {
        try { return JSON.parse(sessionStorage.getItem(FOLD_KEY) || '{}'); } catch (e) { return {}; }
    }
    function saveFoldState(map) {
        try { sessionStorage.setItem(FOLD_KEY, JSON.stringify(map)); } catch (e) {}
    }

    function syncSidebarFold() {
        var foldState = loadFoldState();
        var hasSaved = Object.keys(foldState).length > 0;
        var groups = document.querySelectorAll('.sidebar-nav > ul > li');

        groups.forEach(function (li, idx) {
            var sub = li.querySelector(':scope > ul');
            if (!sub) return;
            var head = li.querySelector(':scope > .pw-fold-head');
            var key = '';
            if (!head) {
                var text = '';
                var p = li.querySelector(':scope > p, :scope > strong');
                if (p) { text = p.textContent.trim(); p.remove(); }
                else if (li.firstChild && li.firstChild.nodeType === 3) {
                    text = li.firstChild.textContent.trim(); li.firstChild.remove();
                }
                if (!text) return;
                key = text;
                head = document.createElement('div');
                head.className = 'pw-fold-head';
                head.setAttribute('data-group', key);
                head.innerHTML = '<span>' + esc(text) + '</span><span class="pw-fold-arrow">' + CHEVRON_SVG + '</span>';
                head.addEventListener('click', function () {
                    var collapsed = li.classList.toggle('collapsed');
                    var st = loadFoldState(); st[key] = collapsed; saveFoldState(st);
                });
                li.insertBefore(head, sub);
            } else {
                key = head.getAttribute('data-group') || ('g_' + idx);
            }

            var containsActive = !!li.querySelector('li.active');
            li.classList.toggle('has-active', containsActive);
            if (containsActive) {
                li.classList.remove('collapsed'); foldState[key] = false;
            } else if (Object.prototype.hasOwnProperty.call(foldState, key)) {
                li.classList.toggle('collapsed', !!foldState[key]);
            } else {
                var def = hasSaved ? true : (idx > 0);
                li.classList.toggle('collapsed', def); foldState[key] = def;
            }
        });
        saveFoldState(foldState);
    }

    /* ==================== 5. 代码块增强 + PDF 内嵌全屏预览 ==================== */
    var LANG_NAMES = {
        markdown: 'Markdown', md: 'Markdown',
        python: 'Python', py: 'Python',
        javascript: 'JavaScript', js: 'JavaScript',
        typescript: 'TypeScript', ts: 'TypeScript',
        powershell: 'PowerShell', ps1: 'PowerShell',
        bash: 'Bash', sh: 'Shell', shell: 'Shell',
        json: 'JSON', yaml: 'YAML', yml: 'YAML',
        sql: 'SQL', html: 'HTML', css: 'CSS', xml: 'XML',
        bibtex: 'BibTeX', bib: 'BibTeX', latex: 'LaTeX', tex: 'TeX',
        text: 'Text', plaintext: 'Text', txt: 'Text',
        turtle: 'Turtle', sparql: 'SPARQL'
    };

    function formatLang(raw) {
        var key = String(raw || 'text').toLowerCase().trim();
        if (LANG_NAMES[key]) return LANG_NAMES[key];
        return key.charAt(0).toUpperCase() + key.slice(1);
    }

    function openCodeModal(langLabel, preEl) {
        var backdrop = document.getElementById('pw-code-modal-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'pw-code-modal-backdrop';
            backdrop.className = 'pw-modal-backdrop';
            backdrop.innerHTML =
                '<div class="pw-code-modal" role="dialog" aria-modal="true" aria-label="完整代码预览">' +
                    '<div class="pw-code-modal-bar">' +
                        '<span id="pw-code-modal-title" class="pw-code-modal-title"></span>' +
                        '<div style="display:inline-flex;align-items:center;gap:6px">' +
                            '<button id="pw-code-modal-copy" class="pw-code-btn" type="button" title="复制完整代码">' + COPY_SVG + '</button>' +
                            '<button id="pw-code-modal-close" class="pw-code-btn" type="button" title="关闭 (Esc)">' + CLOSE_SVG + '</button>' +
                        '</div>' +
                    '</div>' +
                    '<div id="pw-code-modal-body" class="pw-code-modal-body"></div>' +
                '</div>';
            document.body.appendChild(backdrop);
            backdrop.addEventListener('click', function (e) {
                if (e.target === backdrop) backdrop.classList.remove('open');
            });
            document.getElementById('pw-code-modal-close').addEventListener('click', function () {
                backdrop.classList.remove('open');
            });
        }

        document.getElementById('pw-code-modal-title').textContent = langLabel + ' · 完整源码';
        var body = document.getElementById('pw-code-modal-body');
        body.innerHTML = '';
        var clonePre = preEl.cloneNode(true);
        body.appendChild(clonePre);

        var copyBtn = document.getElementById('pw-code-modal-copy');
        copyBtn.onclick = function () {
            var txt = (clonePre.querySelector('code') || clonePre).innerText;
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt);
            copyBtn.innerHTML = CHECK_SVG;
            copyBtn.classList.add('copied');
            setTimeout(function () { copyBtn.innerHTML = COPY_SVG; copyBtn.classList.remove('copied'); }, 1500);
        };
        backdrop.classList.add('open');
    }

    function enhanceCodeBlocks(main) {
        main.querySelectorAll('pre[data-lang]').forEach(function (pre) {
            if (pre.parentElement && pre.parentElement.classList.contains('pw-code-wrap')) return;
            var lang = pre.getAttribute('data-lang') || 'text';
            if (lang === 'mermaid') return;
            var langLabel = formatLang(lang);

            var wrap = document.createElement('div');
            wrap.className = 'pw-code-wrap';

            var bar = document.createElement('div');
            bar.className = 'pw-code-toolbar';
            bar.innerHTML =
                '<span class="pw-code-lang">' + esc(langLabel) + '</span>' +
                '<button class="pw-code-btn pw-code-expand" type="button" title="弹窗完整查看">' + FULLSCREEN_SVG + '</button>' +
                '<button class="pw-code-btn pw-code-copy" type="button" title="复制代码">' + COPY_SVG + '</button>' +
                '<button class="pw-code-btn pw-code-fold" type="button" title="折叠 / 展开代码">' + CHEVRON_SVG + '</button>';

            pre.parentNode.insertBefore(wrap, pre);
            wrap.appendChild(bar);
            wrap.appendChild(pre);

            bar.querySelector('.pw-code-expand').addEventListener('click', function () {
                openCodeModal(langLabel, pre);
            });

            var copyBtn = bar.querySelector('.pw-code-copy');
            copyBtn.addEventListener('click', function () {
                var codeText = (pre.querySelector('code') || pre).innerText;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(codeText);
                }
                copyBtn.innerHTML = CHECK_SVG;
                copyBtn.classList.add('copied');
                setTimeout(function () {
                    copyBtn.innerHTML = COPY_SVG;
                    copyBtn.classList.remove('copied');
                }, 1600);
            });

            var foldBtn = bar.querySelector('.pw-code-fold');
            foldBtn.addEventListener('click', function () {
                wrap.classList.toggle('collapsed');
            });
        });
    }

    function enhancePdfEmbeds(main) {
        main.querySelectorAll('a[href$=".pdf"], a[href*=".pdf?"]').forEach(function (a) {
            if (a.getAttribute('data-pdf-enhanced') === '1') return;
            a.setAttribute('data-pdf-enhanced', '1');
            var rawHref = a.getAttribute('href');
            // 仅对站内相对路径或带 ?embed=1 的 PDF 自动渲染整页预览卡片
            if (/^https?:\/\//i.test(rawHref) && rawHref.indexOf('localhost') === -1) return;

            var pdfUrl = rawHref.replace(/^#/, '');
            var label = a.textContent.trim() || pdfUrl.split('/').pop();

            var card = document.createElement('div');
            card.className = 'pw-pdf-card';
            card.innerHTML =
                '<div class="pw-pdf-bar">' +
                    '<span class="pw-pdf-name">' + PDF_SVG + '<span>' + esc(label) + '</span></span>' +
                    '<div class="pw-pdf-actions">' +
                        '<button class="pw-pdf-btn pw-pdf-fs" type="button">' + FULLSCREEN_SVG + '<span>全屏查看</span></button>' +
                        '<a class="pw-pdf-btn" href="' + esc(pdfUrl) + '" target="_blank" rel="noopener">新窗口打开</a>' +
                        '<button class="pw-code-btn pw-pdf-fold" type="button" title="折叠 / 展开 PDF 预览">' + CHEVRON_SVG + '</button>' +
                    '</div>' +
                '</div>' +
                '<iframe class="pw-pdf-frame" src="' + esc(pdfUrl) + '#view=FitH" loading="lazy" title="' + esc(label) + '"></iframe>' +
                '<div class="pw-pdf-resizer" title="上下拖拽调整预览高度"></div>';

            var host = a.closest('p') || a;
            host.parentNode.insertBefore(card, host.nextSibling);

            // 全屏查看：挂到 body 顶层，彻底摆脱 .content 层叠上下文，确保“退出全屏”不被顶栏遮挡
            var placeholder = document.createComment('pw-pdf-placeholder');
            var fsBtn = card.querySelector('.pw-pdf-fs');
            var foldBtn = card.querySelector('.pw-pdf-fold');
            foldBtn.addEventListener('click', function () {
                if (card.classList.contains('fullscreen')) return;
                card.classList.toggle('collapsed');
            });
            fsBtn.addEventListener('click', function () {
                var entering = !card.classList.contains('fullscreen');
                if (entering) {
                    card.classList.remove('collapsed');
                    card.parentNode.insertBefore(placeholder, card);
                    document.body.appendChild(card);
                    card.classList.add('fullscreen');
                    document.body.classList.add('pw-pdf-fs-active');
                    fsBtn.innerHTML = EXIT_FS_SVG + '<span>退出全屏 (Esc)</span>';
                } else {
                    card.classList.remove('fullscreen');
                    document.body.classList.remove('pw-pdf-fs-active');
                    if (placeholder.parentNode) {
                        placeholder.parentNode.insertBefore(card, placeholder);
                        placeholder.parentNode.removeChild(placeholder);
                    }
                    fsBtn.innerHTML = FULLSCREEN_SVG + '<span>全屏查看</span>';
                }
            });

            // 底部拖拽伸长/缩短 PDF 预览高度
            var resizer = card.querySelector('.pw-pdf-resizer');
            var frame = card.querySelector('.pw-pdf-frame');
            resizer.addEventListener('mousedown', function (ev) {
                ev.preventDefault();
                var startY = ev.clientY;
                var startH = frame.getBoundingClientRect().height;
                card.classList.add('resizing');
                function onMove(e) {
                    var nextH = Math.max(300, Math.min(1800, startH + (e.clientY - startY)));
                    frame.style.height = nextH + 'px';
                }
                function onUp() {
                    card.classList.remove('resizing');
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                }
                document.addEventListener('mousemove', onMove);
                document.addEventListener('mouseup', onUp);
            });
        });
    }

    /* ==================== 6. 面包屑、提示框与可关闭右侧目录 ==================== */
    function applyTocVisibility() {
        var hidden = false;
        try { hidden = localStorage.getItem(TOC_HIDDEN_KEY) === '1'; } catch (e) {}
        document.body.classList.toggle('pw-toc-hidden', hidden);
    }
    function setTocHidden(hidden) {
        try { localStorage.setItem(TOC_HIDDEN_KEY, hidden ? '1' : '0'); } catch (e) {}
        document.body.classList.toggle('pw-toc-hidden', hidden);
    }

    function enhanceReaderMermaid() {
        var nodes = document.querySelectorAll('.markdown-section .mermaid');
        if (!nodes.length) return;
        var MM_SVG = {
            zin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
            zout: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
            expand: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
            dl: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
            close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
        };
        function getNat(svg) {
            var vb = svg.getAttribute('viewBox');
            if (vb) {
                var p = vb.trim().split(/[\s,]+/).map(Number);
                if (p.length === 4 && p[2] > 0 && p[3] > 0) return { w: p[2], h: p[3] };
            }
            var r = svg.getBoundingClientRect();
            return { w: Math.max(320, r.width || 600), h: Math.max(160, r.height || 300) };
        }
        function openLb(srcSvg) {
            var lb = document.getElementById('pw-mm-lightbox');
            if (!lb) {
                lb = document.createElement('div');
                lb.id = 'pw-mm-lightbox';
                lb.className = 'pw-mm-lightbox';
                document.body.appendChild(lb);
            }
            var nat = getNat(srcSvg);
            var clone = srcSvg.cloneNode(true);
            clone.removeAttribute('style');
            clone.style.width = nat.w + 'px';
            clone.style.height = 'auto';
            clone.style.maxWidth = 'none';
            clone.style.display = 'block';
            lb.innerHTML =
                '<div class="pw-mm-lb-shell">' +
                    '<div class="pw-mm-lb-bar">' +
                        '<button id="pmml-out" class="pw-mm-fb-btn" type="button" title="缩小">' + MM_SVG.zout + '</button>' +
                        '<span id="pmml-pct" class="pw-mm-lb-pct">100%</span>' +
                        '<button id="pmml-in" class="pw-mm-fb-btn" type="button" title="放大">' + MM_SVG.zin + '</button>' +
                        '<span class="pw-mm-fb-sep"></span>' +
                        '<button id="pmml-fit" class="pw-mm-fb-btn" type="button">适应窗口</button>' +
                        '<button id="pmml-100" class="pw-mm-fb-btn" type="button">1:1</button>' +
                        '<button id="pmml-dl" class="pw-mm-fb-btn" type="button" title="导出高清 SVG">' + MM_SVG.dl + '</button>' +
                        '<span class="pw-mm-fb-sep"></span>' +
                        '<button id="pmml-x" class="pw-mm-fb-btn" type="button" title="关闭 (Esc)">' + MM_SVG.close + '</button>' +
                    '</div>' +
                    '<div id="pmml-stage" class="pw-mm-lb-stage"><div id="pmml-inner" class="pw-mm-lb-inner"></div></div>' +
                    '<div class="pw-mm-lb-hint">滚轮缩放 · 拖拽平移 · Esc 关闭</div>' +
                '</div>';
            var inner = document.getElementById('pmml-inner');
            var stage = document.getElementById('pmml-stage');
            var pctEl = document.getElementById('pmml-pct');
            inner.appendChild(clone);
            lb.classList.add('open');
            var scale = 1, tx = 0, ty = 0;
            function applyTf(inst) {
                inner.classList.toggle('no-tr', !!inst);
                inner.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
                pctEl.textContent = Math.round(scale * 100) + '%';
            }
            function fit() {
                var sr = stage.getBoundingClientRect();
                scale = Math.max(0.45, Math.min(2.2, Math.min((sr.width - 80) / nat.w, (sr.height - 110) / nat.h) || 1));
                tx = 0; ty = 0; applyTf(false);
            }
            function closeLb() { lb.classList.remove('open'); lb.innerHTML = ''; }
            setTimeout(fit, 10);
            document.getElementById('pmml-in').onclick = function () { scale = Math.min(4.5, scale * 1.2); applyTf(false); };
            document.getElementById('pmml-out').onclick = function () { scale = Math.max(0.3, scale / 1.2); applyTf(false); };
            document.getElementById('pmml-fit').onclick = fit;
            document.getElementById('pmml-100').onclick = function () { scale = 1; tx = 0; ty = 0; applyTf(false); };
            document.getElementById('pmml-x').onclick = closeLb;
            document.getElementById('pmml-dl').onclick = function () {
                var blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' });
                var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'diagram.svg'; a.click();
                setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
            };
            lb.onclick = function (e) { if (e.target === lb) closeLb(); };
            stage.addEventListener('wheel', function (e) {
                e.preventDefault();
                scale = Math.max(0.3, Math.min(4.5, scale * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
                applyTf(true);
            }, { passive: false });
            var drag = false, sx = 0, sy = 0, stx = 0, sty = 0;
            stage.onmousedown = function (e) { drag = true; sx = e.clientX; sy = e.clientY; stx = tx; sty = ty; stage.classList.add('panning'); };
            window.addEventListener('mousemove', function mv(e) {
                if (!lb.classList.contains('open')) { window.removeEventListener('mousemove', mv); return; }
                if (!drag) return; tx = stx + (e.clientX - sx); ty = sty + (e.clientY - sy); applyTf(true);
            });
            window.addEventListener('mouseup', function up() {
                if (!lb.classList.contains('open')) { window.removeEventListener('mouseup', up); return; }
                if (drag) { drag = false; stage.classList.remove('panning'); }
            });
            window.addEventListener('keydown', function kd(e) {
                if (!lb.classList.contains('open')) { window.removeEventListener('keydown', kd); return; }
                if (e.key === 'Escape') closeLb();
            });
        }
        nodes.forEach(function (mDiv) {
            if (mDiv.closest('.pw-mm-wrap')) return;
            var svg = mDiv.querySelector('svg');
            if (!svg) return;
            var nat = getNat(svg);
            var wrap = document.createElement('div'); wrap.className = 'pw-mm-wrap';
            var stage = document.createElement('div'); stage.className = 'pw-mm-stage';
            var bar = document.createElement('div'); bar.className = 'pw-mm-float-bar';
            bar.innerHTML = '<button type="button" class="pw-mm-fb-btn mm-exp" title="弹窗放大查看">' + MM_SVG.expand + '</button>';
            mDiv.parentNode.insertBefore(wrap, mDiv);
            stage.appendChild(mDiv);
            wrap.appendChild(bar);
            wrap.appendChild(stage);
            var boxW = Math.max(320, (stage.clientWidth || 720) - 32);
            var baseW = nat.w;
            if (nat.w > boxW) {
                var ratioH = (boxW / nat.w) * nat.h;
                baseW = ratioH < 150 ? Math.min(nat.w, Math.round(nat.w * (165 / Math.max(40, nat.h)))) : boxW;
            } else if (nat.w < boxW * 0.72) {
                baseW = Math.min(boxW * 0.92, Math.round(nat.w * 1.18));
            }
            svg.style.maxWidth = 'none';
            svg.style.width = Math.round(baseW) + 'px';
            svg.style.height = 'auto';
            bar.querySelector('.mm-exp').onclick = function (e) { e.stopPropagation(); openLb(svg); };
            stage.ondblclick = function () { openLb(svg); };
        });
    }

    function renderExtras() {
        setTimeout(enhanceReaderMermaid, 150);
        setTimeout(enhanceReaderMermaid, 600);
        var hash = (window.location.hash || '#/').split('?')[0];
        document.querySelectorAll('.pw-nav-links a').forEach(function (a) {
            var t = a.getAttribute('data-href');
            var isHome = (t === '#/' || t === '#/README');
            var active = isHome ? (hash === '#/' || hash === '' || hash === '#/README')
                : (hash === t || (t === '#/stats' ? hash === '#/stats' : hash.indexOf(t.replace(/\/[^\/]+$/, '/')) === 0));
            a.classList.toggle('active', active);
        });

        var main = document.querySelector('.markdown-section');
        if (!main) return;

        // 面包屑
        var oldBc = main.querySelector('.pw-breadcrumb');
        if (oldBc) oldBc.remove();
        var activeA = document.querySelector('.sidebar-nav li.active > a');
        var h1 = main.querySelector('h1');
        var cur = (activeA && activeA.textContent.trim()) || (h1 && h1.textContent.trim()) || '研究总览';
        var group = '';
        if (activeA) {
            var pLi = activeA.closest('ul') && activeA.closest('ul').parentElement;
            if (pLi && pLi.tagName === 'LI') {
                var fh = pLi.querySelector(':scope > .pw-fold-head span');
                if (fh) group = fh.textContent.trim();
            }
        }
        var bc = document.createElement('nav');
        bc.className = 'pw-breadcrumb';
        bc.innerHTML = '<a href="#/" title="首页">' + HOME_SVG + '</a>' +
            (group && group !== cur ? '<span class="pw-bc-sep">' + BC_ARROW_SVG + '</span><span>' + esc(group) + '</span>' : '') +
            '<span class="pw-bc-sep">' + BC_ARROW_SVG + '</span><span class="pw-bc-current">' + esc(cur) + '</span>';
        main.insertBefore(bc, main.firstChild);

        // Admonition
        var labels = { NOTE: '说明', TIP: '建议', IMPORTANT: '重要', WARNING: '注意', CAUTION: '警示', DANGER: '危险' };
        main.querySelectorAll('blockquote').forEach(function (bq) {
            var fp = bq.querySelector('p');
            if (!fp) return;
            var m = fp.innerHTML.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|DANGER)\]\s*(?:<br\s*\/?>|\n)?([\s\S]*)$/i);
            if (!m) return;
            var type = m[1].toUpperCase();
            var box = document.createElement('div');
            box.className = 'pw-admonition ' + type.toLowerCase();
            box.innerHTML = '<div class="pw-admonition-title">' + (labels[type] || type) + '</div><div class="pw-admonition-body"></div>';
            var body = box.querySelector('.pw-admonition-body');
            if (m[2].trim()) { var p = document.createElement('p'); p.innerHTML = m[2].trim(); body.appendChild(p); }
            Array.prototype.slice.call(bq.children).slice(1).forEach(function (c) { body.appendChild(c.cloneNode(true)); });
            bq.parentNode.replaceChild(box, bq);
        });

        enhanceCodeBlocks(main);
        enhancePdfEmbeds(main);
        bindFootnoteJumps(main);
        sanitizeLinks(main);

        // 右侧本页目录（关闭后仅显示纯 SVG 图标）
        var oldToc = document.getElementById('pw-toc');
        if (oldToc) oldToc.remove();
        var oldReopen = document.getElementById('pw-toc-reopen');
        if (oldReopen) oldReopen.remove();

        var headings = Array.prototype.slice.call(main.querySelectorAll('h2, h3'));
        headings.forEach(function (h, i) { if (!h.id) h.id = 'sec-' + i; });
        if (headings.length >= 1) {
            var toc = document.createElement('aside');
            toc.id = 'pw-toc'; toc.className = 'pw-toc';
            toc.innerHTML =
                '<div class="pw-toc-header">' +
                    '<span class="pw-toc-title">本页目录</span>' +
                    '<button id="pw-toc-close" class="pw-toc-close" type="button" title="关闭本页目录">' + CLOSE_SVG + '</button>' +
                '</div>' +
                '<ul>' + headings.map(function (h) {
                    return '<li class="' + (h.tagName === 'H3' ? 'toc-h3' : 'toc-h2') + '"><a href="javascript:void(0)" data-id="' + h.id + '">' + esc(h.textContent.replace(/^#\s*/, '').trim()) + '</a></li>';
                }).join('') + '</ul>';
            document.body.appendChild(toc);

            var reopen = document.createElement('button');
            reopen.id = 'pw-toc-reopen';
            reopen.className = 'pw-toc-reopen';
            reopen.type = 'button';
            reopen.title = '展开 / 收起本页目录';
            reopen.setAttribute('aria-label', '展开或收起本页目录');
            reopen.innerHTML = LIST_SVG;
            document.body.appendChild(reopen);

            document.getElementById('pw-toc-close').addEventListener('click', function () {
                setTocHidden(true);
            });
            reopen.addEventListener('click', function () {
                setTocHidden(!document.body.classList.contains('pw-toc-hidden'));
                reopen.blur();
            });
            // 桌面端（>1024px）默认展开右侧目录；窄屏默认收起，点右下角按钮可随时切换
            if (window.innerWidth <= 1024) {
                document.body.classList.add('pw-toc-hidden');
            } else {
                applyTocVisibility();
            }

            var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
            links.forEach(function (a) {
                a.addEventListener('click', function () {
                    var el = document.getElementById(a.getAttribute('data-id'));
                    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' });
                });
            });
            window.onscroll = function () {
                var act = headings[0].id;
                for (var i = 0; i < headings.length; i++) {
                    if (headings[i].getBoundingClientRect().top <= 110) act = headings[i].id;
                    else break;
                }
                links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-id') === act); });
            };
            window.onscroll();
        }
    }

    /* ==================== 7. 学术脚注双向跳转、安全防护与 KaTeX LaTeX 引擎 ==================== */
    function renderFootnotes(md) {
        var codeBlocks = [];
        md = md.replace(/````[\s\S]*?````|```[\s\S]*?```|`[^`\n]+`/g, function (m) {
            codeBlocks.push(m);
            return '@@FNCODE_' + (codeBlocks.length - 1) + '@@';
        });

        var defs = Object.create(null);
        md = md.replace(/^\[\^([^\]]+)\]:[ \t]*(.+)$/gm, function (_, key, text) {
            defs[key.trim()] = text.trim();
            return '';
        });

        var order = [];
        var numMap = Object.create(null);
        md = md.replace(/\[\^([^\]]+)\]/g, function (full, rawKey) {
            var key = rawKey.trim();
            if (!Object.prototype.hasOwnProperty.call(defs, key)) return full;
            if (!numMap[key]) {
                order.push(key);
                numMap[key] = order.length;
            }
            var n = numMap[key];
            return '<sup class="pw-fn-ref" id="pw-fnref-' + n + '"><a href="javascript:void(0)" data-fn-target="pw-fn-' + n + '" title="' + esc(defs[key]) + '">[' + n + ']</a></sup>';
        });

        if (order.length > 0) {
            var items = order.map(function (key) {
                var n = numMap[key];
                return '<li id="pw-fn-' + n + '">' + defs[key] +
                    '<a class="pw-fn-back" href="javascript:void(0)" data-fn-target="pw-fnref-' + n + '" title="返回正文引用处">↩</a></li>';
            }).join('');
            md += '\n\n<section class="pw-footnotes"><div class="pw-footnotes-title">参考文献与注释</div><ol>' + items + '</ol></section>\n';
        }

        return md.replace(/@@FNCODE_(\d+)@@/g, function (_, i) { return codeBlocks[Number(i)]; });
    }

    function bindFootnoteJumps(main) {
        main.querySelectorAll('[data-fn-target]').forEach(function (a) {
            if (a.getAttribute('data-fn-bound') === '1') return;
            a.setAttribute('data-fn-bound', '1');
            a.addEventListener('click', function (e) {
                e.preventDefault();
                var target = document.getElementById(a.getAttribute('data-fn-target'));
                if (!target) return;
                var top = target.getBoundingClientRect().top + window.scrollY - 90;
                window.scrollTo({ top: top, behavior: 'smooth' });
                target.classList.remove('pw-fn-flash');
                void target.offsetWidth;
                target.classList.add('pw-fn-flash');
                setTimeout(function () { target.classList.remove('pw-fn-flash'); }, 1400);
            });
        });
    }

    function sanitizeLinks(main) {
        main.querySelectorAll('a[href]').forEach(function (a) {
            var href = (a.getAttribute('href') || '').trim();
            if (/^(?:javascript|vbscript|data:text\/html)/i.test(href) && !a.hasAttribute('data-fn-target') && !a.hasAttribute('data-id')) {
                a.removeAttribute('href');
            }
        });
    }

    function renderMath(md) {
        if (!window.katex) return md;
        var blocks = [];
        md = md.replace(/````[\s\S]*?````|```[\s\S]*?```|`[^`\n]+`/g, function (m) {
            blocks.push(m);
            return '@@CODE_' + (blocks.length - 1) + '@@';
        });
        // 支持 LaTeX 论文常用环境：\begin{equation|align|aligned|gather}...\end{...}
        md = md.replace(/\\begin\{(equation\*?|align\*?|gather\*?)\}([\s\S]+?)\\end\{\1\}/g, function (full, env, body) {
            var tex = env.indexOf('align') === 0 ? '\\begin{aligned}' + body + '\\end{aligned}'
                : env.indexOf('gather') === 0 ? '\\begin{gathered}' + body + '\\end{gathered}' : body;
            try { return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }); } catch (e) { return full; }
        });
        // 支持 \[ ... \] 与 $$ ... $$ 块级公式
        md = md.replace(/\\\[([\s\S]+?)\\\]/g, function (full, tex) {
            try { return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }); } catch (e) { return full; }
        });
        md = md.replace(/\$\$([\s\S]+?)\$\$/g, function (_, tex) {
            try { return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }); } catch (e) { return _; }
        });
        // 支持 \( ... \) 与 $ ... $ 行内公式
        md = md.replace(/\\\((.+?)\\\)/g, function (full, tex) {
            try { return katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false }); } catch (e) { return full; }
        });
        md = md.replace(/(^|[^\\\$])\$([^\$\n]+?)\$/g, function (full, pre, tex) {
            try { return pre + katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false }); } catch (e) { return full; }
        });
        return md.replace(/@@CODE_(\d+)@@/g, function (_, i) { return blocks[Number(i)]; });
    }

    /* ==================== 8. 本地预览自动热重载（仅 localhost 生效） ==================== */
    var archiveData = { files: [], dirs: [] };
    var archiveLoaded = false;

    function loadArchiveConfig() {
        return fetch('_theme/archive.json?v=' + Date.now(), { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.json() : { files: [], dirs: [] }; })
            .then(function (d) {
                archiveData = { files: d.files || [], dirs: d.dirs || [] };
                archiveLoaded = true;
                return archiveData;
            })
            .catch(function () {
                archiveData = { files: [], dirs: [] };
                archiveLoaded = true;
                return archiveData;
            });
    }

    function routeToMdPath(href) {
        var clean = String(href || '').replace(/^.*#\/?/, '').split('?')[0].replace(/^\/+|\/+$/g, '');
        if (!clean) return 'README.md';
        if (!/\.md$/i.test(clean)) clean += '.md';
        return clean;
    }

    function isPathArchived(relPath) {
        var files = archiveData.files || [], dirs = archiveData.dirs || [];
        if (files.indexOf(relPath) !== -1) return true;
        if (relPath.indexOf('/') === -1 && dirs.indexOf('根目录') !== -1) return true;
        for (var i = 0; i < dirs.length; i++) {
            var d = dirs[i];
            if (d && d !== '根目录' && (relPath === d || relPath.indexOf(d + '/') === 0)) return true;
        }
        return false;
    }

    function applyArchiveToSite(isEmbed) {
        if (isEmbed) return;
        // 1. 隐藏侧边栏中已归档文档与空目录分组
        document.querySelectorAll('.sidebar-nav li').forEach(function (li) {
            var a = li.querySelector(':scope > a[href]');
            if (!a) return;
            var mdp = routeToMdPath(a.getAttribute('href'));
            li.style.display = isPathArchived(mdp) ? 'none' : '';
        });
        document.querySelectorAll('.sidebar-nav > ul > li').forEach(function (grp) {
            var sub = grp.querySelector(':scope > ul');
            if (!sub) return;
            var visibleChildren = Array.prototype.filter.call(sub.children, function (c) { return c.style.display !== 'none'; });
            grp.style.display = visibleChildren.length === 0 ? 'none' : '';
        });
        // 1.5 根据 _sidebar.md 实时同步顶部导航栏名称、分组与可见性
        syncTopNavFromSidebar();
        // 2. 若当前直达 URL 已归档，主站不渲染正文，引导去编辑器查看/取消归档（统计面板开启时不拦截）
        var curMd = routeToMdPath(window.location.hash || '');
        if (curMd === 'stats.md' && loadPrefs().showStats) return;
        if (isPathArchived(curMd)) {
            var sec = document.querySelector('.markdown-section');
            if (sec) {
                sec.innerHTML =
                    '<div style="max-width:520px;margin:72px auto;padding:28px 30px;border:1px solid var(--pw-border);border-radius:14px;background:var(--pw-surface);text-align:center">' +
                        '<div style="font-size:18px;font-weight:700;color:var(--pw-heading);margin-bottom:8px">该文档已归档</div>' +
                        '<p style="font-size:14px;color:var(--pw-muted);margin:0 0 20px;line-height:1.7">归档文档不会在文档阅读站展示，但仍可在专属编辑器中继续编辑、预览或随时取消归档。</p>' +
                        '<div style="display:flex;justify-content:center;gap:10px">' +
                            '<a href="#/" style="padding:7px 16px;border-radius:8px;border:1px solid var(--pw-border);background:var(--pw-bg);color:var(--pw-text);text-decoration:none;font-size:13.5px;font-weight:550">返回首页</a>' +
                            '<a href="editor.html?file=' + encodeURIComponent(curMd) + '" style="padding:7px 16px;border-radius:8px;background:var(--pw-brand);color:#fff;text-decoration:none;font-size:13.5px;font-weight:600">在编辑器中打开</a>' +
                        '</div>' +
                    '</div>';
            }
        }
    }

    function syncTopNavFromSidebar() {
        var navUl = document.querySelector('.pw-nav-links');
        var topItems = document.querySelectorAll('.sidebar-nav > ul > li');
        if (!navUl || !topItems.length) return;
        var links = [];
        topItems.forEach(function (li) {
            if (li.style.display === 'none') return;
            var sub = li.querySelector(':scope > ul');
            var directA = !sub ? li.querySelector(':scope > a[href], :scope > p > a[href]') : null;
            if (directA) {
                var href = directA.getAttribute('href') || '#/';
                links.push({ label: directA.textContent.trim(), href: href });
                return;
            }
            var head = li.querySelector(':scope > .pw-fold-head');
            if (head && sub) {
                var firstVisA = null;
                Array.prototype.some.call(sub.children, function (c) {
                    if (c.style.display !== 'none') {
                        var a = c.querySelector('a[href]');
                        if (a) { firstVisA = a; return true; }
                    }
                    return false;
                });
                if (firstVisA) {
                    var rawLbl = (head.querySelector('span') ? head.querySelector('span').textContent : head.textContent).trim();
                    var cleanLbl = rawLbl.replace(/[（(][^）)]+[）)]\s*$/, '').trim() || rawLbl;
                    links.push({ label: cleanLbl, href: firstVisA.getAttribute('href') || '#/' });
                }
            }
        });
        if (!links.length) return;
        if (!links.some(function (l) { return l.href === '#/stats'; })) {
            links.push({ label: '统计面板', href: '#/stats' });
        }
        navUl.innerHTML = links.map(function (l) {
            return '<li><a href="' + l.href + '" data-href="' + l.href + '">' + esc(l.label) + '</a></li>';
        }).join('');
        var hash = (window.location.hash || '#/').split('?')[0];
        navUl.querySelectorAll('a').forEach(function (a) {
            var t = a.getAttribute('data-href');
            var isHome = (t === '#/' || t === '#/README');
            var active = isHome ? (hash === '#/' || hash === '' || hash === '#/README')
                : (hash === t || (t === '#/stats' ? false : hash.indexOf(t.replace(/\/[^\/]+$/, '/')) === 0));
            a.classList.toggle('active', active);
        });
    }

    var liveReloadStarted = false;
    function initLiveReload() {
        if (liveReloadStarted) return;
        if (!/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname)) return;
        liveReloadStarted = true;
        var lastTs = null;
        setInterval(function () {
            if (document.hidden) return;
            fetch('/__livereload_ts', { cache: 'no-store' })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (d) {
                    if (!d || !d.ts) return;
                    if (lastTs === null) { lastTs = d.ts; }
                    else if (d.ts > lastTs) { window.location.reload(); }
                })
                .catch(function () {});
        }, 1500);
    }

    /* ==================== 9. 装配 $docsify ==================== */
    window.$docsify = {
        name: 'Folio',
        loadSidebar: true,
        homepage: 'README.md',
        auto2top: true,
        subMaxLevel: 0,
        alias: { '/.*/_sidebar.md': '/_sidebar.md' },
        pagination: { previousText: '上一篇', nextText: '下一篇', crossChapter: true },
        count: { countable: true, fontsize: '0.85em', color: '#6b7280', language: 'chinese' },
        plugins: [
            function (hook) {
                var isEmbed = window.location.href.indexOf('embed=1') !== -1;
                var isPdfExport = window.location.href.indexOf('export=pdf') !== -1;
                if (isEmbed) document.documentElement.classList.add('pw-embed');
                if (isPdfExport) document.documentElement.classList.add('pw-pdf-export');
                hook.beforeEach(function (content) {
                    if (isEmbed) {
                        try {
                            var draft = sessionStorage.getItem('pw-preview-draft');
                            if (draft !== null) content = draft;
                        } catch (e) {}
                    }
                    return renderMath(renderFootnotes(content));
                });
                hook.mounted(function () {
                    buildChrome();
                    ensureSearchModal();
                    applyTocVisibility();
                    initLiveReload();
                    loadArchiveConfig().then(function () { applyArchiveToSite(isEmbed || isPdfExport); });
                    setTimeout(loadIndex, 350);
                    if (!isEmbed) {
                        var check404 = function () {
                            var mainEl = document.getElementById('main');
                            var curHash = (window.location.hash || '#/').split('?')[0];
                            if (mainEl && curHash !== '#/' && curHash !== '#/README') {
                                var txt = (mainEl.textContent || '').trim();
                                if (/^404\s*[-–—]\s*Not\s*found$/i.test(txt) || mainEl.querySelector('#_404-not-found')) {
                                    window.location.hash = '#/';
                                }
                            }
                        };
                        var mainNode = document.getElementById('main');
                        if (mainNode && window.MutationObserver) {
                            new MutationObserver(check404).observe(mainNode, { childList: true, subtree: true });
                        }
                        setTimeout(check404, 150);
                        setTimeout(check404, 600);
                    }
                });
                hook.doneEach(function () {
                    if (!isEmbed) {
                        var sec404 = document.querySelector('.markdown-section');
                        var curHash = (window.location.hash || '#/').split('?')[0];
                        if (sec404 && /^\s*404\s*-\s*Not\s*found\s*$/i.test(sec404.textContent || '') && curHash !== '#/' && curHash !== '#/README') {
                            window.location.hash = '#/';
                            return;
                        }
                    }
                    buildChrome();
                    syncSidebarFold();
                    renderExtras();
                    if (isPdfExport) {
                        var h1 = document.querySelector('.markdown-section h1');
                        if (h1 && h1.textContent.trim()) document.title = h1.textContent.trim();
                    }
                    if (archiveLoaded) applyArchiveToSite(isEmbed || isPdfExport);
                    else loadArchiveConfig().then(function () { applyArchiveToSite(isEmbed || isPdfExport); });
                    if (isEmbed) {
                        var rawPos = null;
                        try {
                            rawPos = sessionStorage.getItem('pw-preview-scroll');
                            if (rawPos) sessionStorage.removeItem('pw-preview-scroll');
                        } catch (e) {}
                        if (rawPos) {
                            var posObj = null;
                            try { posObj = JSON.parse(rawPos); } catch (e) {}
                            if (posObj) {
                                var applyPreviewScroll = function () {
                                    var targetEl = null;
                                    if (posObj.heading) {
                                        var hs = document.querySelectorAll('.markdown-section h2, .markdown-section h3');
                                        for (var i = 0; i < hs.length; i++) {
                                            if ((hs[i].textContent || '').trim() === posObj.heading) { targetEl = hs[i]; break; }
                                        }
                                    }
                                    if (targetEl && posObj.ratio > 0.03) {
                                        targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
                                    } else if (posObj.ratio > 0.01) {
                                        var maxY = document.documentElement.scrollHeight - window.innerHeight;
                                        if (maxY > 0) window.scrollTo(0, Math.round(posObj.ratio * maxY));
                                    }
                                };
                                setTimeout(applyPreviewScroll, 120);
                                setTimeout(applyPreviewScroll, 420);
                            }
                        }
                    }
                    if (window.innerWidth <= 900) {
                        document.body.classList.add('close');
                    }
                });
            }
        ]
    };
})(window, document);
