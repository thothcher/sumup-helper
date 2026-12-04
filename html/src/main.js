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
    brand: 'HTML & CSS ბლუპრინტი',
    garnish: '<rect x="1" y="1" width="22" height="22" rx="5" fill="#0b2447"/><rect x="5" y="5" width="14" height="14" fill="none" stroke="#7dd3fc" stroke-width="1.4" stroke-dasharray="2 2"/><rect x="8" y="8" width="8" height="8" fill="#fbbf24"/>',
});
