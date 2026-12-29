// ==UserScript==
// @name         PixivSort
// @namespace    PixivSort
// @version      1.0.0
// @description  Browse Pixiv tag pages by popularity and bookmark tiers on desktop and mobile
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
.mashiro-hidden { display: none !important; }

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
#inj-bm:hover { opacity: 0.85; }

#inj-pop.mashiro-active,
#inj-bm.mashiro-active {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
}

#mashiro-mobile-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    padding: 8px 12px;
    margin: 4px 0 10px;
}

#mashiro-mobile-bar #inj-pop,
#mashiro-mobile-bar #inj-bm {
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(133, 133, 133, 0.35);
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
}

#mashiro-mobile-bar #inj-pop.mashiro-active,
#mashiro-mobile-bar #inj-bm.mashiro-active {
    background-color: rgba(253, 158, 22, 0.18);
    border-color: rgb(253, 158, 22);
    text-decoration: none;
}

#mashiro-bm-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    width: 100%;
    box-sizing: border-box;
    margin: 12px 0 20px;
}

.mashiro-bm-pill {
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid rgba(133, 133, 133, 0.35);
    background: transparent;
    color: #a0a0a0;
    font-size: 13px;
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

.mashiro-thumb-wrap { position: relative; }

.mashiro-r18-badge {
    position: absolute;
    top: 6px;
    left: 6px;
    z-index: 4;
    padding: 1px 6px;
    border-radius: 4px;
    background: #ff4060;
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.5;
    pointer-events: none;
}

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

.mashiro-page-badge svg { fill: currentColor; }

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

.mashiro-page-arrow { color: #a0a0a0; }

.mashiro-heart-btn {
    cursor: pointer;
    position: relative;
    z-index: 5;
    pointer-events: auto;
}

.mashiro-heart-svg { transition: transform 0.15s; }
.mashiro-heart-btn:active .mashiro-heart-svg { transform: scale(0.88); }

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
    #mashiro-bm-bar {
        flex-wrap: nowrap;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding: 4px 12px !important;
        margin: 4px 0 12px;
        scrollbar-width: none;
    }
    #mashiro-bm-bar::-webkit-scrollbar { display: none; }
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
    const COLOR_ORANGE = "rgb(253, 158, 22)";
    const COLOR_BLUE = "rgb(0, 150, 250)";

    const ID_POP = "inj-pop";
    const ID_BM = "inj-bm";
    const ID_MOBILE_BAR = "mashiro-mobile-bar";
    const ID_BM_BAR = "mashiro-bm-bar";
    const ID_GRID = "mashiro-grid";
    const ID_NAV = "mashiro-pagination";
    const ID_EMPTY = "mashiro-empty";
    const CLS_HIDDEN = "mashiro-hidden";
    const CLS_ACTIVE = "mashiro-active";
    const CLS_CARD = "inj-li";

    const emptyBuckets = () => Object.fromEntries(BUCKETS.map(k => [k, []]));
    const emptySuffixState = () => Object.fromEntries(SUFFIXES.map(k => [k, { nextPage: 1, done: false, loading: false }]));

    const state = (window.__pixivsort = window.__pixivsort || {
        grid: null,
        cardTpl: null,
        csrf: null,
        buckets: emptyBuckets(),
        seen: new Set(),
        suffixState: emptySuffixState(),
        recoQueue: [],
        recoVisited: new Set(),
        hasPop: false,
        hasAlt: false,
        useSpace: false,
        isManga: false,
        view: null,
        bmMin: 0,
        fetching: false,
        page: 1,
        renderTimer: null,
        firstPainted: false,
        lastUrl: "",
        runId: 0,
        prefetchedAlt: null
    });

    const $id = id => document.getElementById(id);
    const isMobile = () => window.innerWidth <= 900;
    const persistKey = () => `pixivsort:view:${location.pathname}`;
    const cacheKey = () => `pixivsort:cache:v4:${location.pathname}${location.search}`;
    const suffixMatch = s => (s ? s.match(/(((10|30|5)0+)users入り)$/) : null);
    const langPrefix = () => (location.pathname.startsWith("/en/") ? "/en" : "");

    function isTagPage() {
        if (/\/tags\/.+\/(?:illustrations|manga|artworks)/.test(location.pathname)) return true;
        return isMobile() && /\/tags\/[^/?#]+\/?$/.test(location.pathname);
    }

    function saveView(view, bmMin = 0) {
        try {
            if (!view) sessionStorage.removeItem(persistKey());
            else sessionStorage.setItem(persistKey(), JSON.stringify({ view, bmMin }));
        } catch {}
    }

    function loadView() {
        try {
            const p = JSON.parse(sessionStorage.getItem(persistKey()) || "null");
            if (p && (p.view === "popular" || p.view === "bookmarked")) {
                return { view: p.view, bmMin: Number(p.bmMin) || 0 };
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
            if (el.id === ID_POP || el.id === ID_BM || el.closest(`#${ID_MOBILE_BAR}`)) continue;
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
        if (!params.has("mode")) params.set("mode", "all");
        if (partial || !params.has("s_mode")) params.set("s_mode", "s_tag");
        if (!params.has("type")) params.set("type", "all");
        params.delete("csw");
        params.delete("r");
        return `https://www.pixiv.net/ajax/search/artworks/${encodeURIComponent(query)}?${params}`;
    }

    const suffixUrl = (q, s, p = 1, sp = false) => searchUrl(sp ? `${q} ${s}users入り` : `${q}${s}users入り`, p, true);
    const recoUrl = id => `https://www.pixiv.net/ajax/illust/${id}/recommend/init?limit=180&lang=en`;

    async function fetchJson(url) {
        const res = await fetch(url, { credentials: "same-origin" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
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
                saveCache();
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
                img.src = item.profileImageUrl;
                img.alt = item.userName;
            } else if (!img && (a.textContent || "").trim()) {
                setLeafText(a, item.userName);
            }
        }

        wireBookmarkBtn(post, item);
        return post;
    }

    const activeSuffixes = () => {
        if (state.view !== "bookmarked" || !state.bmMin) return SUFFIXES;
        return state.bmMin === 10000
            ? SUFFIXES.filter(s => Number(s) >= 10000)
            : [String(state.bmMin)];
    };

    const activeBuckets = () => (state.view === "bookmarked" ? activeSuffixes() : BUCKETS);

    function getOrdered() {
        const out = [];
        for (const k of activeBuckets()) {
            const arr = state.buckets[k];
            if (arr.length) out.push(...arr);
        }
        return out;
    }

    function hasMore() {
        if (state.hasPop && activeSuffixes().some(s => !state.suffixState[s].done && state.suffixState[s].nextPage <= MAX_PAGES)) {
            return true;
        }
        return state.view === "popular" && state.hasAlt && state.recoQueue.length > 0;
    }

    function syncButtonStates() {
        const pop = $id(ID_POP);
        const bm = $id(ID_BM);
        if (pop) pop.classList.toggle(CLS_ACTIVE, state.view === "popular");
        if (bm) bm.classList.toggle(CLS_ACTIVE, state.view === "bookmarked");
    }

    function slimItem(i) {
        return {
            id: String(i.id),
            userId: String(i.userId || ""),
            url: i.url || "",
            title: i.title || "",
            alt: i.alt || "",
            userName: i.userName || "",
            profileImageUrl: i.profileImageUrl || "",
            pageCount: Number(i.pageCount) || 1,
            illustType: Number(i.illustType) || 0,
            xRestrict: Number(i.xRestrict) || 0,
            bookmarkData: i.bookmarkData ? { id: i.bookmarkData.id } : null
        };
    }

    function getUrlFilters() {
        const p = new URLSearchParams(location.search);
        return { mode: p.get("mode") || "all", ai: p.get("ai_type") };
    }

    function collect(i, suffix, runId, allowUntagged, filters) {
        if (runId !== state.runId || !state.view || !i?.id) return false;
        const id = String(i.id);
        if (state.seen.has(id)) return false;

        const t = Number(i.illustType);
        if (!state.isManga && t === 1) return false;
        if (state.isManga && t === 0) return false;
        if (filters.mode === "r18" && Number(i.xRestrict) === 0) return false;
        if (filters.mode === "safe" && Number(i.xRestrict) > 0) return false;
        if (filters.ai === "1" && Number(i.aiType) === 2) return false;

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

        state.seen.add(id);
        state.buckets[bucket].push(slimItem(i));
        scheduleRender();
        return true;
    }

    function scheduleRender() {
        if (!state.firstPainted) {
            state.firstPainted = true;
            requestAnimationFrame(() => state.view && renderPage(false));
            return;
        }
        if (state.renderTimer) return;
        state.renderTimer = setTimeout(() => {
            state.renderTimer = null;
            if (state.view) renderPage(false);
        }, 80);
    }

    function alignBmBar() {
        if (isMobile()) return;
        const bar = $id(ID_BM_BAR);
        const grid = $id(ID_GRID);
        if (!bar || !grid || !bar.parentElement) return;
        const rect = (grid.firstElementChild || grid).getBoundingClientRect();
        if (rect.width > 0) {
            const pad = Math.max(0, Math.round(rect.left - bar.parentElement.getBoundingClientRect().left));
            bar.style.paddingLeft = bar.style.paddingRight = `${pad}px`;
        }
    }

    window.addEventListener("resize", () => state.view === "bookmarked" && alignBmBar());

    function renderBmBar() {
        const grid = $id(ID_GRID);
        let bar = $id(ID_BM_BAR);
        if (state.view !== "bookmarked" || !grid) {
            bar?.remove();
            return;
        }
        if (!bar) {
            bar = document.createElement("div");
            bar.id = ID_BM_BAR;
            grid.insertAdjacentElement("beforebegin", bar);
        }
        bar.innerHTML = "";
        for (const [label, val] of BM_THRESHOLDS) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "mashiro-bm-pill" + (state.bmMin === val ? " mashiro-bm-pill-active" : "");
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
                        needed.map(async s => {
                            for (let k = 0; k < 2 && runId === state.runId && state.view === "bookmarked" && !state.suffixState[s].done; k++) {
                                await fetchSuffixPage(query, s, runId, filters);
                            }
                        })
                    );
                    if (runId === state.runId && state.view === "bookmarked") {
                        renderPage(false, false);
                        if (state.seen.size > 0) saveCache();
                    }
                }
            };
            bar.appendChild(btn);
        }
        requestAnimationFrame(alignBmBar);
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
        renderBmBar();

        const ordered = getOrdered();
        const totalPages = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;

        const frag = document.createDocumentFragment();
        const start = (state.page - 1) * PAGE_SIZE;
        for (const item of ordered.slice(start, start + PAGE_SIZE)) {
            const card = buildCard(item);
            if (card) frag.appendChild(card);
        }

        grid.innerHTML = "";
        grid.appendChild(frag);

        let empty = $id(ID_EMPTY);
        if (ordered.length === 0) {
            if (!empty) {
                empty = document.createElement("div");
                empty.id = ID_EMPTY;
                grid.insertAdjacentElement("afterend", empty);
            }
            const loading = forceLoading || state.fetching || activeSuffixes().some(s => state.suffixState[s]?.loading);
            empty.textContent = loading
                ? "Loading artworks..."
                : state.view === "bookmarked" && state.bmMin
                  ? "No artworks found in this tier."
                  : "No artworks found.";
        } else {
            empty?.remove();
        }

        requestAnimationFrame(alignBmBar);
        renderPagination(totalPages);
        syncButtonStates();

        if (scroll) {
            ($id(ID_BM_BAR) || $id(ID_MOBILE_BAR) || $id(ID_POP) || grid).scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    async function goToPage(target) {
        if (!state.view || target < 1) return;
        const runId = state.runId;
        const query = getQuery();
        const pages = Math.max(1, Math.ceil(getOrdered().length / PAGE_SIZE));

        if (target > pages && hasMore()) {
            await fetchBatch(query, runId, 2);
            if (runId !== state.runId || !state.view) return;
        }

        const updated = Math.max(1, Math.ceil(getOrdered().length / PAGE_SIZE));
        state.page = Math.min(target, updated);
        renderPage(true);

        if (state.page >= updated - 1 && hasMore()) {
            fetchBatch(query, runId, 2);
        }
    }

    async function fetchSuffixPage(query, suffix, runId, filters) {
        const info = state.suffixState[suffix];
        if (!info || info.done || info.loading || info.nextPage > MAX_PAGES || runId !== state.runId || !state.view) return;

        info.loading = true;
        const p = info.nextPage;
        try {
            const data = await fetchJson(suffixUrl(query, suffix, p, state.useSpace));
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

    async function fetchRecoWave(query, runId, filters, maxSeeds = 6) {
        const tasks = [];
        while (state.recoQueue.length && tasks.length < maxSeeds) {
            const id = state.recoQueue.shift();
            if (state.recoVisited.has(id)) continue;
            state.recoVisited.add(id);
            tasks.push(
                fetchJson(recoUrl(id))
                    .then(data => {
                        if (runId !== state.runId || !state.view) return;
                        for (const i of data?.body?.illusts || []) {
                            if (i.tags && !i.tags.includes(query)) continue;
                            if (collect(i, null, runId, false, filters) && i.id && !state.recoVisited.has(String(i.id))) {
                                state.recoQueue.push(String(i.id));
                            }
                        }
                    })
                    .catch(() => {})
            );
        }
        await Promise.allSettled(tasks);
    }

    async function fetchBatch(query, runId, pagesPerSuffix = 2) {
        if (state.fetching || runId !== state.runId || !state.view) return;
        state.fetching = true;
        const filters = getUrlFilters();

        try {
            const tasks = [];
            if (state.hasPop) {
                const active = activeSuffixes().filter(s => !state.suffixState[s].done);
                const targets = state.seen.size === 0 ? active : active.slice(0, 4);
                for (const s of targets) {
                    tasks.push(
                        (async () => {
                            for (let k = 0; k < pagesPerSuffix && runId === state.runId && state.view && !state.suffixState[s].done; k++) {
                                await fetchSuffixPage(query, s, runId, filters);
                            }
                        })()
                    );
                }
            }
            if (state.view === "popular" && state.hasAlt && state.recoQueue.length) {
                tasks.push(fetchRecoWave(query, runId, filters, 6));
            }
            await Promise.allSettled(tasks);
        } finally {
            state.fetching = false;
            if (runId === state.runId && state.view) {
                renderPage(false);
                if (state.seen.size > 0) saveCache();
            }
        }
    }

    async function fetchInitialAlt(query, runId) {
        const filters = getUrlFilters();
        try {
            const data = state.prefetchedAlt || (await fetchJson(searchUrl(query)));
            state.prefetchedAlt = null;
            if (runId !== state.runId || !state.view) return;

            for (const i of [...(data?.body?.popular?.permanent || []), ...(data?.body?.popular?.recent || [])]) {
                if (runId !== state.runId || !state.view) return;
                collect(i, null, runId, state.view === "popular", filters);
                if (i.id && !state.recoVisited.has(String(i.id))) state.recoQueue.push(String(i.id));
            }
            if (state.recoQueue.length) await fetchRecoWave(query, runId, filters, 6);
        } catch {}
    }

    function mountGrid() {
        $id(ID_GRID)?.remove();
        $id(ID_NAV)?.remove();
        $id(ID_BM_BAR)?.remove();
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
        $id(ID_BM_BAR)?.remove();
        $id(ID_EMPTY)?.remove();
        document.querySelectorAll(`.${CLS_HIDDEN}`).forEach(el => el.classList.remove(CLS_HIDDEN));
    }

    function resetData() {
        clearTimeout(state.renderTimer);
        state.renderTimer = null;
        state.buckets = emptyBuckets();
        state.seen = new Set();
        state.suffixState = emptySuffixState();
        state.recoQueue = [];
        state.recoVisited = new Set();
        state.page = 1;
        state.fetching = false;
        state.firstPainted = false;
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
                state.seen.add(item.id);
                state.buckets[k].push(item);
                count++;
            }
        }
        return count > 0;
    }

    async function enterView(view, bmMin = 0, cached = null) {
        if (!state.hasPop && !state.hasAlt) return;

        const existing = $id(ID_GRID);
        if (state.view && existing && state.seen.size > 0) {
            state.view = view;
            state.bmMin = view === "bookmarked" ? bmMin : 0;
            state.page = 1;
            existing.classList.remove(CLS_HIDDEN);
            saveView(view, state.bmMin);
            renderPage(false);
            return;
        }

        if (!captureGrid() && !(await waitFor(captureGrid, 8000))) return;

        const runId = ++state.runId;
        resetData();
        state.view = view;
        state.bmMin = view === "bookmarked" ? bmMin : 0;
        state.isManga = location.href.includes("/manga");
        saveView(view, state.bmMin);

        mountGrid();
        hideOriginal();
        renderBmBar();
        syncButtonStates();

        if (cached && hydrateCache(cached)) {
            state.firstPainted = true;
            renderPage(false);
        }

        const query = getQuery();
        if (!query) return;

        const tasks = [];
        if (state.hasPop) tasks.push(fetchBatch(query, runId, 2));
        if (state.hasAlt) tasks.push(fetchInitialAlt(query, runId));
        await Promise.allSettled(tasks);

        if (runId === state.runId && state.view === view) {
            renderPage(false);
            if (state.seen.size > 0) saveCache();
        }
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

    function injectMobileBar(grid) {
        let bar = $id(ID_MOBILE_BAR);
        if (!bar) {
            bar = document.createElement("div");
            bar.id = ID_MOBILE_BAR;
        }
        if (grid.previousElementSibling !== bar) {
            grid.insertAdjacentElement("beforebegin", bar);
        }
        const make = (id, label, view) => {
            let btn = $id(id);
            if (!btn) {
                btn = document.createElement("button");
                btn.type = "button";
                btn.id = id;
            }
            if (btn.parentElement !== bar) bar.appendChild(btn);
            return wireToggleBtn(btn, label, view);
        };
        return {
            injPop: make(ID_POP, "Popular", "popular"),
            injBm: make(ID_BM, "Bookmarked", "bookmarked")
        };
    }

    async function checkAvailability(query) {
        const [direct, spaced, alt] = await Promise.allSettled([
            fetchJson(suffixUrl(query, 100, 1, false)),
            fetchJson(suffixUrl(query, 100, 1, true)),
            fetchJson(searchUrl(query))
        ]);
        const dHas = direct.status === "fulfilled" && (direct.value?.body?.illustManga?.data?.length || 0) > 0;
        const sHas = spaced.status === "fulfilled" && (spaced.value?.body?.illustManga?.data?.length || 0) > 0;
        const altData = alt.status === "fulfilled" ? alt.value : null;
        const aHas = Boolean(altData?.body?.popular?.permanent?.length || altData?.body?.popular?.recent?.length);
        state.prefetchedAlt = altData;
        return { hasPop: dHas || sHas, useSpace: !dHas && sHas, hasAlt: aHas };
    }

    async function init() {
        if (!isTagPage()) {
            state.lastUrl = location.href;
            $id(ID_MOBILE_BAR)?.remove();
            if (state.view || document.querySelector(`.${CLS_HIDDEN}`)) exitView(false);
            return;
        }
        if (state.lastUrl === location.href && $id(ID_POP)) return;
        state.lastUrl = location.href;

        exitView(false);
        $id(ID_MOBILE_BAR)?.remove();
        const query = getQuery();
        if (!query) return;

        const initId = ++state.runId;
        const saved = loadView();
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
            ({ injPop, injBm } = injectMobileBar(grid));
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
        if (location.href !== state.lastUrl || (!isTagPage() && (state.view || document.querySelector(`.${CLS_HIDDEN}`)))) {
            init();
        }
    }, 800);

    init();
})();
