'use strict';

/* =========================================================
   GAME TEXT — what the practice game says, and its mascot.
   This file gives the HTML & CSS app its voice; game.js is the same in every app.
   ========================================================= */

const STORAGE_PREFIX = 'html-blueprint';

const GAME_TEXT = {
    windowTitle: 'blueprint.html — პრაქტიკა',
    mascotName: 'ბოქსი',
    coinName: 'პიქსელი',
    levelWord: 'დონე',
    overKicker: 'ნახაზი დაიშალა',
    winKicker: 'ყველა დონე აშენებულია',
    combo: 'კომბო!',
    lastHeart: 'ბოლო გული! z-index: 9999... რაღაც უცნაური ხდება.',
    morph: ['FIXED', 'ახლა სწორია!', 'DevTools-ით გასწორდა', 'border-box!'],
    mercy: 'display: block. მოთმინებამ სპეციფიკურობას აჯობა: ყველა პასუხი სწორია.',
    right: ['პიქსელ-პერფექტ!', 'W3C გიღიმის.', 'Lighthouse: 100.', 'ზუსტად ცენტრშია!', 'კასკადი შენს მხარესაა.', 'screen reader-მა მადლობა გადაგიხადა.', 'ნულოვანი CLS.'],
    wrong: ['margin collapse შენს თავში.', 'z-index-ის ომი წააგე.', 'ეს div უნდა ყოფილიყო button.', '!important ვერ გიშველის.', 'ჰორიზონტალური სქროლი გაჩნდა.', 'ვინმემ outline: none დაწერა.', 'Safari ასე არ ფიქრობს.'],
    safe: ['ჯერ არა, მაგრამ ნახაზი გიცავს.', 'თითქმის! გადააბრუნე ხაზი და წაიკითხე.', 'კასკადი ჯერ არ დალაგებულა.'],
    taunts: ['position: absolute!', 'display: none-ს ვთამაშობ!', 'ვერ დამიჭერ, z-index მაღალი მაქვს!', 'translate(200px)!', 'overflow: hidden!', 'სხვა breakpoint-ზე ვარ!'],
    poof: ['display: none', 'opacity: 0', 'პუფ!', 'visibility: hidden'],
    over: ['ნახაზი დაიშალა. თავიდან აშენება?', 'float-ებმა გაიმარჯვეს.', 'layout shift: ყველაფერი გადაიწია.', 'Ctrl+Z: ვცდით თავიდან.'],
    levelUp: ['შემდეგი სართული!', 'საძირკველი მყარია.', 'ახალი breakpoint, ახალი სირთულე.', 'ნახაზი დამტკიცებულია.'],
    picked: ['ახალი ნახაზი: ახალი თემები.', 'კომპონენტები შეიცვალა!', 'რეფაქტორინგი: ვიწყებთ თავიდან.'],
    win: ['ყველა დონე! შენ ნამდვილი ინტერფეისის არქიტექტორი ხარ.', 'ასეთ მარკაპს screen reader-ები ტაშს უკრავენ.', 'ახლა JavaScript-ის დროა: ფოთლები გელოდება.'],
    poke: ['ჰეი, ნუ მიჩხირკნი padding-ს.', 'მე ბოქსი ვარ: content, padding, border, margin.', 'საიდუმლო: :where() ნულს ითვლის.', 'ჩემი ჩარჩო border-box-ია.', 'ცენტრში დასაყენებლად? place-items: center.', 'ბოლო გულზე... ეს საიდუმლოა.'],
    ranks: [
        [0.9, 'ინტერფეისის არქიტექტორი'],
        [0.7, 'ფრონტენდ ინჟინერი'],
        [0.5, 'მარკაპის ოსტატი'],
        [0.3, 'div-ების კოლექციონერი'],
        [0, 'table-layout-ის ტურისტი'],
    ],
    confetti: ['#7dd3fc', '#fbbf24', '#34d399', '#f472b6', '#ffffff'],
};

/** The mascot: a box with its box model drawn around it (margin, border, padding). */
function mascotSvg(mood) {
    const sky = '#7dd3fc';
    const amber = '#fbbf24';
    const red = '#f87171';
    const ink = '#0b2447';
    const line = mood === 'panic' ? red : mood === 'sad' ? '#5b7aa6' : sky;
    const eyes = {
        idle: `
            <circle cx="-7" cy="-4" r="2.6" fill="${ink}"><animate attributeName="r" values="2.6;2.6;.4;2.6" keyTimes="0;0.9;0.95;1" dur="3.8s" repeatCount="indefinite"/></circle>
            <circle cx="7" cy="-4" r="2.6" fill="${ink}"><animate attributeName="r" values="2.6;2.6;.4;2.6" keyTimes="0;0.9;0.95;1" dur="3.8s" repeatCount="indefinite"/></circle>
            <path d="M-5 6 Q0 9 5 6" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`,
        happy: `
            <path d="M-10 -3 Q-7 -8 -4 -3 M4 -3 Q7 -8 10 -3" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M-7 4 Q0 12 7 4 Z" fill="${ink}"/>`,
        sad: `
            <path d="M-10 -8 L-4 -6 M10 -8 L4 -6" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
            <circle cx="-7" cy="-2" r="2" fill="${ink}"/><circle cx="7" cy="-2" r="2" fill="${ink}"/>
            <path d="M-5 9 Q0 5 5 9" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`,
        panic: `
            <path d="M-10 -7 L-4 -1 M-4 -7 L-10 -1 M4 -7 L10 -1 M10 -7 L4 -1" stroke="${red}" stroke-width="2.2" stroke-linecap="round"/>
            <ellipse cx="0" cy="7" rx="4" ry="3" fill="${ink}"/>`,
        party: `
            <path d="M-7 -9 L-6 -6 L-3 -6 L-5.5 -4 L-4.5 -1 L-7 -3 L-9.5 -1 L-8.5 -4 L-11 -6 L-8 -6 Z M7 -9 L8 -6 L11 -6 L8.5 -4 L9.5 -1 L7 -3 L4.5 -1 L5.5 -4 L3 -6 L6 -6 Z" fill="${ink}"/>
            <path d="M-7 4 Q0 13 7 4 Z" fill="#e11d48"/>`,
    };
    return `
        <svg viewBox="-34 -34 68 68" aria-hidden="true">
            <rect x="-31" y="-31" width="62" height="62" rx="6" fill="none" stroke="${amber}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".8">
                <animate attributeName="stroke-dashoffset" values="0;12" dur="2.4s" repeatCount="indefinite"/>
            </rect>
            <rect x="-24" y="-24" width="48" height="48" rx="7" fill="#123a6b" stroke="${line}" stroke-width="2.4"/>
            <rect x="-18" y="-18" width="36" height="36" rx="5" fill="#bfe6fb"/>
            ${eyes[mood] || eyes.idle}
        </svg>`;
}
