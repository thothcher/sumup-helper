'use strict';

/* =========================================================
   LIVE DEMOS: HTML and CSS need no simulation. Every "გაუშვი" demo
   writes real markup and real CSS into an iframe, and the browser draws it.
   The iframe has its own viewport, so media queries in it answer to its width.
   The running example is "ფოთლების სანერგის ვიტრინა", the shop window of
   the plant nursery: the same shop that JS, React and Next.js build on later.
   ========================================================= */

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/** make('p', { class: 'x', onClick: fn }, 'ტექსტი', child) → element */
function make(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
        if (value == null || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key === 'html') node.innerHTML = value;
        else if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value);
        else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.flat().filter(c => c != null && c !== false));
    return node;
}

/** Empties an output box and returns a fresh demo container inside it. */
function demoBox(container) {
    container.textContent = '';
    const box = make('div', { class: 'demo' });
    container.append(box);
    return box;
}

const demoButton = (label, onClick, primary = false) =>
    make('button', { type: 'button', class: `btn btn--sm${primary ? ' btn--primary' : ''}`, onClick }, label);
const demoNote = (text) => make('p', { class: 'demo-note' }, text);
const demoCode = (code) => make('pre', { class: 'code', html: `<code>${highlight(code)}</code>` });
const pill = (text, kind = '') => make('span', { class: `demo-pill${kind ? ` demo-pill--${kind}` : ''}` }, text);

/** A console that keeps its last lines. */
function demoLog(first = '', max = 12) {
    const box = make('pre', { class: 'demo-console' }, first);
    const lines = first ? [first] : [];
    box.log = (line) => {
        lines.push(line);
        while (lines.length > max) lines.shift();
        box.textContent = lines.join('\n');
        box.scrollTop = box.scrollHeight;
    };
    box.clear = () => {
        lines.length = 0;
        box.textContent = '';
    };
    return box;
}

/**
 * A labelled row of chips, one pressed at a time.
 * demoChips('justify-content', ['start', 'center'], v => …, 'center') → element
 */
function demoChips(label, options, onPick, start = options[0]) {
    const row = make('div', { class: 'lab-chips', role: 'group', 'aria-label': label });
    if (label) row.append(make('span', { class: 'lab-chips__label' }, label));
    const buttons = options.map((opt) => {
        const [value, text] = Array.isArray(opt) ? opt : [opt, opt];
        const b = make('button', { type: 'button', class: 'lab-chip', 'aria-pressed': String(value === start) }, text);
        b.addEventListener('click', () => {
            buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            onPick(value);
        });
        return b;
    });
    row.append(...buttons);
    return row;
}

/** A labelled range input with its value shown: demoSlider('padding', 0, 40, 16, v => …, 'px'). */
function demoSlider(label, min, max, value, onInput, unit = 'px', step = 1) {
    const out = make('b', {}, `${value}${unit}`);
    const input = make('input', { type: 'range', min, max, step, value, 'aria-label': label });
    input.addEventListener('input', () => {
        out.textContent = `${input.value}${unit}`;
        onInput(Number(input.value));
    });
    return make('label', { class: 'lab-slider' }, make('span', {}, label, ' ', out), input);
}

/* ---------- a highlighter that speaks HTML and CSS (and a little JS) ----------
   It replaces the JS-only one from shared/src/helpers.js for this site.
   Token classes are the same, so the theme colours them the same way:
   c comment · s string · t tag · k at-rule / keyword · n number, unit, colour · f property, attribute, function */
const BP_TOKEN = new RegExp(
    String.raw`(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*)` +                          // 1 comment
    String.raw`|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\x60(?:[^\x60\\]|\\.)*\x60)` +             // 2 string
    String.raw`|(<!DOCTYPE|<\/?[A-Za-z][\w-]*|\/?>)` +                                                // 3 tag
    String.raw`|(@[\w-]+|!important|\b(?:const|let|function|return|if|else|new|true|false|null|await|async|document)\b)` + // 4 keyword
    String.raw`|(#[0-9a-fA-F]{3,8}(?![\w-])|(?<![\w#-])-?\d*\.?\d+(?:px|rem|em|%|vw|vh|dvh|svh|lvh|fr|ms|s|deg|ch|cqi|cqw|x|w)?(?![\w-]))` + // 5 number
    String.raw`|((?:--)?[A-Za-z][\w-]*(?=\()|(?<=(?:^|[{;])\s*)(?:--)?[A-Za-z][\w-]*(?=\s*:\s)|(?<=\s)[A-Za-z][\w-]*(?==))`, // 6 fn / property / attribute
    'gm'
);
const BP_CLASS = [null, 'c', 's', 't', 'k', 'n', 'f'];

function highlight(code) {
    let html = '';
    let last = 0;
    for (const m of code.matchAll(BP_TOKEN)) {
        html += escapeHtml(code.slice(last, m.index));
        const group = m.findIndex((g, i) => i > 0 && g !== undefined);
        html += `<span class="${BP_CLASS[group]}">${escapeHtml(m[0])}</span>`;
        last = m.index + m[0].length;
    }
    return html + escapeHtml(code.slice(last));
}

/* ---------- the live preview: an iframe the browser really draws into ---------- */

const FRAME_BASE = `<!DOCTYPE html><html lang="ka"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;600;700;800&display=swap">
<style id="base">
*, *::before, *::after { box-sizing: border-box; }
html { color-scheme: light; }
body { margin: 0; padding: 14px; font: 15px/1.5 "Noto Sans Georgian", system-ui, sans-serif; color: #1e293b; background: #fff; }
img { max-width: 100%; }
</style><style id="live"></style></head><body></body></html>`;

/**
 * live(parent, { height, fit }) → { frame, doc, set(html), css(text), width(px), fit() }
 * fit: the frame grows with its content (default). With a fixed height it scrolls instead.
 */
function livePreview(parent, { height = 0, label = 'ცოცხალი შედეგი', base = '' } = {}) {
    const frame = make('iframe', { class: 'lp__frame', title: label, srcdoc: base ? FRAME_BASE.replace('</style><style id="live">', `${base}</style><style id="live">`) : FRAME_BASE });
    const wrap = make('div', { class: 'lp' }, frame);
    parent.append(wrap);
    if (height) frame.style.height = `${height}px`;
    const ready = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));

    const api = {
        frame,
        wrap,
        ready,
        get doc() { return frame.contentDocument; },
        get win() { return frame.contentWindow; },
        fit() {
            if (height || !frame.contentDocument) return;
            frame.style.height = `${Math.max(60, frame.contentDocument.body.scrollHeight)}px`;
        },
        async set(html) {
            await ready;
            frame.contentDocument.body.innerHTML = html;
            api.fit();
        },
        async css(text) {
            await ready;
            frame.contentDocument.getElementById('live').textContent = text;
            api.fit();
        },
        width(px) { frame.style.width = px ? `${px}px` : ''; api.fit(); },
    };
    ready.then(() => {
        const RO = frame.contentWindow.ResizeObserver;
        if (RO) new RO(() => api.fit()).observe(frame.contentDocument.body);
    });
    return api;
}

