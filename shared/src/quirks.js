'use strict';

/* =========================================================
   QUIRKS — rare, silent helps. About 2 questions in 10 (never the first,
   never two in a row) the page does something small that gives the answer away
   to anyone who is paying attention. Nothing announces them, like the helps
   at the last heart (game.js), and they are deliberately rare: they must
   colour the game, not replace it.

     Quirks.plan(total)        which questions of a round get one (a Set of indexes)
     Quirks.pick(kinds)        one kind out of those the level knows (motion kinds drop out
                               for people who asked for reduced motion)

   Every effect returns a cleanup function; Game.hold() runs it when the question ends.

     shy(els)                  answers that are wrong slide away from the pointer, a few times each
     fade(els)                 after some thinking time wrong answers turn ghostly (still clickable)
     nudge(el)                 the right answer gives a small wiggle after a long pause
     dodge(btn, isWrong)       a button runs from the pointer while what is on screen is wrong,
                               and stays calm once it is right (sync() after every change)
     ghost(btn, isWrong)       the same button just fades while it is wrong
   Capped on purpose: every moving thing gives up after a few escapes, and the keyboard
   is never dodged, so nobody is ever locked out of an answer.
   ========================================================= */

const Quirks = (() => {
    const RATE = 0.2;
    const MOVING = new Set(['shy', 'dodge']);

    const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));
    const calm = () => prefersReducedMotion.matches;
    const onBreak = () => document.documentElement.classList.contains('is-break');
    const some = (list, n) => shuffle(list).slice(0, n);

    /** The questions of a round that get a quirk: ~20% of them, never the first, never neighbours. */
    function plan(total) {
        const want = total * RATE;
        let count = Math.floor(want) + (Math.random() < want - Math.floor(want) ? 1 : 0);
        const slots = new Set();
        for (const i of shuffle(Array.from({ length: Math.max(0, total - 1) }, (_, k) => k + 1))) {
            if (slots.size >= count) break;
            if (slots.has(i - 1) || slots.has(i + 1)) continue;
            slots.add(i);
        }
        return slots;
    }

    function pick(kinds) {
        const list = calm() ? kinds.filter(k => !MOVING.has(k)) : kinds;
        return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    }

    /** A timer that only counts time spent on the page: a coffee break is not thinking time. */
    function idle(ms, fn) {
        let left = ms;
        let last = Date.now();
        const timer = setInterval(() => {
            const now = Date.now();
            if (!onBreak()) left -= now - last;
            last = now;
            if (left > 0) return;
            clearInterval(timer);
            fn();
        }, 250);
        return () => clearInterval(timer);
    }

    /** A pointer-driven mover: remembers its offset, never leaves the stage. */
    function mover(el, stage) {
        const o = { x: 0, y: 0 };
        return {
            o,
            by(dx, dy) {
                const area = stage.getBoundingClientRect();
                const r = el.getBoundingClientRect();
                const baseX = r.left - o.x;
                const baseY = r.top - o.y;
                const before = { ...o };
                o.x = clamp(o.x + dx, area.left + 8 - baseX, area.right - 8 - r.width - baseX);
                o.y = clamp(o.y + dy, area.top + 8 - baseY, area.bottom - 8 - r.height - baseY);
                el.style.transform = `translate(${o.x}px, ${o.y}px)`;
                return Math.hypot(o.x - before.x, o.y - before.y);
            },
            home() {
                o.x = o.y = 0;
                el.style.transform = '';
            },
        };
    }

    function listen(cleanups, target, type, fn, opts) {
        target.addEventListener(type, fn, opts);
        cleanups.push(() => target.removeEventListener(type, fn, opts));
    }

    /**
     * A dodge moves the element a moment before the click would land. If the pointer is still on
     * it (a tiny move, a touch screen), that click is swallowed. Keyboard clicks (detail 0) never are.
     */
    function swallowAfterMove(cleanups, el) {
        let until = 0;
        listen(cleanups, el, 'click', (e) => {
            if (!e.detail || performance.now() > until) return;
            e.preventDefault();
            e.stopImmediatePropagation();
        }, true);
        return () => { until = performance.now() + 450; };
    }

    /** Away from the pointer: the direction in which `el` is pushed, or null while the pointer is far. */
    function away(el, e, reach) {
        const r = el.getBoundingClientRect();
        const gapX = Math.max(0, r.left - e.clientX, e.clientX - r.right);
        const gapY = Math.max(0, r.top - e.clientY, e.clientY - r.bottom);
        if (Math.hypot(gapX, gapY) > reach) return null;
        const dx = r.left + r.width / 2 - e.clientX;
        const dy = r.top + r.height / 2 - e.clientY;
        const len = Math.hypot(dx, dy) || 1;
        return { x: dx / len, y: dy / len };
    }

    /* ---------- effects ---------- */

    /** Wrong answers slide aside (or, with hop, a code line steps sideways and comes back). */
    function shy(els, { stage, max = 2, hop = false, onMove = () => {} } = {}) {
        const cleanups = [];
        const timers = [];
        const used = new Map(els.map(el => [el, 0]));
        const last = new Map();
        els.forEach(el => el.classList.add('is-shy'));

        if (hop) {
            els.forEach((el) => {
                let side = Math.random() < 0.5 ? -1 : 1;
                const moved = swallowAfterMove(cleanups, el);
                const step = () => {
                    if (used.get(el) >= max) return;
                    used.set(el, used.get(el) + 1);
                    moved();
                    side = -side;
                    el.style.transform = `translateX(${side * 40}px) rotate(${side * -1}deg)`;
                    onMove(el);
                    timers.push(setTimeout(() => { el.style.transform = ''; }, 1500));
                };
                ['pointerenter', 'pointerdown'].forEach(type => listen(cleanups, el, type, step));
            });
        } else {
            const movers = new Map(els.map(el => [el, mover(el, stage)]));
            const moved = new Map(els.map(el => [el, swallowAfterMove(cleanups, el)]));
            const flee = (el, vec) => {
                used.set(el, used.get(el) + 1);
                moved.get(el)();
                const m = movers.get(el);
                // cornered against the window's edge: slip to the other side instead
                if (m.by(vec.x * 90, vec.y * 90) < 25) m.by(-vec.x * 160, -vec.y * 60);
                onMove(el);
            };
            listen(cleanups, document, 'pointermove', (e) => {
                const now = performance.now();
                for (const el of els) {
                    if (!el.isConnected || used.get(el) >= max || now - (last.get(el) || 0) < 420) continue;
                    const vec = away(el, e, 44);
                    if (!vec) continue;
                    last.set(el, now);
                    flee(el, vec);
                }
            }, { passive: true });
            els.forEach((el) => {
                listen(cleanups, el, 'pointerdown', () => {
                    if (used.get(el) >= max) return;
                    flee(el, { x: Math.random() < 0.5 ? -1 : 1, y: 0 });
                });
            });
        }
        return () => {
            cleanups.forEach(fn => fn());
            timers.forEach(clearTimeout);
            els.forEach((el) => {
                el.classList.remove('is-shy');
                el.style.transform = '';
            });
        };
    }

    /** After a while of thinking, wrong answers go pale. They can still be clicked. */
    function fade(els, { after = 4500 } = {}) {
        const cancel = idle(after, () => els.forEach((el, i) => setTimeout(() => el.classList.add('is-ghost'), i * 220)));
        return () => {
            cancel();
            els.forEach(el => el.classList.remove('is-ghost'));
        };
    }

    /** The right answer wiggles once or twice, if the player keeps staring. */
    function nudge(el, { after = 7000 } = {}) {
        let cancel = () => {};
        const hit = (again) => {
            cancel = idle(again ? 6000 : after, () => {
                if (!el.isConnected) return;
                el.classList.remove('is-nudge');
                void el.offsetWidth;
                el.classList.add('is-nudge');
                if (!again) hit(true);
            });
        };
        hit(false);
        return () => {
            cancel();
            el.classList.remove('is-nudge');
        };
    }

    /**
     * A button that runs from the pointer while isWrong() says so. After `max` escapes it
     * stays put. The keyboard (Enter, Space) is never dodged. sync() brings it home once
     * the answer on screen is right.
     */
    function dodge(btn, isWrong, { stage, max = 3, onMove = () => {} } = {}) {
        const cleanups = [];
        const m = mover(btn, stage);
        const moved = swallowAfterMove(cleanups, btn);
        let used = 0;
        let last = 0;
        const run = (vec) => {
            if (used >= max || !isWrong()) return;
            used++;
            moved();
            btn.classList.add('is-dodging');
            if (m.by(vec.x * 120, vec.y * 90) < 30) m.by(-vec.x * 220, -vec.y * 40);
            onMove(btn);
        };
        listen(cleanups, document, 'pointermove', (e) => {
            const now = performance.now();
            if (!btn.isConnected || used >= max || now - last < 450 || !isWrong()) return;
            const vec = away(btn, e, 42);
            if (!vec) return;
            last = now;
            run(vec);
        }, { passive: true });
        listen(cleanups, btn, 'pointerdown', () => {
            if (used >= max || !isWrong()) return;
            run({ x: Math.random() < 0.5 ? -1 : 1, y: -0.4 });
        });
        return {
            sync() {
                if (!isWrong()) {
                    m.home();
                    btn.classList.remove('is-dodging');
                }
            },
            stop() {
                cleanups.forEach(fn => fn());
                m.home();
                btn.classList.remove('is-dodging');
            },
        };
    }

    /** The button is faint while the answer on screen is wrong and solid once it is right. */
    function ghost(btn, isWrong) {
        const sync = () => btn.classList.toggle('is-ghost', isWrong());
        sync();
        return {
            sync,
            stop: () => btn.classList.remove('is-ghost'),
        };
    }

    return { plan, pick, shy, fade, nudge, dodge, ghost, some };
})();
