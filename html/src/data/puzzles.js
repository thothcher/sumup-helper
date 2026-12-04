'use strict';

/* =========================================================
   PUZZLES — put the lines in order; then the browser draws the result.

   Each step has a rank. Steps that may swap places share a rank,
   so any order where ranks never go down is accepted.
   In CSS the declarations inside one rule can come in any order:
   they share a rank on purpose (it teaches that order there does not matter,
   while the order of whole rules does).
   explain: the short note on the back of the rolling line.
   ========================================================= */

/** Draws a puzzle's result: real CSS and HTML in a live iframe. */
function puzzleShow(preview, { css = '', html = '', note = '' }) {
    const live = livePreview(preview, { label: 'შედეგი' });
    live.css(css).then(() => live.set(html));
    if (note) preview.append(demoNote(note));
    return live;
}

const PUZZLES = [
    {
        title: 'HTML დოკუმენტის ჩონჩხი',
        goal: 'მინიმალური, სწორი გვერდი: ენა, კოდირება, viewport, სათაური და შინაარსი.',
        topics: ['structure'],
        steps: [
            { rank: 1, code: '<!DOCTYPE html>', explain: 'ბრაუზერს სტანდარტების რეჟიმს უჩართავს.' },
            { rank: 2, code: '<html lang="ka">', explain: 'ძირი და ენა: screen reader ქართულად კითხულობს.' },
            { rank: 3, code: '<head>', explain: 'მეტა-ინფორმაცია: ეკრანზე არ ჩანს.' },
            { rank: 4, code: '  <meta charset="UTF-8">', explain: 'ქართული ასოები სწორად ჩანს.' },
            { rank: 4, code: '  <meta name="viewport" content="width=device-width, initial-scale=1">', explain: 'ტელეფონზე ნამდვილი სიგანე.' },
            { rank: 4, code: '  <title>ფოთლების სანერგე</title>', explain: 'ჩანართის და Google-ის სათაური.' },
            { rank: 5, code: '</head>', explain: 'head-ის დასასრული.' },
            { rank: 6, code: '<body>', explain: 'ხილული შინაარსი აქედან იწყება.' },
            { rank: 7, code: '  <h1>ფოთლების სანერგე</h1>', explain: 'გვერდის ერთადერთი h1.' },
            { rank: 8, code: '</body>', explain: 'body-ს დასასრული.' },
            { rank: 9, code: '</html>', explain: 'დოკუმენტის დასასრული.' },
        ],
        run(preview) {
            puzzleShow(preview, { html: '<h1>ფოთლების სანერგე</h1>', note: 'ჩანართზე: „ფოთლების სანერგე“. meta-ები არ ჩანს, მაგრამ მათ გარეშე ტელეფონი გვერდს დააპატარავებდა.' });
        },
    },
    {
        title: 'სემანტიკური გვერდი',
        goal: 'ჰედერი ნავიგაციით, მთავარი ნაწილი სტატიით და ფუტერი.',
        topics: ['semantic'],
        steps: [
            { rank: 1, code: '<header>', explain: 'banner: საიტის თავი.' },
            { rank: 2, code: '  <nav aria-label="მთავარი"><a href="/plants">მცენარეები</a></nav>', explain: 'navigation ლანდმარკი სახელით.' },
            { rank: 3, code: '</header>', explain: 'ჰედერის დასასრული.' },
            { rank: 4, code: '<main>', explain: 'მთავარი შინაარსი: გვერდზე ერთი.' },
            { rank: 5, code: '  <article><h2>მონსტერა</h2><p>დიდი ფოთლები.</p></article>', explain: 'დამოუკიდებელი ბარათი, საკუთარი სათაურით.' },
            { rank: 6, code: '</main>', explain: 'main-ის დასასრული.' },
            { rank: 7, code: '<footer>© 2026 სანერგე</footer>', explain: 'contentinfo: ბოლოში.' },
        ],
        run(preview) {
            puzzleShow(preview, {
                css: LANDMARK_SHOW + 'body { display: grid; gap: 14px; padding-top: 18px; } article { display: block; padding: 8px; }',
                html: '<header><nav aria-label="მთავარი"><a href="#">მცენარეები</a></nav></header><main><article><h2>მონსტერა</h2><p>დიდი ფოთლები.</p></article></main><footer>© 2026 სანერგე</footer>',
                note: 'screen reader: banner → navigation „მთავარი“ → main → article → contentinfo.',
            });
        },
    },
    {
        title: 'ფენები კასკადში',
        goal: 'ჯერ ფენების რიგი, მერე ფენები: კომპონენტის ღილაკმა base-ის წესს უნდა აჯობოს.',
        topics: ['cascade'],
        steps: [
            { rank: 1, code: '@layer base, components;', explain: 'რიგი ერთხელ, თავში: ბოლო ფენა იგებს.' },
            { rank: 2, code: '@layer base {', explain: 'პირველი ფენა: საერთო სტილი.' },
            { rank: 3, code: '  #shop a { color: #334155; }', explain: 'ძლიერი სელექტორი (1,0,1), მაგრამ სუსტ ფენაში.' },
            { rank: 4, code: '}', explain: 'base-ის დასასრული.' },
            { rank: 5, code: '@layer components {', explain: 'მეორე ფენა: კომპონენტები.' },
            { rank: 6, code: '  .btn { color: white; background: #0284c7; }', explain: '(0,1,0), მაგრამ ფენა ბოლოა და იგებს.' },
            { rank: 7, code: '}', explain: 'components-ის დასასრული.' },
        ],
        run(preview) {
            puzzleShow(preview, {
                css: '@layer base, components;\n@layer base { #shop a { color: #334155; } }\n@layer components { .btn { color: white; background: #0284c7; padding: 6px 14px; border-radius: 999px; text-decoration: none; } }',
                html: '<div id="shop"><a href="#">ჩვეულებრივი ბმული</a> · <a class="btn" href="#">კალათაში</a></div>',
                note: 'ფენებს შორის სპეციფიკურობა აღარ ითვლება: ფენის რიგი უფრო ძლიერია.',
            });
        },
    },
    {
        title: 'ბარათის ყუთი',
        goal: 'პროგნოზირებადი ზომა: border-box ყველას, მერე ბარათის padding, border და margin.',
        topics: ['box'],
        steps: [
            { rank: 1, code: '*, *::before, *::after { box-sizing: border-box; }', explain: 'ყოველთვის პირველი: ზომა ჩარჩოიანად ითვლება.' },
            { rank: 2, code: '.card {', explain: 'ბარათის წესი.' },
            { rank: 3, code: '  width: 16rem;', explain: '256px, თუ root 16px-ია.' },
            { rank: 3, code: '  padding: 1rem;', explain: 'შიდა სივრცე: width-ში ეტევა.' },
            { rank: 3, code: '  border: 2px solid #0ea5e9;', explain: 'ჩარჩო: ისიც width-ში.' },
            { rank: 3, code: '  margin-block: 1rem;', explain: 'გარე სივრცე ზემოთ და ქვემოთ.' },
            { rank: 4, code: '}', explain: 'ბარათის დასასრული.' },
        ],
        run(preview) {
            const live = puzzleShow(preview, {
                css: '.card { width: 16rem; padding: 1rem; border: 2px solid #0ea5e9; margin-block: 1rem; background: #e0f2fe; }',
                html: '<div class="card">მონსტერა · 45 ₾</div>',
            });
            live.ready.then(() => sleep(80)).then(() => {
                const w = live.doc.querySelector('.card').getBoundingClientRect().width;
                preview.append(consoleBox([`getBoundingClientRect().width → ${w}px`, 'border-box: padding და border უკვე შიგნითაა']));
            });
        },
    },
    {
        title: 'ჰედერი Flexbox-ით',
        goal: 'ლოგო მარცხნივ, მენიუ მარჯვნივ, ვერტიკალურად ცენტრში, გადახვევისას ზემოთ.',
        topics: ['flex'],
        steps: [
            { rank: 1, code: '.header {', explain: 'ჰედერის წესი.' },
            { rank: 2, code: '  display: flex;', explain: 'შვილები ერთ ხაზზე.' },
            { rank: 2, code: '  justify-content: space-between;', explain: 'მთავარ ღერძზე: კიდეებთან.' },
            { rank: 2, code: '  align-items: center;', explain: 'გარდიგარდმო: ცენტრში.' },
            { rank: 2, code: '  position: sticky;', explain: 'ეწებება, როცა მიაღწევს...' },
            { rank: 2, code: '  top: 0;', explain: '...ზედა კიდეს.' },
            { rank: 3, code: '}', explain: 'ჰედერის დასასრული.' },
            { rank: 4, code: '.header nav { display: flex; gap: 1rem; }', explain: 'მენიუს ბმულები ერთმანეთისგან gap-ით.' },
        ],
        run(preview) {
            puzzleShow(preview, {
                css: 'body { height: 200px; overflow: auto; padding: 0; } .header { display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; padding: 10px 14px; background: #0c4a6e; color: white; } .header nav { display: flex; gap: 1rem; } .header a { color: #bae6fd; } p { padding: 0 14px; }',
                html: `<header class="header"><b>🌿 სანერგე</b><nav><a href="#">მცენარეები</a><a href="#">კონტაქტი</a></nav></header>${'<p>ჩამოსქროლე: ჰედერი ზემოთ რჩება.</p>'.repeat(8)}`,
            });
        },
    },
    {
        title: 'ვიტრინის ბადე',
        goal: 'ბარათები იმდენ სვეტად, რამდენიც ეტევა, და ერთი გამორჩეული ბარათი მთელ სიგანეზე.',
        topics: ['grid', 'responsive'],
        steps: [
            { rank: 1, code: '.plants {', explain: 'ბადის კონტეინერი.' },
            { rank: 2, code: '  display: grid;', explain: 'ორგანზომილებიანი განლაგება.' },
            { rank: 2, code: '  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));', explain: 'სვეტების რაოდენობას ბრაუზერი ითვლის.' },
            { rank: 2, code: '  gap: 1rem;', explain: 'დაშორება სვეტებსა და სტრიქონებს შორის.' },
            { rank: 3, code: '}', explain: 'კონტეინერის დასასრული.' },
            { rank: 4, code: '.plants .featured { grid-column: 1 / -1; }', explain: 'პირველი ხაზიდან ბოლომდე.' },
        ],
        run(preview) {
            puzzleShow(preview, {
                css: `.plants { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; } .plants .featured { grid-column: 1 / -1; background: #fef3c7; } ${CARD_CSS}`,
                html: `<div class="plants"><article class="card featured"><h3>🌟 კვირის მცენარე: ორქიდეა</h3><p class="price">60 ₾</p></article>${SHOP.slice(0, 4).map(cardHtml).join('')}</div>`,
                note: 'ფანჯარა შეავიწროვე: სვეტები media query-ის გარეშე გადაეწყობა.',
            });
        },
    },
    {
        title: 'Mobile-first',
        goal: 'ჯერ ტელეფონი (ერთი სვეტი), მერე ტაბლეტი და დესკტოპი, ზრდის მიხედვით.',
        topics: ['responsive'],
        steps: [
            { rank: 1, code: '.cards { display: grid; gap: 1rem; }', explain: 'ნაგულისხმევი = ტელეფონი, query-ის გარეშე.' },
            { rank: 2, code: '@media (min-width: 600px) {', explain: 'ტაბლეტიდან ზემოთ...' },
            { rank: 3, code: '  .cards { grid-template-columns: repeat(2, 1fr); }', explain: '...ორი სვეტი.' },
            { rank: 4, code: '}', explain: 'პირველი query-ის დასასრული.' },
            { rank: 5, code: '@media (min-width: 900px) {', explain: 'დესკტოპიდან ზემოთ: უფრო დიდი, ამიტომ მერე.' },
            { rank: 6, code: '  .cards { grid-template-columns: repeat(3, 1fr); }', explain: 'სამი სვეტი.' },
            { rank: 7, code: '}', explain: 'მეორე query-ის დასასრული.' },
        ],
        run(preview) {
            const live = puzzleShow(preview, {
                css: RESPONSIVE_CSS,
                html: `<h1>ფოთლების სანერგე</h1><div class="cards">${SHOP.slice(0, 3).map(cardHtml).join('')}</div>`,
            });
            const widths = [360, 700, 980];
            preview.prepend(make('div', { class: 'demo-btns' }, widths.map(w => demoButton(`${w}px`, () => live.width(w)))));
            live.width(360);
        },
    },
    {
        title: 'ბარათის hover',
        goal: 'მაუსის მიტანისას ბარათი გლუვად ამოიწევს, მხოლოდ transform-ით.',
        topics: ['motion'],
        steps: [
            { rank: 1, code: '.card {', explain: 'ჩვეულებრივი მდგომარეობა.' },
            { rank: 2, code: '  transition: transform .25s ease-out, box-shadow .25s ease-out;', explain: 'რა ანიმირდეს და როგორ: საწყის მდგომარეობაში.' },
            { rank: 3, code: '}', explain: '.card-ის დასასრული.' },
            { rank: 4, code: '.card:hover {', explain: 'ახალი მდგომარეობა.' },
            { rank: 5, code: '  transform: translateY(-6px);', explain: 'მხოლოდ Composite: GPU-ზე.' },
            { rank: 5, code: '  box-shadow: 0 16px 30px -12px rgb(0 0 0 / .3);', explain: 'ჩრდილი: სიმაღლის შეგრძნება.' },
            { rank: 6, code: '}', explain: 'hover-ის დასასრული.' },
        ],
        run(preview) {
            puzzleShow(preview, {
                css: `${CARD_CSS} body { padding: 20px; } .card { width: 190px; transition: transform .25s ease-out, box-shadow .25s ease-out; } .card:hover { transform: translateY(-6px); box-shadow: 0 16px 30px -12px rgb(0 0 0 / .3); }`,
                html: cardHtml(SHOP[0]),
                note: 'მიიტანე მაუსი ბარათზე.',
            });
        },
    },
    {
        title: 'ველი შეცდომით',
        goal: 'ლეიბლი, ველი და შეცდომის ტექსტი, ერთმანეთთან დაკავშირებული.',
        topics: ['forms'],
        steps: [
            { rank: 1, code: '<label for="email">ელფოსტა</label>', explain: 'სახელი: for ველის id-ს ემთხვევა.' },
            { rank: 2, code: '<input id="email" type="email" autocomplete="email"', explain: 'სწორი ტიპი და ავტომატური შევსება.' },
            { rank: 3, code: '       aria-invalid="true" aria-describedby="email-error">', explain: 'არავალიდურია, ახსნა კი id-ით უკავშირდება.' },
            { rank: 4, code: '<p id="email-error" class="error">ელფოსტას @ აკლია.</p>', explain: 'ხილული ტექსტი: არა მხოლოდ წითელი ფერი.' },
        ],
        run(preview) {
            puzzleShow(preview, {
                css: FORM_CSS,
                html: '<form class="field" novalidate><label for="email">ელფოსტა</label><input id="email" type="email" value="nino.example.ge" autocomplete="email" aria-invalid="true" aria-describedby="email-error"><p id="email-error" class="error">ელფოსტას @ აკლია.</p></form>',
                note: '🔊 „ელფოსტა, რედაქტირებადი ტექსტი, არავალიდური, ელფოსტას @ აკლია“.',
            });
        },
    },
    {
        title: 'თემა ტოკენებით',
        goal: 'primitive → semantic → კომპონენტი. მუქი თემა სემანტიკურ ტოკენებს გადაწერს.',
        topics: ['tokens'],
        steps: [
            { rank: 1, code: ':root { --sky-600: #0284c7; --slate-900: #0f172a; }', explain: 'primitive: რა ფერები გვაქვს.' },
            { rank: 2, code: ':root { --color-brand: var(--sky-600); --color-bg: white; }', explain: 'semantic: სად რა გამოიყენება.' },
            { rank: 3, code: '[data-theme="dark"] { --color-bg: var(--slate-900); }', explain: 'მუქი თემა მხოლოდ სემანტიკურს ცვლის.' },
            { rank: 4, code: '.page { background: var(--color-bg); }', explain: 'კომპონენტი ფერს პირდაპირ არ წერს.' },
            { rank: 4, code: '.btn { background: var(--color-brand); }', explain: 'ღილაკი მხოლოდ ტოკენს იცნობს.' },
        ],
        run(preview) {
            const css = ':root { --sky-600: #0284c7; --slate-900: #0f172a; } :root { --color-brand: var(--sky-600); --color-bg: white; --color-text: #0f172a; } [data-theme="dark"] { --color-bg: var(--slate-900); --color-text: white; } .page { background: var(--color-bg); color: var(--color-text); padding: 16px; border-radius: 12px; transition: background .3s; } .btn { background: var(--color-brand); color: white; border: 0; padding: 8px 16px; border-radius: 999px; font: inherit; }';
            const live = puzzleShow(preview, { css, html: '<div class="page"><h3>ლავანდა · 15 ₾</h3><button class="btn" type="button">კალათაში</button></div>' });
            preview.prepend(make('div', { class: 'demo-btns' },
                demoButton('ნათელი', () => live.doc.querySelector('.page').removeAttribute('data-theme')),
                demoButton('მუქი', () => live.doc.querySelector('.page').setAttribute('data-theme', 'dark'))));
        },
    },
];