/** A small leaf picture as a data URL, so the demos have a real <img> to show. */
const LEAF_IMG = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110"><rect width="160" height="110" fill="#e0f2fe"/><path d="M80 98c-2-30 6-58 34-74-4 32-14 56-34 74Z" fill="#16a34a"/><path d="M80 98C70 70 52 52 30 46c4 28 24 46 50 52Z" fill="#22c55e"/><path d="M80 98V60" stroke="#14532d" stroke-width="3"/><rect x="58" y="92" width="44" height="18" rx="4" fill="#c2410c"/></svg>`);

const SHOP = [
    { name: 'მონსტერა', price: 45 },
    { name: 'ფიკუსი', price: 30 },
    { name: 'ალოე', price: 12 },
    { name: 'ლავანდა', price: 15 },
    { name: 'კაქტუსი', price: 8 },
    { name: 'ორქიდეა', price: 60 },
];

const cardHtml = (p) => `<article class="card"><img src="${LEAF_IMG}" alt="${p.name} ქოთანში" width="160" height="110"><h3>${p.name}</h3><p class="price">${p.price} ₾</p><button type="button">კალათაში</button></article>`;

const CARD_CSS = `
.card { display: grid; gap: 6px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; }
.card img { width: 100%; height: auto; border-radius: 10px; display: block; }
.card h3 { margin: 0; font-size: 16px; }
.card .price { margin: 0; color: #0369a1; font-weight: 700; }
.card button { justify-self: start; padding: 6px 14px; border: 0; border-radius: 999px; background: #0ea5e9; color: #fff; font: inherit; font-weight: 600; }`;

/* =========================================================
   1. Structure: what a screen reader hears
   ========================================================= */

const STRUCTURE_PAGES = {
    divs: `<div class="big">ფოთლების სანერგე</div>
<div class="sub">ახალი მცენარეები</div>
<img src="${LEAF_IMG}" width="160" height="110">
<div class="btn" onclick="this.textContent = 'დაემატა ✓'">კალათაში</div>
<span class="link" onclick="this.textContent = 'გაიხსნა'">დეტალურად</span>`,
    semantic: `<h1>ფოთლების სანერგე</h1>
<h2>ახალი მცენარეები</h2>
<img src="${LEAF_IMG}" alt="მონსტერა თიხის ქოთანში" width="160" height="110">
<button type="button">კალათაში</button>
<a href="#monstera">დეტალურად</a>`,
};

const STRUCTURE_CSS = `
.big, h1 { font-size: 26px; font-weight: 800; margin: 0 0 4px; }
.sub, h2 { font-size: 18px; font-weight: 700; margin: 0 0 8px; color: #334155; }
img { display: block; margin-bottom: 10px; border-radius: 10px; }
.btn, button { display: inline-block; padding: 8px 16px; border: 0; border-radius: 999px; background: #0ea5e9; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
.link, a { margin-left: 12px; color: #0369a1; text-decoration: underline; cursor: pointer; }
:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }`;

/** What a screen reader would announce for each element, in reading order. */
function readAloud(doc) {
    const lines = [];
    for (const node of doc.body.querySelectorAll('*')) {
        const text = node.textContent.trim();
        const tag = node.tagName.toLowerCase();
        if (/^h[1-6]$/.test(tag)) lines.push(`სათაური, დონე ${tag[1]}: ${text}`);
        else if (tag === 'img') lines.push(node.hasAttribute('alt') ? `სურათი: ${node.alt}` : 'სურათი: data:image/svg+xml,%3Csvg… (alt არ აქვს!)');
        else if (tag === 'button') lines.push(`ღილაკი: ${text}`);
        else if (tag === 'a' && node.hasAttribute('href')) lines.push(`ბმული: ${text}`);
        else if (node.children.length === 0 && text) lines.push(`ტექსტი: ${text}${node.hasAttribute('onclick') ? '   ← დაჭერადია, მაგრამ ამას ვერ იგებს' : ''}`);
    }
    return lines;
}

function demoStructure(container) {
    const box = demoBox(container);
    const preview = livePreview(box, { label: 'გვერდი' });
    const stats = make('div', { class: 'demo-btns' });
    const log = demoLog('', 8);
    let mode = 'divs';

    async function show(next) {
        mode = next;
        await preview.css(STRUCTURE_CSS);
        await preview.set(STRUCTURE_PAGES[mode]);
        const doc = preview.doc;
        const headings = doc.querySelectorAll('h1, h2, h3, h4, h5, h6').length;
        const focusable = doc.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').length;
        const img = doc.querySelector('img');
        stats.replaceChildren(
            pill(`სათაურები: ${headings}`, headings ? '' : 'bad'),
            pill(`Tab-ით მისაწვდომი: ${focusable} / 2`, focusable === 2 ? '' : 'bad'),
            pill(`alt: ${img.hasAttribute('alt') ? 'აქვს' : 'არ აქვს'}`, img.hasAttribute('alt') ? '' : 'bad'));
        log.clear();
        log.log('screen reader: დააჭირე „ხმამაღლა წაკითხვას“');
    }

    async function read() {
        log.clear();
        for (const line of readAloud(preview.doc)) {
            log.log(`🔊 ${line}`);
            await sleep(450);
        }
        const focusable = preview.doc.querySelectorAll('a[href], button').length;
        log.log(focusable ? `Tab: ${focusable} ელემენტი, Enter და Space მუშაობს` : 'Tab: გვერდზე დაჭერადი არაფერია. მაუსის გარეშე ყიდვა შეუძლებელია.');
    }

    box.prepend(
        demoChips('მარკაპი', [['divs', '<div> ყველგან'], ['semantic', 'სწორი ელემენტები']], show),
        demoNote('ორივე ვერსია თვალით ერთნაირია. სცადე Tab-ით გავლა: მეორეში ღილაკი და ბმული ფოკუსდება.'));
    box.append(stats, make('div', { class: 'demo-btns' }, demoButton('ხმამაღლა წაკითხვა', read, true)), log);
    show(mode);
}

/* =========================================================
   2. Semantic HTML: landmarks
   ========================================================= */

