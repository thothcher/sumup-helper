'use strict';

/* =========================================================
   SCREEN — the blueprint in the hero. Code types itself on the left;
   on the right the browser draws every line for real (in a shadow root),
   with a DevTools-like box-model overlay. Three scenes loop:
   build a card, lay out a shelf with auto-fit, flip the theme with tokens.
   Pauses when it is off screen; shows one still frame for reduced motion.
   ========================================================= */

function initScreen(host) {
    host.innerHTML = `
        <figure class="draft" aria-label="კოდი იწერება და ბრაუზერი მას ცოცხლად ხატავს">
            <div class="draft__bar">
                <span class="draft__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="draft__file">vitrine.html</span>
                <span class="draft__badge">LIVE</span>
            </div>
            <div class="draft__body">
                <pre class="draft__code" aria-hidden="true"><code></code></pre>
                <div class="draft__view">
                    <div class="draft__stage"></div>
                    <div class="draft__overlay" aria-hidden="true"><span class="draft__dim"></span></div>
                </div>
            </div>
            <figcaption class="draft__caption"><span>HTML</span><i></i><span>CSS</span><i></i><span>ბრაუზერი</span></figcaption>
        </figure>`;

    const fig = $('.draft', host);
    const code = $('.draft__code code', fig);
    const pre = $('.draft__code', fig);
    const file = $('.draft__file', fig);
    const view = $('.draft__view', fig);
    const stage = $('.draft__stage', fig);
    const overlay = $('.draft__overlay', fig);
    const dim = $('.draft__dim', fig);
    const root = stage.attachShadow({ mode: 'open' });
    let visible = true;
    let source = '';

    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(fig);

    async function wait(ms) {
        let left = ms;
        while (left > 0) {
            await sleep(Math.min(left, 50));
            if (visible && !document.hidden) left -= 50;
        }
    }

    const BASE = `:host { all: initial; display: block; font: 13px/1.45 "Noto Sans Georgian", system-ui, sans-serif; color: #0f172a; }
        * { box-sizing: border-box; } img { display: block; max-width: 100%; }`;

    /** Splits the source into its HTML and CSS halves and draws them. */
    function draw() {
        const [html, css = ''] = source.split('/* style.css */');
        root.innerHTML = `<style>${BASE}</style><style>${css}</style>${html.replaceAll('monstera.svg', LEAF_IMG)}`;
    }

    function show() {
        code.innerHTML = highlight(source);
        pre.scrollTop = pre.scrollHeight;
    }

    async function type(text, ms = 14) {
        for (const ch of text) {
            source += ch;
            show();
            if (ch === '\n' || ch === '>' || ch === ';' || ch === '}') draw();
            await wait(ch === '\n' ? ms * 6 : ms);
        }
        draw();
    }

    /** Draws the box-model overlay over an element of the stage. */
    function measure(selector, label, pad = 0) {
        const target = root.querySelector(selector);
        if (!target) return;
        const a = target.getBoundingClientRect();
        const b = view.getBoundingClientRect();
        overlay.style.cssText = `left:${a.left - b.left}px; top:${a.top - b.top}px; width:${a.width}px; height:${a.height}px; --pad:${pad}px`;
        dim.textContent = label || `${Math.round(a.width)} × ${Math.round(a.height)}`;
        overlay.classList.add('is-on');
    }
    const unmeasure = () => overlay.classList.remove('is-on');

    async function cardScene() {
        file.textContent = 'card.html';
        source = '';
        unmeasure();
        draw();
        await type(`<article class="card">
  <img src="monstera.svg" alt="მონსტერა">
  <h3>მონსტერა</h3>
  <p class="price">45 ₾</p>
  <button>კალათაში</button>
</article>
`);
        await wait(700);
        await type(`/* style.css */
.card {
  width: 190px;
  padding: 14px;
`);
        measure('.card', 'padding: 14px', 14);
        await wait(1100);
        await type(`  border-radius: 16px;
  background: white;
  box-shadow: 0 14px 30px -14px #0b244788;
}
.price { color: #0369a1; font-weight: 700; }
button {
  border: 0; border-radius: 99px;
  padding: 6px 14px;
  background: #0ea5e9; color: white;
}
`);
        measure('.card');
        await wait(1600);
        unmeasure();
        await type('.card:hover { transform: translateY(-4px); }\n');
        const card = root.querySelector('.card');
        card.style.transition = 'transform .3s';
        card.style.transform = 'translateY(-4px)';
        await wait(1800);
    }

    async function shelfScene() {
        file.textContent = 'shelf.html';
        source = '';
        unmeasure();
        draw();
        await type(`<section class="shelf">
  <div>მონსტერა</div><div>ფიკუსი</div>
  <div>ალოე</div><div>ლავანდა</div>
</section>
/* style.css */
.shelf {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(90px, 1fr));
  gap: 10px;
}
.shelf div { padding: 14px 8px; border-radius: 10px; background: #e0f2fe; text-align: center; }
`, 10);
        for (const w of [100, 62, 42, 100]) {
            stage.style.width = `${w}%`;
            await wait(650);
            const shelf = root.querySelector('.shelf');
            const cols = getComputedStyle(shelf).gridTemplateColumns.split(' ').length;
            measure('.shelf', `${cols} სვეტი`);
            await wait(900);
        }
        unmeasure();
        stage.style.width = '';
    }

    async function themeScene() {
        file.textContent = 'tokens.css';
        source = '';
        unmeasure();
        draw();
        await type(`<div class="page"><b>ლავანდა · 15 ₾</b><button>კალათაში</button></div>
/* style.css */
:host { color-scheme: light; }
.page {
  --bg: light-dark(#f8fafc, #0f172a);
  --ink: light-dark(#0f172a, #e2e8f0);
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px; border-radius: 14px;
  background: var(--bg); color: var(--ink);
  transition: background .5s, color .5s;
}
button { border: 0; border-radius: 99px; padding: 6px 12px; background: #0ea5e9; color: white; }
`, 10);
        await wait(700);
        source = source.replace(':host { color-scheme: light; }', ':host { color-scheme: dark; }');
        show();
        // only the CSS changes, so the page keeps its elements and the transition runs
        root.querySelectorAll('style')[1].textContent = source.split('/* style.css */')[1];
        measure('.page', 'color-scheme: dark');
        await wait(1800);
        unmeasure();
    }

    if (prefersReducedMotion.matches) {
        file.textContent = 'card.html';
        source = `<article class="card">\n  <img src="monstera.svg" alt="მონსტერა">\n  <h3>მონსტერა</h3>\n  <p class="price">45 ₾</p>\n  <button>კალათაში</button>\n</article>\n/* style.css */\n.card { width: 190px; padding: 14px; border-radius: 16px; background: white; box-shadow: 0 14px 30px -14px #0b244788; }\n.price { color: #0369a1; font-weight: 700; }\nbutton { border: 0; border-radius: 99px; padding: 6px 14px; background: #0ea5e9; color: white; }\n`;
        draw();
        show();
        return;
    }

    (async () => {
        const scenes = [cardScene, shelfScene, themeScene];
        for (let n = 0; ; n++) {
            await scenes[n % scenes.length]();
            await wait(500);
        }
    })();
}
