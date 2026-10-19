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
    brand: 'React სტუდია',
    garnish: '<g fill="none" stroke="#087ea4" stroke-width="1.3"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></g><circle cx="12" cy="12" r="2" fill="#087ea4"/>',
});