const LANDMARK_PAGES = {
    divs: `<div class="header"><div class="logo">🌿 სანერგე</div><div class="nav"><span>მცენარეები</span><span>კონტაქტი</span></div></div>
<div class="main"><div class="article"><div class="h">მონსტერა</div><div>ტროპიკული მცენარე დიდი ფოთლებით.</div></div>
<div class="aside">ფასდაკლება: -20%</div></div>
<div class="footer">© 2026 სანერგე</div>`,
    semantic: `<header class="header"><div class="logo">🌿 სანერგე</div><nav class="nav" aria-label="მთავარი"><a href="#">მცენარეები</a><a href="#">კონტაქტი</a></nav></header>
<main class="main"><article class="article"><h2 class="h">მონსტერა</h2><p>ტროპიკული მცენარე დიდი ფოთლებით.</p></article>
<aside class="aside">ფასდაკლება: -20%</aside></main>
<footer class="footer">© 2026 სანერგე</footer>`,
};

const LANDMARK_CSS = `
.header { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #0c4a6e; color: #fff; border-radius: 10px; }
.nav { display: flex; gap: 12px; } .nav a, .nav span { color: #bae6fd; }
.main { display: grid; grid-template-columns: 1fr 150px; gap: 10px; margin: 10px 0; }
.article, .aside { padding: 10px; border-radius: 10px; background: #f1f5f9; }
.article p { margin: 0; }
.aside { background: #fef3c7; }
.h { font-size: 17px; font-weight: 700; margin: 0; }
.footer { padding: 6px 12px; color: #64748b; font-size: 13px; }`;

const LANDMARK_MAP = [
    ['header', 'banner', '#0ea5e9'],
    ['nav', 'navigation', '#a855f7'],
    ['main', 'main', '#22c55e'],
    ['article', 'article', '#f59e0b'],
    ['aside', 'complementary', '#ec4899'],
    ['footer', 'contentinfo', '#64748b'],
];

const LANDMARK_SHOW = LANDMARK_MAP.map(([tag, role, color]) => `
${tag} { outline: 2px dashed ${color}; outline-offset: 2px; position: relative; }
${tag}::before { content: "<${tag}> ${role}"; position: absolute; right: 4px; top: -9px; z-index: 1; padding: 0 6px; border-radius: 4px; background: ${color}; color: #fff; font: 600 10px/16px monospace; }`).join('');

function demoSemantic(container) {
    const box = demoBox(container);
    const preview = livePreview(box, { label: 'გვერდი ლანდმარკებით' });
    const menu = demoLog('', 9);
    let mode = 'divs';
    let outline = true;

    async function draw() {
        await preview.css(LANDMARK_CSS + (outline ? LANDMARK_SHOW : ''));
        await preview.set(LANDMARK_PAGES[mode]);
        const found = LANDMARK_MAP.filter(([tag]) => preview.doc.querySelector(tag));
        menu.clear();
        menu.log('screen reader → რეგიონების მენიუ (NVDA: D, VoiceOver: Rotor)');
        if (!found.length) {
            menu.log('  რეგიონი ვერ მოიძებნა.');
            menu.log('  მომხმარებელი ყველაფერს თავიდან ბოლომდე ისმენს.');
            menu.log('Google: სად არის მთავარი ტექსტი? უნდა გამოიცნოს.');
            return;
        }
        found.forEach(([tag, role]) => {
            const label = preview.doc.querySelector(tag).getAttribute('aria-label');
            menu.log(`  ${role.padEnd(14)} <${tag}>${label ? ` „${label}“` : ''}`);
        });
        menu.log('ერთი ღილაკით „main“-ზე: მენიუ გამოტოვებულია.');
    }

    box.prepend(
        demoChips('მარკაპი', [['divs', '<div> სუპი'], ['semantic', 'სემანტიკური']], (v) => { mode = v; draw(); }),
        demoChips('ჩარჩოები', [['on', 'ჩანს'], ['off', 'დამალე']], (v) => { outline = v === 'on'; draw(); }));
    box.append(menu);
    draw();
}

/* =========================================================
   3. Cascade: a specificity duel, and the browser as the judge
   ========================================================= */

/** [ids, classes, types] of one selector. Handles :is / :not / :has (largest argument) and :where (zero). */
function specificity(sel) {
    const s = [0, 0, 0];
    const ident = (i) => { while (i < sel.length && /[\w-]/.test(sel[i])) i++; return i; };
    const closing = (i) => {
        let depth = 0;
        for (let k = i; k < sel.length; k++) {
            if (sel[k] === '(') depth++;
            else if (sel[k] === ')' && --depth === 0) return k;
        }
        return sel.length;
    };
    const splitTop = (str) => {
        const parts = [];
        let depth = 0;
        let start = 0;
        [...str].forEach((ch, k) => {
            if (ch === '(') depth++;
            else if (ch === ')') depth--;
            else if (ch === ',' && depth === 0) { parts.push(str.slice(start, k)); start = k + 1; }
        });
        parts.push(str.slice(start));
        return parts;
    };
    let i = 0;
    while (i < sel.length) {
        const ch = sel[i];
        if (ch === '#') { s[0]++; i = ident(i + 1); }
        else if (ch === '.') { s[1]++; i = ident(i + 1); }
        else if (ch === '[') { s[1]++; i = (sel.indexOf(']', i) + 1) || sel.length; }
        else if (ch === ':' && sel[i + 1] === ':') { s[2]++; i = ident(i + 2); }
        else if (ch === ':') {
            const end = ident(i + 1);
            const name = sel.slice(i + 1, end).toLowerCase();
            if (sel[end] === '(') {
                const close = closing(end);
                const inner = sel.slice(end + 1, close);
                if (['is', 'not', 'has'].includes(name)) {
                    const best = splitTop(inner).map(specificity).sort(compareSpec).pop();
                    best.forEach((v, k) => { s[k] += v; });
                } else if (name !== 'where') s[1]++;
                i = close + 1;
            } else {
                if (['before', 'after', 'first-line', 'first-letter'].includes(name)) s[2]++;
                else s[1]++;
                i = end;
            }
        } else if (/[a-zA-Z]/.test(ch)) { s[2]++; i = ident(i); }
        else i++;
    }
    return s;
}

const compareSpec = (a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]);

const DUEL_HTML = '<nav id="menu"><ul class="list"><li><a class="link active" href="#">მცენარეები</a></li></ul></nav>';
const DUEL_PRESETS = [
    ['#menu a', '.link.active'],
    ['.list .link', 'a.link.active'],
    [':where(#menu) a', 'a'],
    [':is(#menu, .x) a', '.link.active'],
    ['li > a', 'a:hover, a'],
];
const DUEL_COLORS = { A: 'rgb(225, 29, 72)', B: 'rgb(22, 163, 74)' };

