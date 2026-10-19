'use strict';

/* =========================================================
   2. HELPERS
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const KEYWORDS = 'const|let|var|if|else|switch|case|default|break|continue|for|while|do|of|in|function|return|class|constructor|new|this|extends|super|static|async|await|try|catch|throw|typeof|true|false|undefined|null|import|export|from|type|interface|as';
const TOKEN = new RegExp(
    String.raw`(\/\/[^\n]*)` +                                                   // 1 comment
    String.raw`|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\x60(?:[^\x60\\]|\\.)*\x60)` + // 2 string
    String.raw`|(?<![\w$)\]])(<\/?[A-Za-z][\w.]*|<\/?>)` +                       // 3 JSX tag (a generic has a letter right before <)
    String.raw`|\b(${KEYWORDS})\b` +                                             // 4 keyword
    String.raw`|\b(\d+(?:\.\d+)?)\b` +                                           // 5 number
    String.raw`|(?<![\w$])([A-Za-z_$][\w$]*)(?=\s*\()`,                          // 6 call
    'g'
);
const TOKEN_CLASS = [null, 'c', 's', 't', 'k', 'n', 'f'];

/** Minimal JS / TSX syntax highlighter: returns safe HTML. */
function highlight(code) {
    let html = '';
    let last = 0;
    for (const m of code.matchAll(TOKEN)) {
        html += escapeHtml(code.slice(last, m.index));
        const group = m.findIndex((g, i) => i > 0 && g !== undefined);
        html += `<span class="${TOKEN_CLASS[group]}">${escapeHtml(m[0])}</span>`;
        last = m.index + m[0].length;
    }
    return html + escapeHtml(code.slice(last));
}

const codeBlock = (code) => `<pre class="code"><code>${highlight(code)}</code></pre>`;

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Right / wrong feedback box. */
function feedbackTemplate(ok, title, body) {
    return `
        <div class="feedback ${ok ? 'feedback--ok' : 'feedback--bad'}">
            ${icon(ok ? 'check' : 'x', 'feedback__icon')}
            <div><b>${title}</b> ${body}</div>
        </div>`;
}

/** Small DOM helpers for the demos. */
function demoEl(tag, className, html = '') {
    const el = document.createElement(tag);
    el.className = className;
    el.innerHTML = html;
    return el;
}

const demoWait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
