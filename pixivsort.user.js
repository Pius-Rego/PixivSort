// ==UserScript==
// @name         PixivSort
// @namespace    PixivSort
// @version      2.0.0
// @description  Sort Pixiv tag pages, artist galleries, and bookmarks by exact bookmarks, likes, or views with instant filters
// @author       Pius-Rego
// @match        https://www.pixiv.net/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(() => {
    "use strict";

    const STYLE_ID = "pixivsort-styles";
    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
.mashiro-hidden {
    display: none !important;
}

#inj-pop,
#inj-bm {
    background: transparent;
    border: none;
    cursor: pointer;
    font: inherit;
    color: inherit;
    padding: 0 8px;
    display: inline-flex;
    align-items: center;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}

#inj-pop:hover,
#inj-bm:hover {
    opacity: 0.85;
}

#inj-pop.mashiro-active,
#inj-bm.mashiro-active {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
}

#mashiro-action-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    margin: 8px 0 12px;
}

#mashiro-action-bar #inj-pop,
#mashiro-action-bar #inj-bm {
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(133, 133, 133, 0.35);
    font-size: 13px;
    font-weight: 600;
    color: rgb(253, 158, 22);
    text-decoration: none;
    transition: background-color 0.15s, border-color 0.15s;
}

#mashiro-action-bar #inj-pop:hover,
#mashiro-action-bar #inj-bm:hover {
    background-color: rgba(253, 158, 22, 0.14);
}

#mashiro-action-bar #inj-pop.mashiro-active,
#mashiro-action-bar #inj-bm.mashiro-active {
    background-color: rgb(253, 158, 22);
    border-color: rgb(253, 158, 22);
    color: #111 !important;
    text-decoration: none;
}

#mashiro-toolbar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    margin: 10px 0 18px;
}

.mashiro-toolbar-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

.mashiro-seg {
    display: inline-flex;
    align-items: center;
    background: rgba(133, 133, 133, 0.14);
    border-radius: 999px;
    padding: 2px;
    gap: 2px;
}

.mashiro-seg-btn {
    padding: 4px 11px;
    border-radius: 999px;
    border: none;
    background: transparent;
    color: #a0a0a0;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s, color 0.15s;
    -webkit-tap-highlight-color: transparent;
}

.mashiro-seg-btn:hover {
    color: #e6e6e6;
}

.mashiro-seg-btn.mashiro-seg-active {
    background-color: rgb(253, 158, 22);
    color: #111;
}

.mashiro-select {
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid rgba(133, 133, 133, 0.35);
    background: rgba(30, 30, 30, 0.65);
    color: #d8d8d8;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    outline: none;
    flex-shrink: 0;
}

.mashiro-select:focus,
.mashiro-select.mashiro-filter-on {
    border-color: rgb(253, 158, 22);
    color: rgb(253, 158, 22);
}

.mashiro-count-btn {
    padding: 4px 11px;
    border-radius: 999px;
    border: 1px solid rgba(253, 158, 22, 0.5);
    background: rgba(253, 158, 22, 0.12);
    color: rgb(253, 158, 22);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s;
}

.mashiro-count-btn:hover:not(:disabled) {
    background: rgba(253, 158, 22, 0.24);
}

.mashiro-count-btn:disabled {
    opacity: 0.5;
    cursor: default;
}

.mashiro-status {
    margin-left: auto;
    font-size: 12px;
    font-weight: 600;
    color: #8f8f8f;
    white-space: nowrap;
}

#mashiro-bm-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    width: 100%;
    box-sizing: border-box;
}

.mashiro-bm-pill {
    padding: 4px 11px;
    border-radius: 999px;
    border: 1px solid rgba(133, 133, 133, 0.35);
    background: transparent;
    color: #a0a0a0;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s, color 0.15s, border-color 0.15s;
    -webkit-tap-highlight-color: transparent;
}

.mashiro-bm-pill:hover {
    background-color: rgba(253, 158, 22, 0.15);
    color: #fff;
}

.mashiro-bm-pill.mashiro-bm-pill-active {
    background-color: rgb(253, 158, 22);
    border-color: rgb(253, 158, 22);
    color: #111;
}

#mashiro-empty {
    text-align: center;
    color: #858585;
    font-size: 15px;
    font-weight: 600;
    padding: 48px 16px;
}

.mashiro-thumb-wrap {
    position: relative !important;
    display: block !important;
}

.mashiro-r18-badge {
    position: absolute;
    top: 6px;
    left: 6px;
    z-index: 10;
    padding: 1px 6px;
    border-radius: 4px;
    background: #ff4060;
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.5;
    pointer-events: none;
}

.mashiro-count-badge {
    position: absolute;
    bottom: 6px;
    left: 6px;
    z-index: 10;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 7px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.78);
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.4;
    pointer-events: none;
}

.mashiro-count-badge svg {
    fill: currentColor;
    flex-shrink: 0;
}

.mashiro-count-badge[data-metric="bookmarks"] svg {
    color: #ff6b8b;
}

.mashiro-count-badge[data-metric="likes"] svg {
    color: #ffb830;
}

.mashiro-count-badge[data-metric="views"] svg {
    color: #66c2ff;
}

.mashiro-stats {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 3px;
    font-size: 11px;
    font-weight: 600;
    color: #9e9e9e;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
}

.mashiro-stat {
    display: inline-flex;
    align-items: center;
    gap: 3px;
}

.mashiro-stat svg {
    fill: currentColor;
    flex-shrink: 0;
}

.mashiro-stat-b svg { color: #ff6b8b; }
.mashiro-stat-l svg { color: #ffb830; }
.mashiro-stat-v svg { color: #66c2ff; }

.mashiro-page-badge {
    position: absolute;
    top: 6px;
    right: 6px;
    z-index: 4;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 7px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.55);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    line-height: 1.4;
    pointer-events: none;
}

.mashiro-page-badge svg {
    fill: currentColor;
}

.mashiro-ugoira-badge {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 4;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.55);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
}

.mashiro-ugoira-badge svg {
    fill: currentColor;
    margin-left: 2px;
}

#mashiro-pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin: 36px 0 48px;
    user-select: none;
}

.mashiro-page-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: #858585;
    font-size: 16px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.15s, color 0.15s;
    padding: 0;
}

.mashiro-page-btn:hover:not(:disabled) {
    background-color: rgba(133, 133, 133, 0.2);
    color: #e0e0e0;
}

.mashiro-page-btn.mashiro-page-current {
    background-color: rgba(133, 133, 133, 0.35);
    color: #fff;
    cursor: default;
}

.mashiro-page-arrow {
    color: #a0a0a0;
}

.mashiro-heart-btn {
    cursor: pointer;
    position: relative;
    z-index: 5;
    pointer-events: auto;
}

.mashiro-heart-svg {
    transition: transform 0.15s;
}

.mashiro-heart-btn:active .mashiro-heart-svg {
    transform: scale(0.88);
}

.mashiro-heart-svg path {
    fill: #fff;
    stroke: #1f1f1f;
    stroke-width: 2.2;
    transition: fill 0.15s, stroke 0.15s;
}

.mashiro-heart-btn.mashiro-bookmarked .mashiro-heart-svg path {
    fill: #ff4060;
    stroke: #ff4060;
}