function demoCascade(container) {
    const box = demoBox(container);
    const field = (name, value) => make('input', { type: 'text', value, spellcheck: 'false', 'aria-label': `წესი ${name}: სელექტორი` });
    const a = field('A', DUEL_PRESETS[0][0]);
    const b = field('B', DUEL_PRESETS[0][1]);
    let bLast = true;
    const verdict = make('div', { class: 'lab-duel' });
    const preview = livePreview(box, { label: 'ბმული მენიუში' });

    async function judge() {
        const rules = { A: a.value.trim() || '*', B: b.value.trim() || '*' };
        const order = bLast ? ['A', 'B'] : ['B', 'A'];
        await preview.css(`a { font-size: 22px; font-weight: 700; }\n${order.map(k => `${rules[k]} { color: ${k === 'A' ? '#e11d48' : '#16a34a'}; }`).join('\n')}`);
        await preview.set(DUEL_HTML);
        const link = preview.doc.querySelector('a');
        const info = {};
        for (const k of ['A', 'B']) {
            let matches = false;
            try { matches = link.matches(rules[k]); } catch { matches = null; }
            info[k] = { matches, spec: specificity(rules[k].split(',').find(part => { try { return link.matches(part); } catch { return false; } }) || rules[k]) };
        }
        let winner;
        let why;
        if (info.A.matches === null || info.B.matches === null) { winner = null; why = 'სელექტორი არასწორია: ბრაუზერი ასეთ წესს მთლიანად აგდებს.'; }
        else if (!info.A.matches && !info.B.matches) { winner = null; why = 'არცერთი წესი ბმულს არ ეხება.'; }
        else if (info.A.matches !== info.B.matches) { winner = info.A.matches ? 'A' : 'B'; why = `მხოლოდ ${winner} ეხება ბმულს.`; }
        else {
            const cmp = compareSpec(info.A.spec, info.B.spec);
            if (cmp) { winner = cmp > 0 ? 'A' : 'B'; why = `${winner}-ს სპეციფიკურობა მეტია. სვეტები მარცხნიდან შედარდება: ID > კლასი > ტეგი.`; }
            else { winner = order[1]; why = `სპეციფიკურობა თანაბარია, ამიტომ იგებს ის, ვინც ბოლოს წერია: ${winner}.`; }
        }
        const actual = preview.win.getComputedStyle(link).color;
        const browserSays = actual === DUEL_COLORS.A ? 'A' : actual === DUEL_COLORS.B ? 'B' : null;
        const specChip = (k) => info[k].matches === null ? pill('შეცდომა', 'bad')
            : info[k].matches ? pill(`(${info[k].spec.join(', ')})`) : pill('არ ეხება', 'warn');
        verdict.innerHTML = '';
        verdict.append(
            make('p', {}, make('b', { class: 'lab-a' }, 'A'), ' ', specChip('A'), '  ', make('b', { class: 'lab-b' }, 'B'), ' ', specChip('B')),
            make('p', {}, why),
            make('p', { class: 'demo-note' }, `ბრაუზერის getComputedStyle: ${actual} → ${browserSays ? `${browserSays} იგებს ${browserSays === winner ? '✓ ჩვენი გამოთვლა ემთხვევა' : '(ჩვენი გამოთვლა სხვაა!)'}` : 'ფერი მემკვიდრეობითია'}`));
    }

    const orderChips = demoChips('რიგი CSS-ში', [['ab', 'ჯერ A, მერე B'], ['ba', 'ჯერ B, მერე A']], (v) => { bLast = v === 'ab'; judge(); });
    const presetChips = demoChips('მაგალითები', DUEL_PRESETS.map((p, i) => [i, `${p[0]}  vs  ${p[1]}`]), (i) => {
        [a.value, b.value] = DUEL_PRESETS[i];
        judge();
    }, 0);
    a.addEventListener('input', judge);
    b.addEventListener('input', judge);

    box.prepend(
        demoCode(DUEL_HTML.replace('<ul', '\n  <ul').replace('<li>', '\n    <li>').replace('</ul>', '\n  </ul>').replace('</nav>', '\n</nav>')),
        presetChips,
        make('div', { class: 'demo-form' },
            make('label', {}, make('span', { class: 'lab-a' }, 'A: color: წითელი'), a),
            make('label', {}, make('span', { class: 'lab-b' }, 'B: color: მწვანე'), b)),
        orderChips);
    box.append(verdict);
    judge();
}

/* =========================================================
   4. Box model and units
   ========================================================= */

function demoBoxModel(container) {
    const box = demoBox(container);
    const v = { width: 200, padding: 20, border: 6, margin: 16, sizing: 'content-box' };
    const preview = livePreview(box, { label: 'ბარათი', height: 210 });
    const diagram = make('div', { class: 'lab-boxes' });
    const total = make('p', { class: 'lab-total' });

    async function draw() {
        await preview.css(`body { background: repeating-linear-gradient(90deg, #f1f5f9 0 10px, #fff 10px 20px); }
.card { box-sizing: ${v.sizing}; width: ${v.width}px; padding: ${v.padding}px; border: ${v.border}px solid #0ea5e9; margin: ${v.margin}px; background: #e0f2fe; background-clip: content-box; box-shadow: inset 0 0 0 ${v.padding + v.border}px #bbf7d0; }`);
        if (!preview.doc.querySelector('.card')) await preview.set('<div class="card">მონსტერა</div>');
        const real = preview.doc.querySelector('.card').getBoundingClientRect().width;
        const content = v.sizing === 'border-box' ? Math.max(0, v.width - 2 * (v.padding + v.border)) : v.width;
        diagram.innerHTML = `
            <div class="lab-box lab-box--m"><span>margin ${v.margin}</span>
              <div class="lab-box lab-box--b"><span>border ${v.border}</span>
                <div class="lab-box lab-box--p"><span>padding ${v.padding}</span>
                  <div class="lab-box lab-box--c">${content} × auto</div>
                </div>
              </div>
            </div>`;
        total.innerHTML = v.sizing === 'content-box'
            ? `ეკრანზე: <b>${v.width} + 2×${v.padding} + 2×${v.border} = ${real}px</b>. width მხოლოდ შიგთავსს ეხება.`
            : `ეკრანზე: <b>${real}px</b>, ზუსტად width. padding და border შიგნით ეტევა, შიგთავსს ${content}px რჩება.`;
    }

    box.append(
        demoChips('box-sizing', ['content-box', 'border-box'], (s) => { v.sizing = s; draw(); }),
        make('div', { class: 'lab-sliders' },
            demoSlider('width', 120, 280, v.width, (n) => { v.width = n; draw(); }),
            demoSlider('padding', 0, 40, v.padding, (n) => { v.padding = n; draw(); }),
            demoSlider('border', 0, 16, v.border, (n) => { v.border = n; draw(); }),
            demoSlider('margin', 0, 40, v.margin, (n) => { v.margin = n; draw(); })),
        total, diagram);
    box.append(preview.wrap);

    /* units: the user raises the browser's default font size */
    const units = livePreview(box, { label: 'ერთეულები' });
    const unitCss = (root) => `html { font-size: ${root}px; }
.row { display: flex; align-items: center; gap: 10px; margin: 6px 0; font: 13px monospace; }
.bar { height: 22px; border-radius: 6px; background: #0ea5e9; }
.parent { font-size: 1.25rem; }`;
    const unitHtml = `
<div class="row"><div class="bar" style="width: 160px"></div>160px</div>
<div class="row"><div class="bar" style="width: 10rem; background: #22c55e"></div>10rem</div>
<div class="parent"><div class="row"><div class="bar" style="width: 10em; background: #f59e0b"></div>10em (მშობელი 1.25rem)</div></div>
<div class="row"><div class="bar" style="width: 50%; background: #a855f7"></div>50%</div>`;
    units.css(unitCss(16)).then(() => units.set(unitHtml));
    box.append(
        demoChips('ბრაუზერის შრიფტი', [[16, '16px (ნაგულისხმევი)'], [20, '20px (ცუდი მხედველობა)'], [24, '24px']], (n) => units.css(unitCss(n)), 16),
        demoNote('px არ იზრდება, როცა მომხმარებელი შრიფტს ზრდის. rem იზრდება: ამიტომ ტექსტი და დაშორებები rem-ში იწერება.'),
        units.wrap);
    draw();
}

