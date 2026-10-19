'use strict';

/* =========================================================
   INIT
   ========================================================= */

// small icons written in the HTML as <span data-icon="name">
$$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));

renderChain();
renderTopics();
bindTopicEvents();
observeSections();
setActiveChain(TOPICS[0].id);

initScreen($('#screen'));
Game.init();

// the EN button joins the game's title bar: Georgian first, the English translation under it
$('[data-restart-game]').insertAdjacentHTML('beforebegin', Lang.button());
Lang.apply();

// the coffee break: a countdown with a radio (shared/src/break.js), dressed for this site in theme.css
initBreak({
    brand: 'Next.js Netrunner',
    garnish: '<path d="M6 2h12l4 4v12l-4 4H6l-4-4V6z" fill="#07060d" stroke="#00f0ff" stroke-width="1.5"/><path d="M8 17V7l8 10V7" fill="none" stroke="#ff2bd6" stroke-width="2"/>',
});