@media (max-width: 768px) {
    .mashiro-toolbar-row,
    #mashiro-bm-bar {
        flex-wrap: nowrap;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
    }
    .mashiro-toolbar-row::-webkit-scrollbar,
    #mashiro-bm-bar::-webkit-scrollbar {
        display: none;
    }
    #mashiro-toolbar,
    #mashiro-action-bar {
        padding: 0 12px !important;
    }
    #mashiro-pagination {
        gap: 4px;
        margin: 24px 0 36px;
    }
    .mashiro-page-btn {
        width: 34px;
        height: 34px;
        font-size: 14px;
    }
}
`;
        (document.head || document.documentElement).appendChild(style);
    }

    const SUFFIXES = ["100000", "50000", "30000", "10000", "5000", "1000", "500", "100", "50"];
    const BUCKETS = [...SUFFIXES, "other"];
    const BM_THRESHOLDS = [
        ["All", 0], ["10000+", 10000], ["5000+", 5000], ["1000+", 1000],
        ["500+", 500], ["100+", 100], ["50+", 50]
    ];
    const TAG_FAKE = "虚偽users入りタグ";
    const PAGE_SIZE = 60;
    const MAX_PAGES = 50;
    const COUNT_TTL = 7 * 86400 * 1000;
    const ENRICH_CONCURRENCY = 4;
    const ENRICH_DELAY_MS = 100;
    const RATE_LIMIT_COOLDOWN_MS = 45000;
    const COLOR_ORANGE = "rgb(253, 158, 22)";
    const COLOR_BLUE = "rgb(0, 150, 250)";

    const ID_POP = "inj-pop";
    const ID_BM = "inj-bm";
    const ID_ACTION_BAR = "mashiro-action-bar";
    const ID_TOOLBAR = "mashiro-toolbar";
    const ID_BM_BAR = "mashiro-bm-bar";
    const ID_GRID = "mashiro-grid";
    const ID_NAV = "mashiro-pagination";
    const ID_EMPTY = "mashiro-empty";
    const CLS_HIDDEN = "mashiro-hidden";
    const CLS_ACTIVE = "mashiro-active";
    const CLS_CARD = "inj-li";

    const emptyBuckets = () => Object.fromEntries(BUCKETS.map(k => [k, []]));
    const emptySuffixState = () => Object.fromEntries(SUFFIXES.map(k => [k, { nextPage: 1, done: false, loading: false }]));
    const defaultFilters = () => ({ rating: "all", ratio: "all", ai: "all", type: "all" });

    const state = (window.__pixivsort = window.__pixivsort || {
        mode: null, // "tag" | "artist" | "bookmarks"
        route: null,
        grid: null,
        cardTpl: null,
        csrf: null,
        buckets: emptyBuckets(),
        itemMap: new Map(),
        seen: new Set(),
        failedIds: new Set(),
        suffixState: emptySuffixState(),
        recoQueue: [],
        recoVisited: new Set(),
        // Lazy pagination cursors for artist & bookmarks
        artistIds: null,
        artistIdx: 0,
        listOffset: 0,
        listDone: false,
        searchPage: 1,
        searchDone: false,
        triedSpaced: false,
        hasPop: false,
        hasAlt: false,
        useSpace: false,
        isManga: false,
        view: null, // null | "popular" | "bookmarked"
        metric: "bookmarks", // "bookmarks" | "likes" | "views"
        filters: defaultFilters(),
        bmMin: 0,
        fetching: false,
        page: 1,
        renderTimer: null,
        firstPainted: false,
        lastUrl: "",
        runId: 0,
        prefetchedAlt: null,
        prefetched100: null,
        enriching: false,
        enrichDone: 0,
        enrichTotal: 0,
        rateLimitUntil: 0
    });

    const $id = id => document.getElementById(id);
    const isMobile = () => window.innerWidth <= 900;
    const persistKey = () => `pixivsort:view:${location.pathname}`;
    const cacheKey = () => `pixivsort:cache:v6:${location.pathname}${location.search}`;
    const suffixMatch = s => (s ? s.match(/(((10|30|5)0+)users入り)$/) : null);
    const langPrefix = () => (location.pathname.startsWith("/en/") ? "/en" : "");
    const RANKING_TTL = 24 * 3600 * 1000;

    // ---- IndexedDB Cache (separate v1 DBs so open tabs never deadlock on upgrade) ----
    const memCounts = new Map();
    const memRankings = new Map();
    const pendingWrites = [];
    let countDbPromise = null;
    let rankDbPromise = null;
    let flushTimer = null;

    function openDBSafe(name, storeName, keyPath) {
        return new Promise(resolve => {
            let settled = false;
            const done = val => {
                if (settled) return;
                settled = true;
                clearTimeout(t);
                resolve(val);
            };
            const t = setTimeout(() => done(null), 1500);
            try {
                const req = indexedDB.open(name, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(storeName)) {
                        db.createObjectStore(storeName, { keyPath });
                    }
                };
                req.onsuccess = () => {
                    const db = req.result;
                    db.onversionchange = () => db.close();
                    done(db);
                };
                req.onerror = () => done(null);
                req.onblocked = () => done(null);
            } catch {
                done(null);
            }
        });
    }

    function openCountDB() {
        if (!countDbPromise) countDbPromise = openDBSafe("pixivsort_counts_v1", "counts", "id");
        return countDbPromise;
    }

    function openRankingDB() {
        if (!rankDbPromise) rankDbPromise = openDBSafe("pixivsort_rankings_v1", "rankings", "key");
        return rankDbPromise;
    }

    async function idbGetRanking(key) {
        const now = Date.now();
        const mem = memRankings.get(key);
        if (mem && now - mem.ts <= RANKING_TTL) return mem.items;
        const db = await openRankingDB();
        if (!db) return null;
        return new Promise(resolve => {
            try {
                const tx = db.transaction("rankings", "readonly");
                const req = tx.objectStore("rankings").get(key);
                req.onsuccess = () => {
                    const r = req.result;
                    if (r && now - (r.ts || 0) <= RANKING_TTL && Array.isArray(r.items)) {
                        memRankings.set(key, r);
                        resolve(r.items);
                    } else {
                        resolve(null);
                    }
                };
                req.onerror = () => resolve(null);
            } catch {
                resolve(null);
            }
        });
    }

    async function idbPutRanking(key, items) {
        const rec = { key, ts: Date.now(), items };
        memRankings.set(key, rec);
        const db = await openRankingDB();
        if (!db) return;
        try {
            const tx = db.transaction("rankings", "readwrite");
            tx.objectStore("rankings").put(rec);
        } catch {}
    }

    async function idbGetMany(ids) {
        const out = new Map();
        const missing = [];
        const now = Date.now();
        for (const id of ids) {
            const m = memCounts.get(id);
            if (m && now - m.ts <= COUNT_TTL) out.set(id, m);
            else missing.push(id);
        }
        if (!missing.length) return out;

        const db = await openCountDB();
        if (!db) return out;
        return new Promise(resolve => {
            try {
                const tx = db.transaction("counts", "readonly");
                const store = tx.objectStore("counts");
                for (const id of missing) {
                    const req = store.get(id);
                    req.onsuccess = () => {
                        const r = req.result;
                        if (r && now - (r.ts || 0) <= COUNT_TTL) {
                            memCounts.set(id, r);
                            out.set(id, r);
                        }
                    };
                }
                tx.oncomplete = () => resolve(out);
                tx.onerror = () => resolve(out);
            } catch {
                resolve(out);
            }
        });
    }

    async function flushCountWrites() {
        clearTimeout(flushTimer);
        flushTimer = null;
        if (!pendingWrites.length) return;
        const batch = pendingWrites.splice(0, pendingWrites.length);
        const db = await openCountDB();
        if (!db) return;
        try {
            const tx = db.transaction("counts", "readwrite");
            const store = tx.objectStore("counts");
            for (const rec of batch) store.put(rec);
        } catch {}
    }

    function idbPutQueued(rec) {
        memCounts.set(rec.id, rec);
        pendingWrites.push(rec);
        if (pendingWrites.length >= 12) flushCountWrites();
        else if (!flushTimer) flushTimer = setTimeout(flushCountWrites, 1500);
    }

    // ---- Route Detection ----
    function parseRoute() {
        const p = location.pathname.replace(/^\/en(?=\/)/, "");
        if (/^\/tags\/.+\/(?:illustrations|manga|artworks)\/?$/.test(p)) return { mode: "tag" };
        if (isMobile() && /^\/tags\/[^/?#]+\/?$/.test(p)) return { mode: "tag" };
        const bm = p.match(/^\/users\/(\d+)\/bookmarks\/artworks(?:\/([^/?#]+))?\/?$/);
        if (bm) {
            return {
                mode: "bookmarks",
                uid: bm[1],
                tag: bm[2] ? decodeURIComponent(bm[2]) : "",
                rest: new URLSearchParams(location.search).get("rest") === "hide" ? "hide" : "show"
            };
        }
        const art = p.match(/^\/users\/(\d+)(?:\/(artworks|illustrations|manga)(?:\/([^/?#]+))?)?\/?$/);
        if (art) {
            return {
                mode: "artist",
                uid: art[1],
                sub: art[2] || "artworks",
                tag: art[3] ? decodeURIComponent(art[3]) : ""
            };
        }
        return null;
    }

    // ---- Storage & Helpers ----
    function saveView(view, bmMin = 0) {
        try {
            if (!view) sessionStorage.removeItem(persistKey());
            else sessionStorage.setItem(persistKey(), JSON.stringify({ view, bmMin, metric: state.metric }));
        } catch {}
    }

    function loadView() {
        try {
            const p = JSON.parse(sessionStorage.getItem(persistKey()) || "null");
            if (p && (p.view === "popular" || p.view === "bookmarked")) {
                return {
                    view: p.view,
                    bmMin: Number(p.bmMin) || 0,
                    metric: ["bookmarks", "likes", "views"].includes(p.metric) ? p.metric : "bookmarks"
                };
            }
        } catch {}
        return null;
    }

    function saveCache() {
        try {
            const buckets = {};
            let total = 0;
            for (const k of BUCKETS) {
                const arr = state.buckets[k];
                if (!arr.length || total >= 120) continue;
                buckets[k] = arr.slice(0, 120 - total);
                total += buckets[k].length;
            }
            sessionStorage.setItem(
                cacheKey(),
                JSON.stringify({
                    ts: Date.now(),
                    hasPop: state.hasPop,
                    hasAlt: state.hasAlt,
                    useSpace: state.useSpace,
                    buckets
                })
            );
        } catch {}
    }

    function loadCache() {
        try {
            const p = JSON.parse(sessionStorage.getItem(cacheKey()) || "null");
            if (p && typeof p.hasPop === "boolean" && typeof p.hasAlt === "boolean" && Date.now() - (p.ts || 0) <= 600000) return p;
        } catch {}
        return null;
    }

    function getQuery() {
        const m = location.pathname.match(/\/tags\/([^/?#]+)/);
        let q = m ? decodeURIComponent(m[1]) : (document.querySelector('input[type="text"],input[type="search"]')?.value || "");
        const sm = suffixMatch(q);
        if (sm) q = q.slice(0, -sm[0].length);
        return q.trim();
    }

    function fmtNum(n) {
        if (n == null || isNaN(n)) return "";
        if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
        if (n >= 10000) return `${Math.round(n / 1000)}k`;
        if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
        return String(n);
    }

    function waitFor(fn, timeout = 12000) {
        return new Promise(resolve => {
            const hit = fn();
            if (hit) return resolve(hit);
            let done = false;
            const finish = val => {
                if (done) return;
                done = true;
                obs.disconnect();
                clearTimeout(t);
                resolve(val);
            };
            const obs = new MutationObserver(() => {
                const r = fn();
                if (r) finish(r);
            });
            obs.observe(document.documentElement, { childList: true, subtree: true });
            const t = setTimeout(() => finish(null), timeout);
        });
    }

    function findFilterBtn(re) {
        for (const el of document.querySelectorAll('a,button,[role="button"],span,div')) {
            if (el.id === ID_POP || el.id === ID_BM || el.closest(`#${ID_ACTION_BAR},#${ID_TOOLBAR}`)) continue;
            const txt = (el.textContent || "").trim();
            if (!txt || txt.length > 30 || !re.test(txt)) continue;
            if ([...el.children].some(c => re.test((c.textContent || "").trim()))) continue;
            const btn = el.closest('a,button,[role="button"]');
            if (btn && (btn.textContent || "").trim().length <= 35) return btn;
            return el.parentElement && (el.parentElement.textContent || "").trim().length <= 35 ? el.parentElement : el;
        }
        return null;
    }

    function findGrid() {
        const links = [...document.querySelectorAll('a[href*="/artworks/"]')].filter(
            a => !a.closest(`#${ID_GRID}`) && !a.closest("aside,footer,header,nav") && a.querySelector("img")
        );
        if (!links.length) return null;

        const map = new Map();
        for (const link of links) {
            let child = link;
            let parent = child.parentElement;
            for (let d = 0; parent && parent !== document.body && d < 8; d++) {
                let set = map.get(parent);
                if (!set) map.set(parent, (set = new Set()));
                set.add(child);
                child = parent;
                parent = parent.parentElement;
            }
        }

        let best = null;
        let max = 1;
        for (const [el, set] of map) {
            if (set.size > max) {
                max = set.size;
                best = el;
            }
        }
        return best;
    }

    function captureGrid() {
        const grid = findGrid();
        if (grid) {
            state.grid = grid;
            const card = [...grid.children].find(
                c => !c.classList.contains(CLS_CARD) && c.querySelector('a[href*="/artworks/"] img')
            );
            if (card) state.cardTpl = card.cloneNode(true);
        }
        return state.grid && state.cardTpl ? state.grid : null;
    }

    function searchUrl(query, page = 1, partial = false) {
        const params = new URLSearchParams(location.search);
        params.set("word", query);
        params.set("order", "date");
        params.set("p", String(page));
        params.set("lang", "en");
        if (state.filters.rating === "r18") params.set("mode", "r18");
        else if (state.filters.rating === "safe") params.set("mode", "safe");
        else if (!params.has("mode")) params.set("mode", "all");
        if (state.filters.ai === "no_ai") params.set("ai_type", "1");
        if (partial || !params.has("s_mode")) params.set("s_mode", "s_tag");
        if (!params.has("type")) params.set("type", "all");
        params.delete("csw");
        params.delete("r");
        return `https://www.pixiv.net/ajax/search/artworks/${encodeURIComponent(query)}?${params}`;
    }

    const suffixUrl = (q, s, p = 1, sp = false) => searchUrl(sp ? `${q} ${s}users入り` : `${q}${s}users入り`, p, true);
    const recoUrl = id => `https://www.pixiv.net/ajax/illust/${id}/recommend/init?limit=180&lang=en`;

    async function fetchJson(url, timeoutMs = 15000) {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
            const res = await fetch(url, { credentials: "same-origin", signal: ctrl.signal });
            if (res.status === 429) {
                const err = new Error("HTTP 429");
                err.status = 429;
                throw err;
            }
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } finally {
            clearTimeout(t);
        }
    }

    function setLeafText(el, text) {
        if (!el) return;
        const child = [...el.children].find(c => (c.textContent || "").trim() && !c.querySelector("img,svg"));
        if (child) setLeafText(child, text);
        else el.textContent = text;
    }

    function extractToken(text) {
        if (!text) return null;
        for (const pat of [
            /(?:\\?"token\\?"\s*:\s*\\?")([a-f0-9]{16,})/i,
            /name=["']tt["'][^>]*value=["']([a-f0-9]{16,})["']/i,
            /value=["']([a-f0-9]{16,})["'][^>]*name=["']tt["']/i,
            /pixiv\.context\.token\s*=\s*["']([a-f0-9]{16,})["']/i
        ]) {
            const m = text.match(pat);
            if (m?.[1]) return m[1];
        }
        return null;
    }

    async function getCsrf(illustId) {
        if (state.csrf) return state.csrf;
        const sources = [
            $id("__NEXT_DATA__")?.textContent,
            document.querySelector('meta[name="global-data"],#meta-global-data')?.content,
            document.querySelector('meta[name="csrf-token"]')?.content,
            ...[...document.querySelectorAll("script:not([src])")].map(s => s.textContent)
        ];
        for (const src of sources) {
            if (!src) continue;
            if (/^[a-f0-9]{16,}$/i.test(src.trim())) return (state.csrf = src.trim());
            const tok = extractToken(src);
            if (tok) return (state.csrf = tok);
        }
        try {
            const url = illustId
                ? `https://www.pixiv.net/bookmark_add.php?type=illust&illust_id=${encodeURIComponent(illustId)}`
                : "https://www.pixiv.net/en/";
            const res = await fetch(url, { credentials: "same-origin" });
            if (res.ok) {
                const tok = extractToken(await res.text());
                if (tok) return (state.csrf = tok);
            }
        } catch {}
        return null;
    }

    function makeSvg(viewBox, size, d, cls, strokeWidth) {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", viewBox);
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));
        if (cls) svg.setAttribute("class", cls);
        if (strokeWidth) {
            svg.setAttribute("fill", "none");
            svg.setAttribute("stroke", "currentColor");
            svg.setAttribute("stroke-width", String(strokeWidth));
            svg.setAttribute("stroke-linecap", "round");
            svg.setAttribute("stroke-linejoin", "round");
        }
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", d);
        svg.appendChild(path);
        return svg;
    }

    const METRIC_ICONS = {
        bookmarks: ["0 0 24 24", "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"],
        likes: ["0 0 24 24", "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"],
        views: ["0 0 24 24", "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"]
    };

    function getMetricValue(item) {
        if (state.metric === "likes") return item.l;
        if (state.metric === "views") return item.v;
        return item.b;
    }

    function makeCountBadge(item) {
        const val = getMetricValue(item);
        if (val == null) return null;
        const badge = document.createElement("div");
        badge.className = "mashiro-count-badge";
        badge.dataset.metric = state.metric;
        const [vb, d] = METRIC_ICONS[state.metric] || METRIC_ICONS.bookmarks;
        badge.appendChild(makeSvg(vb, 11, d));
        const txt = document.createElement("span");
        txt.textContent = fmtNum(val);
        badge.appendChild(txt);
        return badge;
    }

    function makeStatsRow(item) {
        if (item.b == null && item.l == null && item.v == null) return null;
        const row = document.createElement("div");
        row.className = "mashiro-stats";
        const entries = [
            ["bookmarks", "mashiro-stat-b", item.b, "Bookmarks"],
            ["likes", "mashiro-stat-l", item.l, "Likes"],
            ["views", "mashiro-stat-v", item.v, "Views"]
        ];
        for (const [key, cls, val, label] of entries) {
            if (val == null) continue;
            const span = document.createElement("span");
            span.className = `mashiro-stat ${cls}`;
            span.title = `${label}: ${val.toLocaleString()}`;
            const [vb, d] = METRIC_ICONS[key];
            span.appendChild(makeSvg(vb, 11, d));
            const num = document.createElement("span");
            num.textContent = fmtNum(val);
            span.appendChild(num);
            row.appendChild(span);
        }
        return row;
    }

    function updateCardBadgeInPlace(item) {
        const card = $id(`inj-art-${item.id}`);
        if (!card) return;
        const wrap = card.querySelector(".mashiro-thumb-wrap");
        if (wrap) {
            wrap.querySelector(".mashiro-count-badge")?.remove();
            const badge = makeCountBadge(item);
            if (badge) wrap.appendChild(badge);
        }
        card.querySelector(".mashiro-stats")?.remove();
        const stats = makeStatsRow(item);
        if (stats) card.appendChild(stats);
    }

    function wireBookmarkBtn(post, item) {
        const btn = [...post.querySelectorAll("button")].find(b => b.querySelector("svg"));
        if (!btn) return;

        btn.type = "button";
        btn.classList.add("mashiro-heart-btn");
        btn.innerHTML = "";
        btn.appendChild(
            makeSvg(
                "0 0 32 32",
                32,
                "M21 5.5C18.5 5.5 16.6 7.1 16 8.4C15.4 7.1 13.5 5.5 11 5.5C7.4 5.5 4.5 8.4 4.5 12C4.5 18.6 16 26.5 16 26.5C16 26.5 27.5 18.6 27.5 12C27.5 8.4 24.6 5.5 21 5.5Z",
                "mashiro-heart-svg"
            )
        );

        const sync = () => {
            const on = Boolean(item.bookmarkData);
            btn.classList.toggle("mashiro-bookmarked", on);
            btn.setAttribute("aria-pressed", String(on));
            btn.title = on ? "Remove bookmark" : "Add bookmark";
        };
        sync();

        btn.onclick = async e => {
            e.preventDefault();
            e.stopPropagation();
            if (btn.dataset.busy === "1") return;
            btn.dataset.busy = "1";

            const prev = item.bookmarkData;
            const add = !prev;
            item.bookmarkData = add ? { id: "pending" } : null;
            sync();

            try {
                const token = await getCsrf(item.id);
                if (!token) throw new Error("No token");

                const res = add
                    ? await fetch("https://www.pixiv.net/ajax/illusts/bookmarks/add", {
                          method: "POST",
                          credentials: "same-origin",
                          headers: { "Content-Type": "application/json; charset=utf-8", "x-csrf-token": token },
                          body: JSON.stringify({ illust_id: String(item.id), restrict: 0, comment: "", tags: [] })
                      })
                    : await fetch("https://www.pixiv.net/ajax/illusts/bookmarks/delete", {
                          method: "POST",
                          credentials: "same-origin",
                          headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8", "x-csrf-token": token },
                          body: `bookmark_id=${encodeURIComponent(prev.id)}`
                      });

                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                if (data?.error) throw new Error(data.message || "API error");
                item.bookmarkData = add ? { id: data?.body?.last_bookmark_id || "ok" } : null;
                if (state.mode === "tag") saveCache();
            } catch (err) {
                console.warn("[PixivSort] Bookmark failed:", err);
                state.csrf = null;
                item.bookmarkData = prev;
            } finally {
                delete btn.dataset.busy;
                sync();
            }
        };
    }

    function buildCard(item) {
        if (!state.cardTpl && !captureGrid()) return null;
        const lp = langPrefix();
        const post = state.cardTpl.cloneNode(true);
        post.classList.add(CLS_CARD);
        post.id = `inj-art-${item.id}`;

        for (const a of post.querySelectorAll('a[href*="/artworks/"]')) {
            a.setAttribute("href", `${lp}/artworks/${item.id}`);
            if (a.hasAttribute("data-gtm-user-id")) a.setAttribute("data-gtm-user-id", item.userId);
            const img = a.querySelector("img");
            if (img) {
                img.removeAttribute("srcset");
                img.loading = "lazy";
                img.decoding = "async";
                img.src = item.url;
                img.alt = item.alt || item.title;
                a.classList.add("mashiro-thumb-wrap");
                for (const el of [...a.querySelectorAll("div,span")]) {
                    if (el.contains(img) || !a.contains(el)) continue;
                    const txt = (el.textContent || "").trim();
                    if (el.querySelector("svg") || /^\d+$/.test(txt) || /^R-18G?$/i.test(txt)) el.remove();
                }
                if (item.xRestrict === 1 || item.xRestrict === 2) {
                    const r18 = document.createElement("div");
                    r18.className = "mashiro-r18-badge";
                    r18.textContent = item.xRestrict === 2 ? "R-18G" : "R-18";
                    a.appendChild(r18);
                }
                if (item.pageCount > 1) {
                    const badge = document.createElement("div");
                    badge.className = "mashiro-page-badge";
                    badge.appendChild(makeSvg("0 0 12 12", 12, "M3 1h7a1 1 0 0 1 1 1v7H9.5V2.5H3V1zM1 4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4z"));
                    const cnt = document.createElement("span");
                    cnt.textContent = String(item.pageCount);
                    badge.appendChild(cnt);
                    a.appendChild(badge);
                }
                if (item.illustType === 2) {
                    const play = document.createElement("div");
                    play.className = "mashiro-ugoira-badge";
                    play.appendChild(makeSvg("0 0 24 24", 24, "M8 5v14l11-7z"));
                    a.appendChild(play);
                }
                const cBadge = makeCountBadge(item);
                if (cBadge) a.appendChild(cBadge);
            } else if ((a.textContent || "").trim()) {
                setLeafText(a, item.title);
            }
        }

        for (const a of post.querySelectorAll('a[href*="/users/"]')) {
            a.setAttribute("href", `${lp}/users/${item.userId}`);
            if (a.hasAttribute("data-gtm-user-id")) a.setAttribute("data-gtm-user-id", item.userId);
            const img = a.querySelector("img");
            if (img && item.profileImageUrl) {
                img.removeAttribute("srcset");
                img.loading = "lazy";
                img.decoding = "async";
                img.src = item.profileImageUrl;
                img.alt = item.userName;
            } else if (!img && (a.textContent || "").trim()) {
                setLeafText(a, item.userName);
            }
        }

        wireBookmarkBtn(post, item);
        const stats = makeStatsRow(item);
        if (stats) post.appendChild(stats);
        return post;
    }

    const activeSuffixes = () => {
        if (state.view !== "bookmarked" || !state.bmMin) return SUFFIXES;
        return state.bmMin === 10000
            ? SUFFIXES.filter(s => Number(s) >= 10000)
            : [String(state.bmMin)];
    };

    const activeBuckets = () => (state.view === "bookmarked" ? activeSuffixes() : BUCKETS);

    function passesFilters(item) {
        const f = state.filters;
        if (f.rating === "safe" && item.xRestrict > 0) return false;
        if (f.rating === "r18" && item.xRestrict === 0) return false;
        if (f.ai === "no_ai" && item.ai === 2) return false;
        if (f.ai === "ai_only" && item.ai !== 2) return false;
        if (f.type === "illust" && item.illustType !== 0) return false;
        if (f.type === "manga" && item.illustType !== 1) return false;
        if (f.type === "ugoira" && item.illustType !== 2) return false;
        if (f.ratio !== "all" && item.w > 0 && item.h > 0) {
            const r = item.w / item.h;
            if (f.ratio === "landscape" && r <= 1.05) return false;
            if (f.ratio === "portrait" && r >= 0.95) return false;
            if (f.ratio === "square" && (r < 0.95 || r > 1.05)) return false;
        }
        return true;
    }

    function scoreItem(item) {
        const exact = getMetricValue(item);
        if (exact != null) return exact;
        const tier = item.tier || 0;
        if (state.metric === "likes") return tier * 0.2;
        if (state.metric === "views") return tier * 5;
        return tier * 0.5;
    }

    function getOrdered() {
        const out = [];
        for (const k of activeBuckets()) {
            const arr = state.buckets[k];
            if (!arr.length) continue;
            for (const item of arr) {
                if (passesFilters(item)) out.push(item);
            }
        }
        out.sort((a, b) => scoreItem(b) - scoreItem(a));
        return out;
    }

    function hasMore() {
        if (state.mode === "artist" || state.mode === "bookmarks") return !state.listDone;
        if (state.hasPop && activeSuffixes().some(s => !state.suffixState[s].done && state.suffixState[s].nextPage <= MAX_PAGES)) {
            return true;
        }
        if (state.hasPop && !state.useSpace && !state.triedSpaced) return true;
        if (state.view === "popular" && state.hasAlt && state.recoQueue.length > 0) return true;
        if (state.view === "popular" && !state.searchDone && state.searchPage <= MAX_PAGES) return true;
        return false;
    }

    function syncButtonStates() {
        const pop = $id(ID_POP);
        const bm = $id(ID_BM);
        if (pop) pop.classList.toggle(CLS_ACTIVE, state.view === "popular");
        if (bm) bm.classList.toggle(CLS_ACTIVE, state.view === "bookmarked");
    }

    function slimItem(i, bucket = "other") {
        const id = String(i.id);
        const cached = memCounts.get(id);
        const valid = cached && Date.now() - cached.ts <= COUNT_TTL;
        return {
            id,
            userId: String(i.userId || ""),
            url: i.url || "",
            title: i.title || "",
            alt: i.alt || "",
            userName: i.userName || "",
            profileImageUrl: i.profileImageUrl || "",
            pageCount: Number(i.pageCount) || 1,
            illustType: Number(i.illustType) || 0,
            xRestrict: Number(i.xRestrict) || 0,
            w: Number(i.width) || 0,
            h: Number(i.height) || 0,
            ai: Number(i.aiType) || 0,
            tier: Number(bucket) || 0,
            b: valid ? cached.b : null,
            l: valid ? cached.l : null,
            v: valid ? cached.v : null,
            bookmarkData: i.bookmarkData ? { id: i.bookmarkData.id } : null
        };
    }

    function getUrlFilters() {
        const p = new URLSearchParams(location.search);
        const mode = state.filters.rating !== "all" ? state.filters.rating : (p.get("mode") || "all");
        const ai = state.filters.ai === "no_ai" ? "1" : p.get("ai_type");
        return { mode, ai };
    }

    function collect(i, suffix, runId, allowUntagged, filters) {
        if (runId !== state.runId || !state.view || !i?.id) return false;
        const id = String(i.id);
        if (state.seen.has(id)) return false;

        if (state.mode === "tag") {
            const t = Number(i.illustType);
            if (!state.isManga && t === 1) return false;
            if (state.isManga && t === 0) return false;
            if (filters.mode === "r18" && Number(i.xRestrict) === 0) return false;
            if (filters.mode === "safe" && Number(i.xRestrict) > 0) return false;
            if (filters.ai === "1" && Number(i.aiType) === 2) return false;
        }

        const tags = Array.isArray(i.tags) ? i.tags : [];
        if (tags.includes(TAG_FAKE)) return false;

        let bucket = suffix || null;
        for (const tag of tags) {
            const m = suffixMatch(tag);
            if (m && SUFFIXES.includes(m[2])) {
                bucket = m[2];
                break;
            }
        }
        if (!bucket) {
            if (!allowUntagged) return false;
            bucket = "other";
        }

        const item = slimItem(i, bucket);
        state.seen.add(id);
        state.itemMap.set(id, item);
        state.buckets[bucket].push(item);
        scheduleRender();
        return true;
    }

    function scheduleRender(delay = 140) {
        if (!state.firstPainted) {
            state.firstPainted = true;
            requestAnimationFrame(() => state.view && renderPage(false));
            return;
        }
        if (state.renderTimer) return;
        state.renderTimer = setTimeout(() => {
            state.renderTimer = null;
            if (state.view) renderPage(false);
        }, delay);
    }

    // ---- Rate-Limit-Safe Progressive Count Enricher ----
    function updateStatusText() {
        const el = document.querySelector(`#${ID_TOOLBAR} .mashiro-status`);
        const btn = document.querySelector(`#${ID_TOOLBAR} .mashiro-count-btn:not(.mashiro-load-btn)`);
        const loadBtn = document.querySelector(`#${ID_TOOLBAR} .mashiro-load-btn`);
        const rem = Math.ceil((state.rateLimitUntil - Date.now()) / 1000);
        const total = state.seen.size;
        const ranked = [...state.itemMap.values()].filter(x => x.b != null).length;

        if (loadBtn) {
            loadBtn.disabled = state.fetching || !hasMore();
            loadBtn.textContent = state.fetching ? "Loading…" : "Load +180";
        }
        if (btn) {
            if (state.enriching) {
                btn.disabled = false;
                btn.textContent = "Stop";
            } else {
                btn.disabled = rem > 0 || (total > 0 && ranked >= total);
                btn.textContent = ranked > 0 && ranked < total ? "Count +60" : "Count page";
            }
        }
        if (!el) return;
        if (!total) {
            el.textContent = state.fetching ? "Loading..." : "";
            return;
        }
        if (rem > 0) {
            el.textContent = `Rate-limited — wait ${rem}s`;
        } else if (state.enriching) {
            el.textContent = `Counting ${state.enrichDone}/${state.enrichTotal}…`;
        } else if (state.fetching) {
            el.textContent = `Loading more (${total})…`;
        } else {
            el.textContent = ranked ? `${ranked}/${total} counted` : `${total} loaded`;
        }
    }

    async function enrichCounts(runId, auto = true) {
        if (!auto && state.enriching) {
            state.enrichStop = true;
            return;
        }
        if (state.enriching || runId !== state.runId || !state.view) return;
        const ordered = getOrdered();
        const start = (state.page - 1) * PAGE_SIZE;
        const pageItems = ordered.slice(start, start + PAGE_SIZE);
        const uncountedPage = pageItems.filter(x => x.b == null && !state.failedIds.has(x.id));

        // Always hydrate from IndexedDB first (instant, zero network requests)
        if (uncountedPage.length) {
            const cached = await idbGetMany(uncountedPage.map(x => x.id));
            if (runId !== state.runId || !state.view) return;
            let hydrated = 0;
            for (const item of uncountedPage) {
                const rec = cached.get(item.id);
                if (rec) {
                    item.b = rec.b;
                    item.l = rec.l;
                    item.v = rec.v;
                    updateCardBadgeInPlace(item);
                    hydrated++;
                }
            }
            if (hydrated) renderPage(false);
        }

        // On Tag pages in Bookmarks mode, skip automatic network counting (users入り already ranks them)
        if (auto && state.mode === "tag" && state.metric === "bookmarks") {
            updateStatusText();
            return;
        }

        if (Date.now() < state.rateLimitUntil) {
            updateStatusText();
            return;
        }

        let queue = pageItems.filter(x => x.b == null && !state.failedIds.has(x.id));
        if (!queue.length && !auto) {
            // Current page is already counted — count the next 60 uncounted artworks
            queue = ordered.filter(x => x.b == null && !state.failedIds.has(x.id)).slice(0, PAGE_SIZE);
        }
        if (!queue.length) {
            updateStatusText();
            return;
        }

        state.enriching = true;
        state.enrichStop = false;
        state.enrichDone = 0;
        state.enrichTotal = queue.length;
        updateStatusText();

        if (auto) {
            await new Promise(r => setTimeout(r, 350));
            if (state.enrichStop || runId !== state.runId || !state.view) {
                state.enriching = false;
                updateStatusText();
                return;
            }
        }

        let idx = 0;
        let active = 0;
        let aborted = false;

        await new Promise(resolve => {
            const pump = () => {
                if (aborted || state.enrichStop || runId !== state.runId || !state.view || idx >= queue.length) {
                    if (active === 0) resolve();
                    return;
                }
                while (!aborted && !state.enrichStop && active < ENRICH_CONCURRENCY && idx < queue.length) {
                    const item = queue[idx++];
                    active++;
                    fetchJson(`https://www.pixiv.net/ajax/illust/${item.id}`, 15000)
                        .then(data => {
                            if (aborted || runId !== state.runId || !state.view) return;
                            const body = data?.body;
                            if (body && typeof body.bookmarkCount === "number") {
                                const rec = {
                                    id: item.id,
                                    b: Number(body.bookmarkCount) || 0,
                                    l: Number(body.likeCount) || 0,
                                    v: Number(body.viewCount) || 0,
                                    ts: Date.now()
                                };
                                item.b = rec.b;
                                item.l = rec.l;
                                item.v = rec.v;
                                idbPutQueued(rec);
                                updateCardBadgeInPlace(item);
                            } else {
                                state.failedIds.add(item.id);
                            }
                            state.enrichDone++;
                        })
                        .catch(err => {
                            if (err?.status === 429) {
                                aborted = true;
                                state.rateLimitUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
                            } else {
                                state.failedIds.add(item.id);
                                state.enrichDone++;
                            }
                        })
                        .finally(() => {
                            active--;
                            updateStatusText();
                            if (!aborted && !state.enrichStop && runId === state.runId && state.view && idx < queue.length) {
                                setTimeout(pump, ENRICH_DELAY_MS);
                            } else if (active === 0) {
                                resolve();
                            }
                        });
                }
            };
            pump();
        });

        flushCountWrites();
        state.enriching = false;
        state.enrichStop = false;
        if (runId === state.runId && state.view) {
            renderPage(false);
            updateStatusText();
        }
    }

    // ---- Persistent Toolbar (built once, updated in place) ----
    function alignBars() {
        if (isMobile()) return;
        const grid = $id(ID_GRID) || state.grid;
        if (!grid) return;
        const rect = (grid.firstElementChild || grid).getBoundingClientRect();
        if (rect.width <= 0) return;
        for (const id of [ID_TOOLBAR, ID_ACTION_BAR]) {
            const el = $id(id);
            if (!el || !el.parentElement) continue;
            const pad = Math.max(0, Math.round(rect.left - el.parentElement.getBoundingClientRect().left));
            el.style.paddingLeft = el.style.paddingRight = `${pad}px`;
        }
    }

    if (!window.__pixivsortResizeBound) {
        window.__pixivsortResizeBound = true;
        window.addEventListener("resize", () => alignBars());
    }

    function makeSelect(key, options, onChange) {
        const sel = document.createElement("select");
        sel.className = "mashiro-select";
        sel.dataset.filterKey = key;
        for (const [val, label] of options) {
            const opt = document.createElement("option");
            opt.value = val;
            opt.textContent = label;
            sel.appendChild(opt);
        }
        sel.onchange = () => onChange(sel.value);
        return sel;
    }

    function ensureToolbar() {
        const grid = $id(ID_GRID);
        let bar = $id(ID_TOOLBAR);
        if (!state.view || !grid) {
            bar?.remove();
            return;
        }

        if (!bar) {
            bar = document.createElement("div");
            bar.id = ID_TOOLBAR;

            const row1 = document.createElement("div");
            row1.className = "mashiro-toolbar-row";

            const seg = document.createElement("div");
            seg.className = "mashiro-seg";
            for (const [m, label] of [["bookmarks", "Bookmarks"], ["likes", "Likes"], ["views", "Views"]]) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "mashiro-seg-btn";
                btn.dataset.metric = m;
                btn.textContent = label;
                btn.onclick = () => {
                    if (state.metric === m) return;
                    state.metric = m;
                    state.page = 1;
                    saveView(state.view, state.bmMin);
                    renderPage(false);
                    enrichCounts(state.runId, true);
                };
                seg.appendChild(btn);
            }
            row1.appendChild(seg);

            const onServerFilterChange = () => {
                state.page = 1;
                if (state.mode === "tag") {
                    state.suffixState = emptySuffixState();
                    state.prefetched100 = null;
                    state.searchPage = 1;
                    state.searchDone = false;
                    state.triedSpaced = false;
                    state.rankingsDone = false;
                    if (state.filters.rating === "r18") state.useSpace = true;
                    renderPage(false, true);
                    fetchTagWave(getQuery(), state.runId, PAGE_SIZE * 2);
                } else {
                    renderPage(false);
                }
            };

            row1.appendChild(
                makeSelect("rating", [["all", "Rating: All"], ["safe", "Safe"], ["r18", "R-18"]], v => {
                    state.filters.rating = v;
                    onServerFilterChange();
                })
            );
            row1.appendChild(
                makeSelect("ratio", [["all", "Ratio: All"], ["landscape", "Landscape"], ["portrait", "Portrait"], ["square", "Square"]], v => {
                    state.filters.ratio = v;
                    state.page = 1;
                    renderPage(false);
                })
            );
            row1.appendChild(
                makeSelect("ai", [["all", "AI: All"], ["no_ai", "No AI"], ["ai_only", "AI Only"]], v => {
                    state.filters.ai = v;
                    onServerFilterChange();
                })
            );
            row1.appendChild(
                makeSelect("type", [["all", "Type: All"], ["illust", "Illust"], ["manga", "Manga"], ["ugoira", "Ugoira"]], v => {
                    state.filters.type = v;
                    state.page = 1;
                    renderPage(false);
                })
            );

            const loadBtn = document.createElement("button");
            loadBtn.type = "button";
            loadBtn.className = "mashiro-count-btn mashiro-load-btn";
            loadBtn.textContent = "Load +180";
            loadBtn.title = "Fetch more artworks matching your current filters";
            loadBtn.onclick = () => {
                if (state.fetching || !hasMore()) return;
                const runId = state.runId;
                if (state.mode === "artist") fetchArtistMore(state.route, runId, 4);
                else if (state.mode === "bookmarks") fetchBookmarksMore(state.route, runId, 4);
                else fetchTagWave(getQuery(), runId, getOrdered().length + 180);
            };
            row1.appendChild(loadBtn);

            const countBtn = document.createElement("button");
            countBtn.type = "button";
            countBtn.className = "mashiro-count-btn";
            countBtn.textContent = "Count page";
            countBtn.title = "Fetch exact bookmarks, likes & views for this page";
            countBtn.onclick = () => enrichCounts(state.runId, false);
            row1.appendChild(countBtn);

            const status = document.createElement("span");
            status.className = "mashiro-status";
            row1.appendChild(status);
            bar.appendChild(row1);

            const bmRow = document.createElement("div");
            bmRow.id = ID_BM_BAR;
            for (const [label, val] of BM_THRESHOLDS) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "mashiro-bm-pill";
                btn.dataset.val = String(val);
                btn.textContent = label;
                btn.onclick = async () => {
                    state.bmMin = val;
                    state.page = 1;
                    saveView("bookmarked", val);
                    const runId = state.runId;
                    const query = getQuery();
                    const needed = query && state.hasPop
                        ? activeSuffixes().filter(s => !state.suffixState[s].done && state.buckets[s].length < PAGE_SIZE)
                        : [];
                    renderPage(false, needed.length > 0);
                    if (needed.length) {
                        const filters = getUrlFilters();
                        await Promise.allSettled(
                            needed.slice(0, 3).map(s => fetchSuffixPage(query, s, runId, filters))
                        );
                        if (runId === state.runId && state.view === "bookmarked") {
                            renderPage(false, false);
                            if (state.seen.size > 0) saveCache();
                            enrichCounts(runId, true);
                        }
                    } else {
                        enrichCounts(runId, true);
                    }
                };
                bmRow.appendChild(btn);
            }
            bar.appendChild(bmRow);
            grid.insertAdjacentElement("beforebegin", bar);
        }

        // Sync active states in place without recreating DOM
        bar.querySelectorAll(".mashiro-seg-btn").forEach(b =>
            b.classList.toggle("mashiro-seg-active", b.dataset.metric === state.metric)
        );
        bar.querySelectorAll(".mashiro-select").forEach(s => {
            const val = state.filters[s.dataset.filterKey] || "all";
            if (s.value !== val) s.value = val;
            s.classList.toggle("mashiro-filter-on", val !== "all");
        });
        const bmRow = $id(ID_BM_BAR);
        if (bmRow) {
            const showBm = state.mode === "tag" && state.view === "bookmarked";
            bmRow.style.display = showBm ? "flex" : "none";
            if (showBm) {
                bmRow.querySelectorAll(".mashiro-bm-pill").forEach(b =>
                    b.classList.toggle("mashiro-bm-pill-active", Number(b.dataset.val) === state.bmMin)
                );
            }
        }
        updateStatusText();
        requestAnimationFrame(alignBars);
    }

    function renderPagination(totalPages) {
        const grid = $id(ID_GRID);
        if (!grid) return;
        let nav = $id(ID_NAV);
        if (!nav) {
            nav = document.createElement("nav");
            nav.id = ID_NAV;
            nav.setAttribute("aria-label", "PixivSort pagination");
            grid.insertAdjacentElement("afterend", nav);
        }
        nav.innerHTML = "";
        if (totalPages <= 1 && !hasMore()) return;

        const cur = state.page;
        const win = isMobile() ? 4 : 6;
        let start = Math.max(1, cur - Math.floor(win / 2));
        let end = Math.min(totalPages, start + win);
        start = Math.max(1, end - win);

        if (cur > 1) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "mashiro-page-btn mashiro-page-arrow";
            b.appendChild(makeSvg("0 0 24 24", 18, "M15 18l-6-6 6-6", null, 2.6));
            b.onclick = () => goToPage(cur - 1);
            nav.appendChild(b);
        }

        for (let p = start; p <= end; p++) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "mashiro-page-btn" + (p === cur ? " mashiro-page-current" : "");
            b.textContent = String(p);
            b.disabled = p === cur;
            b.onclick = () => goToPage(p);
            nav.appendChild(b);
        }

        if (cur < totalPages || hasMore()) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "mashiro-page-btn mashiro-page-arrow";
            b.appendChild(makeSvg("0 0 24 24", 18, "M9 18l6-6-6-6", null, 2.6));
            b.onclick = () => goToPage(cur + 1);
            nav.appendChild(b);
        }
    }

    function renderPage(scroll = false, forceLoading = false) {
        const grid = $id(ID_GRID);
        if (!grid) return;
        ensureToolbar();

        const ordered = getOrdered();
        const totalPages = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;

        const existingCards = new Map();
        for (const child of [...grid.children]) {
            if (child.id && child.id.startsWith("inj-art-")) existingCards.set(child.id, child);
        }

        const frag = document.createDocumentFragment();
        const start = (state.page - 1) * PAGE_SIZE;
        for (const item of ordered.slice(start, start + PAGE_SIZE)) {
            const existing = existingCards.get(`inj-art-${item.id}`);
            if (existing) {
                const wrap = existing.querySelector(".mashiro-thumb-wrap");
                if (wrap) {
                    wrap.querySelector(".mashiro-count-badge")?.remove();
                    const cBadge = makeCountBadge(item);
                    if (cBadge) wrap.appendChild(cBadge);
                }
                existing.querySelector(".mashiro-stats")?.remove();
                const stats = makeStatsRow(item);
                if (stats) existing.appendChild(stats);
                frag.appendChild(existing);
            } else {
                const card = buildCard(item);
                if (card) frag.appendChild(card);
            }
        }

        grid.replaceChildren(frag);

        let empty = $id(ID_EMPTY);
        if (ordered.length === 0) {
            if (!empty) {
                empty = document.createElement("div");
                empty.id = ID_EMPTY;
                grid.insertAdjacentElement("afterend", empty);
            }
            const loading = forceLoading || state.fetching || activeSuffixes().some(s => state.suffixState[s]?.loading);
            empty.textContent = loading ? "Loading artworks..." : "No artworks match the current filters.";
        } else {
            empty?.remove();
        }

        requestAnimationFrame(alignBars);
        renderPagination(totalPages);
        syncButtonStates();

        if (scroll) {
            ($id(ID_TOOLBAR) || $id(ID_ACTION_BAR) || $id(ID_POP) || grid).scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    async function goToPage(target) {
        if (!state.view || target < 1) return;
        const runId = state.runId;
        const pages = Math.max(1, Math.ceil(getOrdered().length / PAGE_SIZE));

        if (target > pages && hasMore()) {
            if (state.mode === "artist") await fetchArtistMore(state.route, runId, 3);
            else if (state.mode === "bookmarks") await fetchBookmarksMore(state.route, runId, 3);
            else await fetchTagWave(getQuery(), runId, (target + 1) * PAGE_SIZE);
            if (runId !== state.runId || !state.view) return;
        }

        const updated = Math.max(1, Math.ceil(getOrdered().length / PAGE_SIZE));
        state.page = Math.min(target, updated);
        renderPage(true);
        enrichCounts(runId, true);

        if (state.page >= updated && hasMore()) {
            if (state.mode === "artist") fetchArtistMore(state.route, runId, 2);
            else if (state.mode === "bookmarks") fetchBookmarksMore(state.route, runId, 2);
            else fetchTagWave(getQuery(), runId, (state.page + 1) * PAGE_SIZE);
        }
    }

    // ---- Progressive Top-Down Tag Fetcher (3 requests instead of 18+) ----
    async function fetchSuffixPage(query, suffix, runId, filters) {
        const info = state.suffixState[suffix];
        if (!info || info.done || info.loading || info.nextPage > MAX_PAGES || runId !== state.runId || !state.view) return;

        info.loading = true;
        const p = info.nextPage;
        try {
            let data;
            if (suffix === "100" && p === 1 && state.prefetched100) {
                data = state.prefetched100;
                state.prefetched100 = null;
            } else {
                data = await fetchJson(suffixUrl(query, suffix, p, state.useSpace));
            }
            if (runId !== state.runId || !state.view) return;
            const arr = data?.body?.illustManga?.data || [];
            arr.forEach(i => collect(i, suffix, runId, false, filters));
            if (arr.length < 60 || p >= MAX_PAGES) info.done = true;
            else info.nextPage = p + 1;
        } catch {
            info.done = true;
        } finally {
            info.loading = false;
        }
    }

    // ---- Signal 2: Pixiv Rankings Cross-Match (cached 24h in IndexedDB) ----
    function normalizeRankingWork(c, modeName) {
        const isR18 = modeName.includes("r18") || Number(c.illust_content_type?.sexual || 0) > 0;
        return {
            id: String(c.illust_id),
            userId: String(c.user_id || ""),
            url: c.url || "",
            title: c.title || "",
            alt: c.title || "",
            userName: c.user_name || "",
            profileImageUrl: c.profile_img || "",
            pageCount: Number(c.illust_page_count) || 1,
            illustType: Number(c.illust_type) || 0,
            xRestrict: isR18 ? 1 : 0,
            width: Number(c.width) || 0,
            height: Number(c.height) || 0,
            aiType: 0,
            tags: Array.isArray(c.tags) ? c.tags : [],
            bookmarkData: c.is_bookmarked ? { id: "ok" } : null
        };
    }

    async function loadRankingMode(modeName, content) {
        const key = `${modeName}_${content}`;
        const cached = await idbGetRanking(key);
        if (cached) return cached;

        const items = [];
        try {
            const data = await fetchJson(
                `https://www.pixiv.net/ranking.php?mode=${modeName}&content=${content}&p=1&format=json`,
                5000
            );
            for (const c of data?.contents || []) {
                if (c?.illust_id) items.push(normalizeRankingWork(c, modeName));
            }
            if (items.length) idbPutRanking(key, items);
        } catch {}
        return items;
    }

    async function fetchRankingMatches(query, runId, filters) {
        const qLower = query.toLowerCase();
        const content = state.isManga ? "manga" : "illust";
        const modes =
            filters.mode === "r18"
                ? ["daily_r18", "weekly_r18"]
                : filters.mode === "safe"
                  ? ["daily", "weekly"]
                  : ["daily", "weekly", "daily_r18"];

        const results = await Promise.allSettled(modes.map(m => loadRankingMode(m, content)));
        if (runId !== state.runId || !state.view) return;

        for (const res of results) {
            if (res.status !== "fulfilled") continue;
            for (const w of res.value) {
                if (runId !== state.runId || !state.view) return;
                if (!w.tags.some(t => t.toLowerCase() === qLower)) continue;
                if (collect(w, null, runId, true, filters)) {
                    const saved = state.itemMap.get(w.id);
                    if (saved && saved.tier < 1000) saved.tier = 1000;
                    if (!state.recoVisited.has(w.id)) state.recoQueue.push(w.id);
                }
            }
        }
    }

    // ---- Signal 3: Recommendation Graph Crawling (works on untagged & R-18 popular works) ----
    async function fetchRecoWave(query, runId, filters, maxSeeds = 4) {
        const qLower = query.toLowerCase();
        const tasks = [];
        while (state.recoQueue.length && tasks.length < maxSeeds) {
            const id = state.recoQueue.shift();
            if (state.recoVisited.has(id)) continue;
            state.recoVisited.add(id);
            tasks.push(
                fetchJson(recoUrl(id), 6000)
                    .then(data => {
                        if (runId !== state.runId || !state.view) return;
                        for (const i of data?.body?.illusts || []) {
                            if (Array.isArray(i.tags) && !i.tags.some(t => t.toLowerCase() === qLower)) continue;
                            if (collect(i, null, runId, true, filters) && i.id) {
                                const sid = String(i.id);
                                const saved = state.itemMap.get(sid);
                                if (saved && saved.tier < 500) saved.tier = 500;
                                if (!state.recoVisited.has(sid)) state.recoQueue.push(sid);
                            }
                        }
                    })
                    .catch(() => {})
            );
        }
        await Promise.allSettled(tasks);
    }

    function seedRecoFromPreviewAndTop(query, runId, filters) {
        if (state.prefetchedAlt) {
            const data = state.prefetchedAlt;
            state.prefetchedAlt = null;
            for (const i of [...(data?.body?.popular?.permanent || []), ...(data?.body?.popular?.recent || [])]) {
                if (runId !== state.runId || !state.view) return;
                if (collect(i, null, runId, state.view === "popular", filters)) {
                    const saved = state.itemMap.get(String(i.id));
                    if (saved && saved.tier < 1000) saved.tier = 1000;
                }
                if (i.id && !state.recoVisited.has(String(i.id))) state.recoQueue.push(String(i.id));
            }
        }
        if (state.recoQueue.length < 4) {
            for (const item of getOrdered().slice(0, 6)) {
                if (!state.recoVisited.has(item.id) && !state.recoQueue.includes(item.id)) {
                    state.recoQueue.push(item.id);
                }
            }
        }
    }

    async function fetchTagWave(query, runId, targetCount = 120) {
        if (state.fetching || runId !== state.runId || !state.view) return;
        state.fetching = true;
        updateStatusText();
        const filters = getUrlFilters();

        try {
            // Run Rankings cross-match once per view/filter in parallel (capped at 3.5s so it never stalls Loading)
            let rankP = Promise.resolve();
            if (state.view === "popular" && !state.rankingsDone) {
                state.rankingsDone = true;
                rankP = Promise.race([
                    fetchRankingMatches(query, runId, filters),
                    new Promise(r => setTimeout(r, 3500))
                ]);
            }

            if (state.hasPop) {
                let waves = 0;
                // Fetch top-down in waves of 3 tiers, stopping once we hit targetCount or 6 waves
                while (runId === state.runId && state.view && getOrdered().length < targetCount && waves < 6) {
                    let active = activeSuffixes().filter(s => !state.suffixState[s].done);
                    if (!active.length && !state.useSpace && !state.triedSpaced) {
                        // Direct <tag>XXXXusers入り exhausted — switch to spaced <tag> XXXXusers入り
                        state.useSpace = true;
                        state.triedSpaced = true;
                        state.suffixState = emptySuffixState();
                        state.prefetched100 = null;
                        active = activeSuffixes();
                    }
                    if (!active.length) break;
                    waves++;
                    const wave = active.slice(0, 3);
                    await Promise.allSettled(wave.map(s => fetchSuffixPage(query, s, runId, filters)));
                }
            }

            await rankP;

            // Always run a recommendation wave on Popular mode to surface popular non-users入り & R-18 works
            if (state.view === "popular" && runId === state.runId) {
                seedRecoFromPreviewAndTop(query, runId, filters);
                if (state.recoQueue.length) {
                    await fetchRecoWave(query, runId, filters, 4);
                }
            }

            // Final fallback: pull regular Pixiv search pages (with mode=r18 / safe / all) so Load +180 & > never stall
            if (state.view === "popular" && !state.searchDone && getOrdered().length < targetCount) {
                let fetched = 0;
                while (runId === state.runId && state.view && !state.searchDone && getOrdered().length < targetCount && fetched < 3 && state.searchPage <= MAX_PAGES) {
                    fetched++;
                    try {
                        const data = await fetchJson(searchUrl(query, state.searchPage++, false));
                        if (runId !== state.runId || !state.view) break;
                        const arr = data?.body?.illustManga?.data || [];
                        arr.forEach(i => collect(i, null, runId, true, filters));
                        if (arr.length < 60) state.searchDone = true;
                    } catch {
                        state.searchDone = true;
                    }
                }
            }
        } finally {
            state.fetching = false;
            if (runId === state.runId && state.view) {
                renderPage(false);
                if (state.seen.size > 0 && state.filters.rating === "all" && state.filters.ai === "all") saveCache();
                enrichCounts(runId, true);
            }
        }
    }

    // ---- Lazy Artist & Bookmarks Fetchers (3 batches of 48 at a time) ----
    async function fetchArtistMore(route, runId, batches = 3) {
        if (state.fetching || state.listDone || runId !== state.runId || !state.view) return;
        state.fetching = true;
        try {
            if (route.tag) {
                const cat = route.sub === "manga" ? "manga" : "illusts";
                for (let b = 0; b < batches && runId === state.runId && state.view && !state.listDone; b++) {
                    const url = `https://www.pixiv.net/ajax/user/${route.uid}/${cat}/tag?tag=${encodeURIComponent(route.tag)}&offset=${state.listOffset}&limit=48&lang=en`;
                    const data = await fetchJson(url);
                    const works = data?.body?.works || [];
                    works.forEach(i => collect(i, null, runId, true, {}));
                    state.listOffset += works.length;
                    if (works.length < 48) state.listDone = true;
                }
            } else {
                if (!state.artistIds) {
                    const all = await fetchJson(`https://www.pixiv.net/ajax/user/${route.uid}/profile/all?lang=en`);
                    if (runId !== state.runId || !state.view) return;
                    const body = all?.body || {};
                    const ids = [];
                    if (route.sub !== "manga" && body.illusts && typeof body.illusts === "object") {
                        ids.push(...Object.keys(body.illusts));
                    }
                    if (route.sub !== "illustrations" && body.manga && typeof body.manga === "object") {
                        ids.push(...Object.keys(body.manga));
                    }
                    ids.sort((a, b) => Number(b) - Number(a));
                    state.artistIds = ids;
                    state.artistIdx = 0;
                }
                for (let b = 0; b < batches && runId === state.runId && state.view; b++) {
                    const chunk = state.artistIds.slice(state.artistIdx, state.artistIdx + 48);
                    if (!chunk.length) {
                        state.listDone = true;
                        break;
                    }
                    state.artistIdx += chunk.length;
                    const qs = chunk.map(id => `ids[]=${encodeURIComponent(id)}`).join("&");
                    const data = await fetchJson(
                        `https://www.pixiv.net/ajax/user/${route.uid}/profile/illusts?${qs}&work_category=illustManga&is_first_page=1&lang=en`
                    );
                    if (runId !== state.runId || !state.view) return;
                    Object.values(data?.body?.works || {}).forEach(w => collect(w, null, runId, true, {}));
                    if (state.artistIdx >= state.artistIds.length) state.listDone = true;
                }
            }
        } catch (err) {
            console.warn("[PixivSort] Artist fetch failed:", err);
        } finally {
            state.fetching = false;
            if (runId === state.runId && state.view) {
                renderPage(false);
                enrichCounts(runId, true);
            }
        }
    }

    async function fetchBookmarksMore(route, runId, batches = 3) {
        if (state.fetching || state.listDone || runId !== state.runId || !state.view) return;
        state.fetching = true;
        try {
            for (let b = 0; b < batches && runId === state.runId && state.view && !state.listDone; b++) {
                const url = `https://www.pixiv.net/ajax/user/${route.uid}/illusts/bookmarks?tag=${encodeURIComponent(route.tag)}&offset=${state.listOffset}&limit=48&rest=${route.rest}&lang=en`;
                const data = await fetchJson(url);
                if (runId !== state.runId || !state.view) return;
                const works = data?.body?.works || [];
                works.forEach(w => collect(w, null, runId, true, {}));
                state.listOffset += works.length;
                if (works.length < 48) state.listDone = true;
            }
        } catch (err) {
            console.warn("[PixivSort] Bookmarks fetch failed:", err);
        } finally {
            state.fetching = false;
            if (runId === state.runId && state.view) {
                renderPage(false);
                enrichCounts(runId, true);
            }
        }
    }

    // ---- Grid Mount / Hide / Restore ----
    function mountGrid() {
        $id(ID_GRID)?.remove();
        $id(ID_NAV)?.remove();
        $id(ID_TOOLBAR)?.remove();
        $id(ID_EMPTY)?.remove();
        if (!state.grid || !document.contains(state.grid)) return null;

        const g = document.createElement(state.grid.tagName);
        g.id = ID_GRID;
        g.className = state.grid.className;
        g.classList.remove(CLS_HIDDEN);
        state.grid.insertAdjacentElement("afterend", g);
        return g;
    }

    function hideOriginal() {
        if (state.grid && document.contains(state.grid)) state.grid.classList.add(CLS_HIDDEN);
        for (const nav of document.querySelectorAll("nav")) {
            if (nav.id === ID_NAV || nav.closest("header")) continue;
            if (nav.querySelector('a[href="/"],a[href="/en/"],input')) continue;
            const hasPageLink = [...nav.querySelectorAll("a[href]")].some(a =>
                /[?&]p=\d+/.test(a.getAttribute("href") || "")
            );
            if (hasPageLink) nav.classList.add(CLS_HIDDEN);
        }
    }

    function restoreOriginal() {
        $id(ID_GRID)?.remove();
        $id(ID_NAV)?.remove();
        $id(ID_TOOLBAR)?.remove();
        $id(ID_EMPTY)?.remove();
        document.querySelectorAll(`.${CLS_HIDDEN}`).forEach(el => el.classList.remove(CLS_HIDDEN));
    }

    function resetData() {
        clearTimeout(state.renderTimer);
        state.renderTimer = null;
        state.buckets = emptyBuckets();
        state.itemMap = new Map();
        state.seen = new Set();
        state.suffixState = emptySuffixState();
        state.recoQueue = [];
        state.recoVisited = new Set();
        state.artistIds = null;
        state.artistIdx = 0;
        state.listOffset = 0;
        state.listDone = false;
        state.searchPage = 1;
        state.searchDone = false;
        state.triedSpaced = false;
        state.rankingsDone = false;
        state.page = 1;
        state.fetching = false;
        state.firstPainted = false;
        state.enriching = false;
        state.enrichDone = 0;
        state.enrichTotal = 0;
    }

    function exitView(clearSaved = true) {
        state.runId++;
        state.view = null;
        resetData();
        restoreOriginal();
        if (clearSaved) saveView(null);
        syncButtonStates();
    }

    function hydrateCache(cached) {
        if (!cached?.buckets) return false;
        let count = 0;
        for (const k of BUCKETS) {
            for (const item of cached.buckets[k] || []) {
                if (!item?.id || state.seen.has(item.id)) continue;
                const c = memCounts.get(item.id);
                if (c && Date.now() - c.ts <= COUNT_TTL) {
                    item.b = c.b;
                    item.l = c.l;
                    item.v = c.v;
                }
                state.seen.add(item.id);
                state.itemMap.set(item.id, item);
                state.buckets[k].push(item);
                count++;
            }
        }
        return count > 0;
    }

    async function enterView(view, bmMin = 0, cached = null) {
        const route = parseRoute();
        if (!route) return;
        if (route.mode === "tag" && !state.hasPop && !state.hasAlt) return;

        // Instant switch between Popular and Bookmarked on tag pages
        const existing = $id(ID_GRID);
        if (route.mode === "tag" && state.view && existing && state.seen.size > 0) {
            state.view = view;
            state.bmMin = view === "bookmarked" ? bmMin : 0;
            state.page = 1;
            existing.classList.remove(CLS_HIDDEN);
            saveView(view, state.bmMin);
            renderPage(false);
            enrichCounts(state.runId, true);
            return;
        }

        if (!captureGrid() && !(await waitFor(captureGrid, 8000))) return;

        const runId = ++state.runId;
        resetData();
        state.mode = route.mode;
        state.route = route;
        state.view = view;
        state.bmMin = view === "bookmarked" ? bmMin : 0;
        state.isManga = location.href.includes("/manga");
        saveView(view, state.bmMin);

        mountGrid();
        hideOriginal();
        ensureToolbar();
        syncButtonStates();

        if (route.mode === "artist") {
            await fetchArtistMore(route, runId, 3);
            return;
        }
        if (route.mode === "bookmarks") {
            await fetchBookmarksMore(route, runId, 3);
            return;
        }

        // Tag page
        if (cached && hydrateCache(cached)) {
            state.firstPainted = true;
            renderPage(false);
            enrichCounts(runId, true);
        }

        const query = getQuery();
        if (!query) return;
        await fetchTagWave(query, runId, PAGE_SIZE * 2);
    }

    function wireToggleBtn(btn, label, view) {
        btn.textContent = label;
        btn.style.color = "";
        btn.classList.remove(CLS_ACTIVE);
        btn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            if (state.view === view) exitView(true);
            else enterView(view, view === "bookmarked" ? state.bmMin : 0);
        };
        return btn;
    }

    function injectBtn(og, id, label, view) {
        let btn = $id(id);
        if (!btn) {
            btn = document.createElement("button");
            btn.type = "button";
            btn.id = id;
            btn.className = og.className;
        }
        if (og.nextElementSibling !== btn) og.insertAdjacentElement("afterend", btn);
        return wireToggleBtn(btn, label, view);
    }

    function injectActionBar(grid, buttons) {
        let bar = $id(ID_ACTION_BAR);
        if (!bar) {
            bar = document.createElement("div");
            bar.id = ID_ACTION_BAR;
        }
        if (grid.previousElementSibling !== bar) {
            grid.insertAdjacentElement("beforebegin", bar);
        }
        bar.innerHTML = "";
        const refs = {};
        for (const [id, label, view] of buttons) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = id;
            bar.appendChild(btn);
            refs[id] = wireToggleBtn(btn, label, view);
        }
        requestAnimationFrame(alignBars);
        return refs;
    }

    // Smart availability check: tries spaced <tag> 100users入り whenever direct has < 15 results or mode=r18
    async function checkAvailability(query) {
        const [direct, alt] = await Promise.allSettled([
            fetchJson(suffixUrl(query, 100, 1, false)),
            fetchJson(searchUrl(query))
        ]);
        const dVal = direct.status === "fulfilled" ? direct.value : null;
        const dCount = dVal?.body?.illustManga?.data?.length || 0;
        let sCount = 0;
        let sVal = null;
        if (dCount < 15 || getUrlFilters().mode === "r18") {
            try {
                sVal = await fetchJson(suffixUrl(query, 100, 1, true));
                sCount = sVal?.body?.illustManga?.data?.length || 0;
            } catch {}
        }
        const useSpace = sCount > dCount;
        const altData = alt.status === "fulfilled" ? alt.value : null;
        const aHas = Boolean(altData?.body?.popular?.permanent?.length || altData?.body?.popular?.recent?.length);
        state.prefetchedAlt = altData;
        state.prefetched100 = useSpace ? sVal : dCount > 0 ? dVal : null;
        return { hasPop: dCount > 0 || sCount > 0, useSpace, hasAlt: aHas };
    }

    async function init() {
        const route = parseRoute();
        if (!route) {
            state.lastUrl = location.href;
            $id(ID_ACTION_BAR)?.remove();
            if (state.view || document.querySelector(`.${CLS_HIDDEN}`)) exitView(false);
            return;
        }
        if (state.lastUrl === location.href && $id(ID_POP)) return;
        state.lastUrl = location.href;
        state.mode = route.mode;
        state.route = route;
        state.filters = defaultFilters();

        exitView(false);
        $id(ID_ACTION_BAR)?.remove();

        const initId = ++state.runId;
        const saved = loadView();
        if (saved?.metric) state.metric = saved.metric;

        if (route.mode === "artist" || route.mode === "bookmarks") {
            const grid = await waitFor(captureGrid, 10000);
            if (!grid || initId !== state.runId) return;
            injectActionBar(grid, [[ID_POP, "Sort by Popular", "popular"]]);
            if (saved?.view === "popular") await enterView("popular", 0);
            return;
        }

        const query = getQuery();
        if (!query) return;

        const cached = loadCache();
        const popSortP = waitFor(() => findFilterBtn(/^(Sort by popularity|人気順)$/i), isMobile() ? 1800 : 12000);
        const gridP = waitFor(captureGrid, 10000);
        const availP = cached
            ? Promise.resolve({ hasPop: cached.hasPop, useSpace: cached.useSpace, hasAlt: cached.hasAlt })
            : checkAvailability(query);

        const ogPop = await popSortP;
        if (initId !== state.runId) return;

        let injPop = null;
        let injBm = null;

        if (ogPop) {
            injPop = injectBtn(ogPop, ID_POP, "Popular", "popular");
            const ogBm = findFilterBtn(/^(Most bookmarked|ブックマーク数順?)$/i);
            injBm = ogBm ? injectBtn(ogBm, ID_BM, "Bookmarked", "bookmarked") : null;
        } else {
            const grid = await gridP;
            if (!grid || initId !== state.runId) return;
            const refs = injectActionBar(grid, [
                [ID_POP, "Popular", "popular"],
                [ID_BM, "Bookmarked", "bookmarked"]
            ]);
            injPop = refs[ID_POP];
            injBm = refs[ID_BM];
        }

        const avail = await availP;
        if (initId !== state.runId) return;

        if (ogPop) {
            const latestPop = findFilterBtn(/^(Sort by popularity|人気順)$/i);
            if (latestPop && latestPop.nextElementSibling !== injPop) latestPop.insertAdjacentElement("afterend", injPop);
            const latestBm = findFilterBtn(/^(Most bookmarked|ブックマーク数順?)$/i);
            if (latestBm) injBm = injectBtn(latestBm, ID_BM, "Bookmarked", "bookmarked");
        }

        state.hasPop = avail.hasPop;
        state.useSpace = avail.useSpace;
        state.hasAlt = avail.hasAlt;

        const color = state.hasPop ? COLOR_ORANGE : state.hasAlt ? COLOR_BLUE : "";
        if (injPop) injPop.style.color = color;
        if (injBm) injBm.style.color = color;

        if (saved && (state.hasPop || state.hasAlt)) {
            await gridP;
            if (initId !== state.runId) return;
            await enterView(saved.view, saved.bmMin, cached);
        }
    }

    if (!window.__pixivsortRouteBound) {
        window.__pixivsortRouteBound = true;
        const onRoute = () => setTimeout(init, 60);
        for (const method of ["pushState", "replaceState"]) {
            const orig = history[method];
            history[method] = function (...args) {
                const ret = orig.apply(this, args);
                onRoute();
                return ret;
            };
        }
        window.addEventListener("popstate", onRoute);
        setInterval(() => {
            if (location.href !== state.lastUrl) init();
        }, 2000);
    }

    init();
})();