/* =========================================================
   5. Flexbox and position
   ========================================================= */

function demoFlex(container) {
    const box = demoBox(container);
    const v = { direction: 'row', justify: 'flex-start', align: 'stretch', wrap: 'nowrap', grow: 'off' };
    const preview = livePreview(box, { label: 'flex კონტეინერი' });
    const code = make('div', {});

    const html = SHOP.slice(0, 5).map((p, i) => `<div class="item${i === 2 ? ' third' : ''}">${p.name}${i === 1 ? '<br><small>ორი ხაზი</small>' : ''}</div>`).join('');

    async function draw() {
        const rule = `.row {
  display: flex;
  flex-direction: ${v.direction};
  justify-content: ${v.justify};
  align-items: ${v.align};
  flex-wrap: ${v.wrap};
  gap: 8px;
}${v.grow === 'on' ? '\n.third { flex-grow: 1; }' : ''}`;
        code.replaceChildren(demoCode(rule));
        await preview.css(`${rule}
.row { min-height: 150px; padding: 8px; border: 2px dashed #94a3b8; border-radius: 10px; }
.item { padding: 8px 12px; border-radius: 8px; background: #0ea5e9; color: #fff; font-weight: 600; }
.item small { font-weight: 400; opacity: .85; }
.third { background: #f59e0b; }`);
        if (!preview.doc.querySelector('.row')) await preview.set(`<div class="row">${html}</div>`);
        preview.fit();
    }

    box.prepend(
        demoChips('flex-direction', ['row', 'column', 'row-reverse'], (x) => { v.direction = x; draw(); }),
        demoChips('justify-content', ['flex-start', 'center', 'space-between', 'space-evenly'], (x) => { v.justify = x; draw(); }),
        demoChips('align-items', ['stretch', 'flex-start', 'center', 'flex-end'], (x) => { v.align = x; draw(); }),
        demoChips('flex-wrap', ['nowrap', 'wrap'], (x) => { v.wrap = x; draw(); }),
        demoChips('.third', [['off', 'flex-grow: 0'], ['on', 'flex-grow: 1']], (x) => { v.grow = x; draw(); }));
    box.append(code);

    /* position: where does the "-20%" badge go? */
    const POS = {
        static: ['position: static;', 'ჩვეულებრივ ნაკადში: top/right აქ არაფერს ცვლის.'],
        relative: ['position: relative;\ntop: 10px; left: 10px;', 'თავისი ადგილიდან იწევს, მაგრამ ადგილი ცარიელი რჩება.'],
        absolute: ['position: absolute;\ntop: 8px; right: 8px;', 'ბარათს position: relative აქვს, ამიტომ კუთხეს ბარათის მიხედვით ითვლის.'],
        lost: ['position: absolute;\ntop: 8px; right: 8px;\n/* .card-ს position არ აქვს */', 'ხშირი ბაგი: ახლოს position-იანი წინაპარი არ არის, ამიტომ ბეიჯი მთელი გვერდის კუთხეში გაფრინდა.'],
    };
    const pos = livePreview(box, { label: 'position' });
    const posNote = demoNote('');
    const posCode = make('div', {});
    async function place(kind) {
        const [rule, text] = POS[kind];
        posCode.replaceChildren(demoCode(`.badge {\n  ${rule.replace(/\n/g, '\n  ')}\n}`));
        posNote.textContent = text;
        await pos.css(`${CARD_CSS}
body { min-height: 230px; }
.card { width: 190px; ${kind === 'lost' ? '' : 'position: relative;'} }
.badge { ${rule} padding: 2px 8px; border-radius: 6px; background: #e11d48; color: #fff; font-weight: 700; font-size: 13px; }`);
        if (!pos.doc.querySelector('.badge')) await pos.set(cardHtml(SHOP[0]).replace('<img', '<span class="badge">-20%</span><img'));
    }
    box.append(demoChips('.badge', [['static', 'static'], ['relative', 'relative'], ['absolute', 'absolute'], ['lost', 'absolute, მშობლის გარეშე']], place), posCode, posNote, pos.wrap);

    draw();
    place('static');
}

/* =========================================================
   6. Grid and tables
   ========================================================= */

const GRID_TEMPLATES = {
    three: ['grid-template-columns: repeat(3, 1fr);', 'სამი თანაბარი სვეტი. ვიწრო ეკრანზე ბარათები იჭყლიტება.'],
    sidebar: ['grid-template-columns: 160px 1fr;', 'ფიქსირებული მარცხენა სვეტი და დანარჩენი ადგილი მარჯვნივ.'],
    autofit: ['grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));', 'რამდენი ეტევა, იმდენი სვეტი, media query-ის გარეშე. შეცვალე სიგანე!'],
    areas: [`grid-template-columns: 140px 1fr;
  grid-template-areas:
    "head head"
    "side main"
    "foot foot";`, 'სახელიანი არეები: განლაგება თვითონ ნახაზს ჰგავს.'],
};

