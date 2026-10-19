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
    brand: 'Angular სიგნალი',
    garnish: '<path d="M12 1 22 4.5 20.5 18 12 23 3.5 18 2 4.5Z" fill="#e8105a"/><path d="M12 5 7 17h2l1-2.6h4L15 17h2Zm-1.3 7.6L12 9.2l1.3 3.4Z" fill="#fff"/>',
});
