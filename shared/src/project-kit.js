'use strict';

/* =========================================================
   PROJECT KIT — small pieces for the slow-motion demos of the project level
   (data/projects.js of React, Next.js and Angular). JS ფოთლები writes its own.

   A demo is  async run(out, step)  where step(i) lights line i of the solution
   (step([a, b]) several) and waits a moment; the demo draws into `out`.
   ========================================================= */

const Kit = (() => {
    const el = demoEl;
    const wait = demoWait;

    /** A pretend server: it answers after a short wait, like the real thing. */
    const server = async (data, ms = 800) => { await wait(ms); return data; };

    /** One narrated line under a demo: const say = Kit.caption(out); say('ქართულად', 'English'). */
    function caption(out) {
        const p = el('p', 'pd-caption');
        out.append(p);
        return (ka, en) => { p.innerHTML = bi(ka, en, 'bi--line'); };
    }

    async function press(btn) {
        btn.classList.add('is-press');
        await wait(180);
        btn.classList.remove('is-press');
    }

    function bump(node) {
        node.classList.remove('is-bump');
        void node.offsetWidth;
        node.classList.add('is-bump');
    }

    /** A text box that can be typed into: box.set('abc'). */
    function input(placeholder = '') {
        const box = el('div', 'pd-input', `<span class="pd-input__text" data-ph="${escapeHtml(placeholder)}"></span><i class="pd-caret"></i>`);
        const text = box.querySelector('.pd-input__text');
        return {
            box,
            get value() { return text.textContent; },
            set(value) { text.textContent = value; box.classList.toggle('has-text', Boolean(value)); },
            /** Types the text letter by letter. */
            async type(value, ms = 90) {
                for (let i = 1; i <= value.length; i++) {
                    this.set(value.slice(0, i));
                    await wait(ms);
                }
            },
        };
    }

    /** A tiny browser: an address bar and an empty page below it (browser.page). */
    function browser(out, url = '/') {
        const root = el('div', 'pd-browser', `
            <div class="pd-browser__bar">
                <span class="pd-browser__back is-off">${icon('arrowLeft')}</span>
                <span class="pd-browser__url"></span>
            </div>
            <div class="pd-browser__page"></div>`);
        out.append(root);
        const bar = root.querySelector('.pd-browser__url');
        const back = root.querySelector('.pd-browser__back');
        const api = {
            root,
            page: root.querySelector('.pd-browser__page'),
            /** Changes the address (the page is not reloaded). */
            go(next) {
                bar.textContent = next;
                bump(bar);
            },
            canGoBack(on) { back.classList.toggle('is-off', !on); },
        };
        bar.textContent = url;
        return api;
    }

    /**
     * A log of who talks to whom: wire.send('Browser', 'Server', 'GET /plants') adds an arrow line,
     * wire.note('…') a quieter line. Lines appear one by one, newest at the bottom.
     */
    function wire(out) {
        const box = el('ol', 'pd-wire');
        out.append(box);
        const add = (html, cls) => {
            const li = el('li', cls, html);
            box.append(li);
            return li;
        };
        return {
            box,
            async send(from, to, text, ms = 420) {
                add(`<b>${from}</b><i>${icon('arrowRight')}</i><b>${to}</b><code>${escapeHtml(text)}</code>`, 'pd-hop');
                await wait(ms);
            },
            async note(text, ms = 420) {
                add(escapeHtml(text), 'pd-hop pd-hop--note');
                await wait(ms);
            },
            clear() { box.replaceChildren(); },
        };
    }

    /** A small table: Kit.table(['id', 'name'], [[1, 'Ficus'], …]); table.mark(0) lights a row. */
    function table(head, rows) {
        const root = el('table', 'pd-table', `<thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${
            rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`);
        return {
            root,
            mark(i) { [...root.tBodies[0].rows].forEach((r, k) => r.classList.toggle('is-hit', k === i)); },
        };
    }

    /** Three grey bars that stand in for content that has not arrived. */
    const skeleton = (rows = 3) => el('div', 'pd-skeleton', Array.from({ length: rows }, () => '<i></i>').join(''));

    return { el, wait, server, caption, press, bump, input, browser, skeleton, wire, table };
})();