function demoGrid(container) {
    const box = demoBox(container);
    let kind = 'autofit';
    let width = 560;
    const preview = livePreview(box, { label: 'grid' });
    const code = make('div', {});
    const note = demoNote('');

    async function draw() {
        const [rule, text] = GRID_TEMPLATES[kind];
        const areas = kind === 'areas';
        const css = `.grid {\n  display: grid;\n  ${rule}\n  gap: 10px;\n}${areas ? '\nheader { grid-area: head; }\naside { grid-area: side; }\nmain { grid-area: main; }\nfooter { grid-area: foot; }' : ''}`;
        code.replaceChildren(demoCode(css));
        note.textContent = text;
        preview.width(width);
        await preview.css(`${css}
.grid > * { padding: 10px; border-radius: 10px; background: #e0f2fe; color: #0c4a6e; font-weight: 600; min-height: 50px; }
.grid > :nth-child(even) { background: #fef3c7; color: #78350f; }`);
        await preview.set(areas
            ? '<div class="grid"><header>header</header><aside>aside</aside><main>main: მცენარეები</main><footer>footer</footer></div>'
            : `<div class="grid">${SHOP.map(p => `<div>${p.name}<br><small>${p.price} ₾</small></div>`).join('')}</div>`);
        const cols = preview.win.getComputedStyle(preview.doc.querySelector('.grid')).gridTemplateColumns.split(' ').length;
        note.textContent = `${text}  ·  ახლა: ${cols} სვეტი, ${width}px.`;
    }

    box.prepend(
        demoChips('grid-template', [['three', 'repeat(3, 1fr)'], ['sidebar', '160px 1fr'], ['autofit', 'auto-fit + minmax'], ['areas', 'template-areas']], (k) => { kind = k; draw(); }, kind),
        demoSlider('კონტეინერის სიგანე', 260, 680, width, (n) => { width = n; draw(); }));
    box.append(note, code);
    draw();
}

/* =========================================================
   7. Responsive: a real viewport you can resize
   ========================================================= */

const RESPONSIVE_CSS = `
/* mobile-first: ჯერ ვიწრო ეკრანი */
body { padding: 16px; }
h1 { margin: 0 0 10px; font-size: clamp(1.4rem, 3vw + 1rem, 2.6rem); line-height: 1.15; }
nav { display: flex; gap: 10px; margin-bottom: 12px; }
nav a { color: #0369a1; }
nav .full { display: none; }
.cards { display: grid; grid-template-columns: 1fr; gap: 12px; }
${CARD_CSS}

@media (min-width: 600px) {
  nav .full { display: inline; }
  .cards { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}`;

const SRCSET = [[480, 'plant-480.webp'], [960, 'plant-960.webp'], [1440, 'plant-1440.webp']];

function demoResponsive(container) {
    const box = demoBox(container);
    let width = 375;
    let dpr = 2;
    const stage = make('div', { class: 'lab-device' });
    const preview = livePreview(stage, { label: 'ტელეფონიდან დესკტოპამდე', height: 640 });
    const readout = make('div', { class: 'demo-btns' });
    const img = make('p', { class: 'demo-note' });

    async function draw() {
        await preview.ready;
        const avail = stage.clientWidth || 640;
        const scale = Math.min(1, avail / width);
        preview.frame.style.width = `${width}px`;
        preview.frame.style.transform = `scale(${scale})`;
        stage.style.height = `${Math.round(640 * scale)}px`;
        const win = preview.win;
        if (!preview.doc.querySelector('h1')) return;
        const queries = ['(min-width: 600px)', '(min-width: 900px)'].filter(q => win.matchMedia(q).matches);
        const h1 = win.getComputedStyle(preview.doc.querySelector('h1')).fontSize;
        const cols = win.getComputedStyle(preview.doc.querySelector('.cards')).gridTemplateColumns.split(' ').length;
        readout.replaceChildren(
            pill(`viewport: ${width}px`),
            pill(queries.length ? `აქტიური: ${queries.join(', ')}` : 'media query არცერთი: mobile'),
            pill(`h1: ${h1} (clamp)`),
            pill(`${cols} სვეტი`));
        const slot = width >= 900 ? width / 3 : width >= 600 ? width / 2 : width;
        const need = slot * dpr;
        const pick = SRCSET.find(([w]) => w >= need) || SRCSET[SRCSET.length - 1];
        img.innerHTML = `srcset + sizes: სურათის ადგილი ≈ ${Math.round(slot)}px × ${dpr}x ეკრანი = ${Math.round(need)}px → ბრაუზერი აირჩევს <b>${pick[1]}</b>`;
    }

    box.append(
        demoSlider('ეკრანის სიგანე', 320, 1280, width, (n) => { width = n; draw(); }),
        demoChips('pixel ratio', [[1, '1x'], [2, '2x (ტელეფონი)'], [3, '3x']], (n) => { dpr = n; draw(); }, 2),
        readout, img, stage);
    preview.css(RESPONSIVE_CSS)
        .then(() => preview.set(`<h1>ფოთლების სანერგე</h1><nav><a href="#">მცენარეები</a><a class="full" href="#">ქოთნები</a><a class="full" href="#">კონტაქტი</a><a href="#">☰</a></nav><div class="cards">${SHOP.slice(0, 3).map(cardHtml).join('')}</div>`))
        .then(draw);
    new ResizeObserver(() => draw()).observe(stage);
}

/* =========================================================
   8. Motion: easing race and the rendering pipeline
   ========================================================= */

const EASINGS = ['linear', 'ease', 'ease-in', 'ease-out', 'cubic-bezier(.34, 1.56, .64, 1)', 'steps(5)'];

