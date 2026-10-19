'use strict';

/* =========================================================
   INIT
   ========================================================= */

renderChain();
renderTopics();
bindTopicEvents();
observeSections();
setActiveChain(TOPICS[0].id);

Game.init();

// the EN button joins the game's title bar: Georgian first, the English translation under it
$('[data-restart-game]').insertAdjacentHTML('beforebegin', Lang.button());
Lang.apply();

// one season drives the forest photo, the leaf colours, the song and the coffee break's backdrop
const season = savedSeason();
initForest(season);
const leafScene = initLeaves(season);
const music = initMusic(season);
const coffee = initBreak({
    brand: 'JS ფოთლები',
    theme: season,
    // the forest photo of the season behind the break
    paint(bg, current) {
        bg.style.setProperty('--photo', `url("${current.image}")`);
        bg.style.setProperty('--dim', current.dim);
    },
    garnish: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" fill="#e6c34a" stroke="#b8912a" stroke-width="1" stroke-linejoin="round"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" fill="none" stroke="#8a6a1c" stroke-width="1.3" stroke-linecap="round"/>',
});
initSeasons(season, (next) => {
    setForest(next);
    leafScene.setSeason(next);
    music.select(next);
    coffee.setTheme(next);
});