function demoMotion(container) {
    const box = demoBox(container);
    let duration = 1;
    let on = false;
    const race = livePreview(box, { label: 'easing-ების რბოლა' });

    const css = () => `.lane { position: relative; height: 30px; margin: 4px 0; border-bottom: 1px dashed #cbd5e1; }
.lane span { position: absolute; left: 0; top: 4px; font: 11px monospace; color: #64748b; padding-left: 30px; }
.ball { position: absolute; left: 0; top: 3px; width: 22px; height: 22px; border-radius: 50%; background: #0ea5e9;
  transition: transform ${duration}s var(--ease); }
.go .ball { transform: translateX(calc(var(--w) - 26px)); }
.lane:nth-child(5) .ball { background: #f59e0b; } .lane:nth-child(6) .ball { background: #a855f7; border-radius: 4px; }`;
    const html = `<div class="track">${EASINGS.map(e => `<div class="lane" style="--ease: ${e}"><div class="ball"></div><span>${e}</span></div>`).join('')}</div>`;

    async function setup() {
        await race.css(css());
        if (!race.doc.querySelector('.track')) await race.set(html);
        race.doc.querySelector('.track').style.setProperty('--w', `${race.doc.body.clientWidth - 28}px`);
    }
    async function go() {
        await setup();
        on = !on;
        race.doc.querySelector('.track').classList.toggle('go', on);
    }

    box.prepend(
        demoChips('transition-duration', [[0.4, '0.4s'], [1, '1s'], [2, '2s']], (n) => { duration = n; setup(); }, 1),
        make('div', { class: 'demo-btns' }, demoButton('გაშვება / უკან', go, true)));
    setup();

    /* the pipeline: what the browser redoes every frame */
    const STEPS = ['Style', 'Layout', 'Paint', 'Composite'];
    const lit = { left: [0, 1, 2, 3], width: [0, 1, 2, 3], color: [0, 2, 3], transform: [0, 3], opacity: [0, 3] };
    const pipe = make('div', { class: 'lab-pipe' });
    const pipeNote = demoNote('');
    function showPipe(prop) {
        pipe.replaceChildren(...STEPS.map((s, i) => make('span', { class: lit[prop].includes(i) ? 'is-on' : '' }, s)));
        pipeNote.textContent = lit[prop].includes(1)
            ? `${prop}-ის ანიმაცია ყოველ კადრზე layout-ს თავიდან ითვლის: მეზობლებიც გადაითვლება და სუსტ ტელეფონზე კადრები იკარგება (jank).`
            : prop === 'color'
                ? 'color layout-ს არ ცვლის, მაგრამ ყოველ კადრზე თავიდან იხატება (paint).'
                : `${prop} მხოლოდ composite-ია: GPU ფენას აძრავებს, layout და paint არ მეორდება. 60fps.`;
    }
    box.append(
        make('p', { class: 'explain__label' }, 'რა ჯდება ერთი კადრი?'),
        demoChips('ვაანიმაციებთ', ['left', 'width', 'color', 'transform', 'opacity'], showPipe, 'left'),
        pipe, pipeNote,
        make('p', { class: 'demo-note' }, `შენი სისტემა: prefers-reduced-motion = ${prefersReducedMotion.matches ? 'reduce (მოძრაობა შეამცირე)' : 'no-preference'}. ასეთ მომხმარებელს დიდი მოძრაობა თავბრუს ახვევს.`));
    showPipe('left');
}

/* =========================================================
   9. Forms and accessibility: states, errors, what is announced
   ========================================================= */

const FORM_HTML = `<form novalidate>
  <h2>შეკვეთა</h2>
  <div class="field">
    <label for="email">ელფოსტა</label>
    <input id="email" name="email" type="email" required autocomplete="email" aria-describedby="email-hint">
    <p class="hint" id="email-hint">მაგ. nino@example.ge</p>
  </div>
  <div class="field">
    <label for="qty">რაოდენობა</label>
    <input id="qty" name="qty" type="number" min="1" max="10" value="1" required>
  </div>
  <fieldset>
    <legend>მიწოდება</legend>
    <label><input type="radio" name="ship" value="courier" checked> კურიერი</label>
    <label><input type="radio" name="ship" value="pickup"> თვითგატანა</label>
  </fieldset>
  <label class="check"><input id="terms" type="checkbox" required> ვეთანხმები პირობებს</label>
  <div class="summary" role="alert"></div>
  <button type="submit">შეკვეთა</button>
</form>`;

const FORM_CSS = `
form { display: grid; gap: 12px; max-width: 360px; }
h2 { margin: 0; font-size: 18px; }
.field { display: grid; gap: 4px; }
label { font-weight: 600; font-size: 14px; }
input[type=email], input[type=number] { padding: 9px 11px; border: 2px solid #cbd5e1; border-radius: 8px; font: inherit; }
input:focus-visible { outline: 3px solid #f59e0b; outline-offset: 1px; border-color: #0ea5e9; }
input:user-invalid, input[aria-invalid="true"] { border-color: #dc2626; background: #fef2f2; }
input:user-valid { border-color: #16a34a; }
.hint { margin: 0; font-size: 12.5px; color: #64748b; }
.error { margin: 0; font-size: 12.5px; color: #b91c1c; font-weight: 600; }
.error::before { content: "⚠ "; }
fieldset { display: flex; gap: 14px; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; }
legend { font-weight: 600; font-size: 14px; padding: 0 4px; }
fieldset label { font-weight: 400; }
.check { font-weight: 400; display: flex; gap: 8px; align-items: center; }
.summary:empty { display: none; }
.summary { padding: 8px 12px; border-radius: 8px; background: #fef2f2; color: #991b1b; font-size: 13.5px; }
.summary.ok { background: #f0fdf4; color: #166534; }
button { padding: 10px 18px; border: 0; border-radius: 8px; background: #0369a1; color: #fff; font: inherit; font-weight: 700; justify-self: start; cursor: pointer; }
button:disabled { opacity: .6; cursor: progress; }`;

function demoForms(container) {
    const box = demoBox(container);
    const state = make('div', { class: 'lab-states' });
    const sr = demoLog('screen reader: ველზე Tab-ით გადადი', 7);
    const preview = livePreview(box, { label: 'შეკვეთის ფორმა' });
    const STATES = ['Default', 'Focus', 'Invalid', 'Valid', 'Submitting', 'Success'];
    const setState = (name) => state.replaceChildren(...STATES.map(s => make('span', { class: s === name ? 'is-on' : '' }, s)));

    const MESSAGES = {
        email: (el) => el.validity.valueMissing ? 'შეიყვანე ელფოსტა.' : el.validity.typeMismatch ? 'ელფოსტას @ და დომენი აკლია.' : '',
        qty: (el) => el.validity.valueMissing ? 'მიუთითე რაოდენობა.' : el.validity.rangeUnderflow || el.validity.rangeOverflow ? 'რაოდენობა 1-დან 10-მდე.' : '',
        terms: (el) => el.validity.valueMissing ? 'პირობებზე თანხმობა სავალდებულოა.' : '',
    };

    function describe(el) {
        const doc = preview.doc;
        const label = el.labels?.[0]?.textContent.trim() || el.name;
        const type = { email: 'რედაქტირებადი ტექსტი', number: 'რიცხვითი ველი', checkbox: 'მოსანიშნი', radio: 'რადიო ღილაკი' }[el.type] || el.tagName.toLowerCase();
        const parts = [label, type];
        if (el.required) parts.push('სავალდებულო');
        if (el.getAttribute('aria-invalid') === 'true') parts.push('არავალიდური');
        const described = (el.getAttribute('aria-describedby') || '').split(' ').map(id => doc.getElementById(id)?.textContent.trim()).filter(Boolean);
        return `🔊 ${[...parts, ...described].join(', ')}`;
    }

    function showError(el, message) {
        const doc = preview.doc;
        const id = `${el.id}-error`;
        doc.getElementById(id)?.remove();
        const hint = el.id === 'email' ? 'email-hint' : '';
        if (!message) {
            el.removeAttribute('aria-invalid');
            if (hint) el.setAttribute('aria-describedby', hint); else el.removeAttribute('aria-describedby');
            return;
        }
        el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', [id, hint].filter(Boolean).join(' '));
        const p = doc.createElement('p');
        p.className = 'error';
        p.id = id;
        p.textContent = message;
        (el.closest('.field') || el.closest('label')).after(p);
    }

    preview.css(FORM_CSS).then(() => preview.set(FORM_HTML)).then(() => {
        const doc = preview.doc;
        const form = doc.querySelector('form');
        setState('Default');
        form.addEventListener('focusin', (e) => {
            if (e.target.matches('input')) { sr.log(describe(e.target)); setState(e.target.getAttribute('aria-invalid') === 'true' ? 'Invalid' : 'Focus'); }
        });
        form.addEventListener('change', (e) => {
            const el = e.target;
            if (!MESSAGES[el.id]) return;
            showError(el, MESSAGES[el.id](el));
            setState(el.getAttribute('aria-invalid') === 'true' ? 'Invalid' : 'Valid');
        });
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const summary = doc.querySelector('.summary');
            summary.classList.remove('ok');
            const bad = Object.keys(MESSAGES).map(id => doc.getElementById(id)).filter((el) => {
                showError(el, MESSAGES[el.id](el));
                return el.getAttribute('aria-invalid') === 'true';
            });
            if (bad.length) {
                summary.textContent = `${bad.length} ველი შესასწორებელია.`;
                sr.log(`🔊 alert: ${summary.textContent}`);
                setState('Invalid');
                bad[0].focus();
                return;
            }
            const btn = form.querySelector('button');
            btn.disabled = true;
            btn.textContent = 'იგზავნება...';
            summary.textContent = '';
            setState('Submitting');
            sr.log('🔊 ღილაკი, მიუწვდომელი: იგზავნება...');
            await sleep(1200);
            btn.disabled = false;
            btn.textContent = 'შეკვეთა';
            summary.classList.add('ok');
            summary.textContent = '✓ შეკვეთა მიღებულია! დადასტურება ელფოსტაზე მოგივა.';
            sr.log(`🔊 alert: ${summary.textContent}`);
            setState('Success');
        });
    });

    box.prepend(demoNote('სცადე: ჯერ ცარიელი გაგზავნე, მერე „nino@“, მერე სწორად. Tab-ით გადადი და ნახე, რას ამბობს screen reader.'), state);
    box.append(sr);
}

/* =========================================================
   10. Design tokens and themes
   ========================================================= */

const TOKENS_CSS = `
:root {
  /* primitive: რა ფერები გვაქვს */
  --sky-600: #0284c7;
  --slate-50: #f8fafc;  --slate-900: #0f172a;
  --slate-100: #f1f5f9; --slate-700: #334155;
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;

  /* semantic: სად და რისთვის */
  --color-brand: var(--brand, var(--sky-600));
  --color-bg: light-dark(var(--slate-50), var(--slate-900));
  --color-surface: light-dark(#ffffff, #1e293b);
  --color-text: light-dark(var(--slate-900), var(--slate-100));
  --color-muted: light-dark(#64748b, #94a3b8);
  --color-brand-soft: color-mix(in oklch, var(--color-brand) 15%, var(--color-surface));
  --radius-card: var(--radius, 14px);
  --space-card: var(--space-4);
}
html { color-scheme: var(--scheme, light); }
body { background: var(--color-bg); color: var(--color-text); }
.card { display: grid; gap: var(--space-2); padding: var(--space-card); max-width: 260px; border-radius: var(--radius-card); background: var(--color-surface); box-shadow: 0 10px 30px -18px rgb(0 0 0 / .5); }
.card img { width: 100%; height: auto; border-radius: calc(var(--radius-card) - 4px); }
.card h3 { margin: 0; }
.card .price { margin: 0; color: var(--color-muted); }
.tag { justify-self: start; padding: 2px 10px; border-radius: 999px; background: var(--color-brand-soft); color: var(--color-brand); font-size: 13px; font-weight: 700; }
.card button { padding: var(--space-2) var(--space-4); border: 0; border-radius: calc(var(--radius-card) / 2); background: var(--color-brand); color: #fff; font: inherit; font-weight: 700; }`;

function demoTokens(container) {
    const box = demoBox(container);
    const v = { scheme: 'light', brand: '#0284c7', radius: 14 };
    const preview = livePreview(box, { label: 'ბარათი ტოკენებით' });
    const table = make('div', {});

    async function draw() {
        await preview.css(`${TOKENS_CSS}\n:root { --scheme: ${v.scheme}; --brand: ${v.brand}; --radius: ${v.radius}px; }`);
        if (!preview.doc.querySelector('.card')) {
            await preview.set(`<article class="card"><span class="tag">ახალი</span><img src="${LEAF_IMG}" alt="ლავანდა" width="160" height="110"><h3>ლავანდა</h3><p class="price">15 ₾</p><button type="button">კალათაში</button></article>`);
        }
        const root = preview.win.getComputedStyle(preview.doc.documentElement);
        const body = preview.win.getComputedStyle(preview.doc.body);
        const rows = [
            ['--color-brand', root.getPropertyValue('--color-brand')],
            ['--color-bg', body.backgroundColor],
            ['--color-text', body.color],
            ['--color-brand-soft', 'color-mix(…) → ' + preview.win.getComputedStyle(preview.doc.querySelector('.tag')).backgroundColor],
            ['--radius-card', root.getPropertyValue('--radius-card')],
        ];
        table.innerHTML = `<table class="demo-table lab-tokens"><thead><tr><th>სემანტიკური ტოკენი</th><th>ბრაუზერმა გამოთვალა</th></tr></thead><tbody>${
            rows.map(([k, val]) => `<tr><td>${k}</td><td><span class="lab-swatch" style="background:${/rgb|#|oklch/.test(val) ? escapeHtml(val.replace(/^.*→ /, '').trim()) : 'transparent'}"></span>${escapeHtml(val.trim())}</td></tr>`).join('')}</tbody></table>`;
    }

    const color = make('input', { type: 'color', value: v.brand, 'aria-label': 'ბრენდის ფერი' });
    color.addEventListener('input', () => { v.brand = color.value; draw(); });
    box.prepend(
        demoChips('თემა', [['light', 'ნათელი'], ['dark', 'მუქი'], ['light dark', 'სისტემის']], (s) => { v.scheme = s; draw(); }),
        make('div', { class: 'lab-sliders' },
            make('label', { class: 'lab-slider' }, make('span', {}, '--brand'), color),
            demoSlider('--radius', 0, 28, v.radius, (n) => { v.radius = n; draw(); })),
        demoNote('ბარათი ერთ ფერსაც არ წერს პირდაპირ: მხოლოდ სემანტიკურ ტოკენებს. ერთი ცვლადი იცვლება და მთელი თემა მიჰყვება.'));
    box.append(table);
    draw();
}
