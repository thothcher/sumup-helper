'use strict';

/* =========================================================
   PROJECTS — data for the fifth level: a real task, and the topics it needs.

   The student reads a task ("the header must stay on top", "the site must follow
   the dark theme") and switches on the topics that solving it takes.
   Every text is a [Georgian, English] pair.

   lines   the smallest honest solution, one entry per line, each tagged with the
           topics that line uses. The answer key comes from here: a topic is NEEDED
           when a line of the smallest solution cannot do without it.
   needs   topic → why it is needed (the same topics the lines use)
   maybe   topic → a good extra that is NOT required. Switching it on or off costs nothing.
   no      topic → why NOT, for the ones a student is tempted by; the rest get NO_BECAUSE
   run     async (out, step) → the solution is built in slow motion in a real iframe:
           step(i) lights line i (step([a, b]) several). It may return a [ka, en] note.

   HTML & CSS note: the demos are not simulations. Lab.reveal() writes the lines lit so
   far into a live iframe, so the browser draws each stage of the solution for real.
   ========================================================= */

/** The question each topic answers: the questions to ask while reading a task. */
const PROJECT_ASKS = {
    structure: ['სათაური, სურათი, ბმული ან ღილაკი სჭირდება, რომელიც ყველამ უნდა წაიკითხოს?', 'Does it need a heading, an image, a link or a button that everyone must be able to read?'],
    semantic: ['გვერდს რეგიონები აქვს: ჰედერი, ნავიგაცია, მთავარი ნაწილი, ფუტერი?', 'Does the page have regions: a header, navigation, main content, a footer?'],
    cascade: ['ორი წესი ერთ ელემენტზე ეჯიბრება, ან მნიშვნელობა მშობლიდან უნდა მოვიდეს?', 'Do two rules compete for one element, or must a value come from the parent?'],
    box: ['მნიშვნელობა აქვს ზომას, დაშორებას, ჩარჩოს ან გადმოსვლას?', 'Do size, spacing, borders or overflow matter?'],
    flex: ['ელემენტები ერთ ხაზზე ლაგდება, ან რამე ერთ ადგილზე უნდა „მიეკრას“?', 'Do items line up in one row, or must something stick to one place?'],
    grid: ['შინაარსი სტრიქონებად და სვეტებად ლაგდება: ბადე ან მონაცემის ცხრილი?', 'Does the content sit in rows and columns: a grid or a data table?'],
    responsive: ['ტელეფონზე და დესკტოპზე სხვანაირად უნდა გამოიყურებოდეს ან ჩაიტვირთოს?', 'Must it look or load differently on a phone and on a desktop?'],
    motion: ['რამე უნდა მოძრაობდეს, გამოჩნდეს ან ციმციმებდეს?', 'Must something move, slide in or pulse?'],
    forms: ['მომხმარებელი რამეს წერს ან ირჩევს?', 'Does the user type or choose something?'],
    tokens: ['ფერი ან ზომა ბევრგან მეორდება, ან თემა იცვლება?', 'Does a colour or size repeat in many places, or does a theme change?'],
};

/** Why a topic is not needed, when a task has nothing more specific to say. */
const NO_BECAUSE = {
    structure: ['ახალი სათაური, სურათი, ბმული ან ღილაკი აქ არ ჩნდება.', 'No new heading, image, link or button appears here.'],
    semantic: ['გვერდის რეგიონებს ეს ამოცანა არ ეხება.', 'This task does not touch the page regions.'],
    cascade: ['წესები ერთმანეთს არ ეჯიბრება: თითოეულს თავისი ელემენტი აქვს.', 'No rules compete: each one has its own element.'],
    box: ['ზომა და დაშორება ნაგულისხმევიც კარგია.', 'The default size and spacing are fine.'],
    flex: ['ერთ ხაზზე დალაგება ან ადგილზე მიმაგრება არ გვჭირდება.', 'Nothing needs lining up in a row or pinning in place.'],
    grid: ['სვეტები და სტრიქონები აქ არ არის.', 'There are no columns and rows here.'],
    responsive: ['ყველა ეკრანზე ერთნაირად მუშაობს: media query ან srcset არ გვჭირდება.', 'It works the same on every screen: no media query or srcset is needed.'],
    motion: ['აქ არაფერი მოძრაობს.', 'Nothing moves here.'],
    forms: ['მომხმარებელი არაფერს წერს და არაფერს ირჩევს.', 'The user types and chooses nothing.'],
    tokens: ['ერთი ადგილია და თემა არ იცვლება: ტოკენი ზედმეტია.', 'It is one place and no theme changes: a token is overkill.'],
};

/** Builds the solution in a live iframe, group by group of lines. */
const Lab = (() => {
    /**
     * split: lines before it are HTML, lines from it on are CSS.
     * html / css: fixed markup or styles that are not part of the lines.
     * groups: [from, to, ka, en] — light these lines, say this, draw.
     */
    async function reveal(out, step, p, { split = 0, html = '', css = '', groups, width, height }) {
        const live = livePreview(out, { label: 'შედეგი · Result', height });
        if (width) live.width(width);
        const say = Kit.caption(out);
        await live.css(css);
        await live.set(html);
        for (const [from, to, ka, en] of groups) {
            say(ka, en);
            await step([from, to], 300);
            const markup = split > 0 ? p.lines.slice(0, Math.min(to + 1, split)).map(l => l.code).join('\n') : html;
            const styles = to >= split ? p.lines.slice(split, to + 1).map(l => l.code).join('\n') : '';
            await live.css(`${css}\n${styles}`);
            await live.set(markup);
            await Kit.wait(900);
        }
        return { live, say };
    }
    return { reveal };
})();

const PROJECTS = (() => {
    const ST = 'structure', SE = 'semantic', CA = 'cascade', BX = 'box', FX = 'flex', GR = 'grid', RS = 'responsive', MO = 'motion', FO = 'forms', TK = 'tokens';
    const line = (code, ...topics) => ({ code, topics });
    const { el, wait } = Kit;
    const PAGE = 'body { background: #f8fafc; }';

    return [
        /* ---------- 1. a product card ---------- */
        {
            id: 'card',
            title: ['პროდუქტის ბარათი', 'Product card'],
            story: ['ვიტრინას ბარათი სჭირდება: სურათი, სახელი, ფასი და ღილაკი „კალათაში“. ბარათი ზუსტად 16rem უნდა იყოს, padding-იანად. screen reader-მა სურათიც და ღილაკიც უნდა წაიკითხოს.', 'The shop window needs a card: an image, a name, a price and an “Add to cart” button. The card must be exactly 16rem, padding included. A screen reader must read both the image and the button.'],
            lines: [
                line('<article class="card">'),
                line('  <img src="monstera.webp" alt="მონსტერა თიხის ქოთანში" width="320" height="220">', ST),
                line('  <h3>მონსტერა</h3>', ST),
                line('  <p class="price">45 ₾</p>'),
                line('  <button type="button">კალათაში</button>', ST),
                line('</article>'),
                line('.card {'),
                line('  box-sizing: border-box;', BX),
                line('  width: 16rem;', BX),
                line('  padding: 1rem;', BX),
                line('  border: 1px solid #e2e8f0;', BX),
                line('}'),
                line('.card img { width: 100%; height: auto; }', BX),
            ],
            needs: {
                structure: ['სურათს alt სჭირდება, სახელს სათაური, მოქმედებას კი <button>: Tab-ით ფოკუსდება და Enter-ზე მუშაობს.', 'The image needs alt, the name a heading, and the action a <button>: it takes Tab focus and works with Enter.'],
                box: ['„ზუსტად 16rem, padding-იანად“ ნიშნავს border-box-ს. სურათი კი width: 100%-ით ბარათში ეტევა.', '“Exactly 16rem, padding included” means border-box. The image fits the card with width: 100%.'],
            },
            maybe: {
                semantic: ['<article> ბარათს დამოუკიდებელ ნაწილად აცხადებს. კარგია, მაგრამ <div>-ითაც იმუშავებდა.', '<article> marks the card as a stand-alone piece. Good, but a <div> would also work.'],
                motion: ['hover-ზე ამოწევა ბარათს აცოცხლებს, მაგრამ ამოცანა ამას არ ითხოვს.', 'A lift on hover makes it feel alive, but the task does not ask for it.'],
                tokens: ['ფერი ტოკენით უკეთესია, როცა ბარათები ბევრია. ერთისთვის აუცილებელი არ არის.', 'A colour token is better once there are many cards. For one it is not required.'],
            },
            no: {
                grid: ['ეს ერთი ბარათია. ბარათების ბადე ცალკე ამოცანაა.', 'This is a single card. A grid of cards is a separate task.'],
                responsive: ['16rem ყველა ეკრანზე ეტევა: media query არ გვჭირდება.', '16rem fits on every screen: no media query is needed.'],
            },
            async run(out, step) {
                const p = { lines: this.lines.map(l => ({ code: l.code.replace('monstera.webp', LEAF_IMG) })) };
                const { live, say } = await Lab.reveal(out, step, p, {
                    split: 6,
                    css: `${PAGE} img { display: block; border-radius: 10px; } h3 { margin: 8px 0 2px; } .price { margin: 0 0 8px; color: #0369a1; font-weight: 700; } .card { background: #fff; border-radius: 14px; } button { padding: 6px 14px; border: 0; border-radius: 999px; background: #0ea5e9; color: #fff; font: inherit; }`,
                    groups: [
                        [0, 5, 'ჯერ HTML: სურათი alt-ით, სათაური, ფასი და ნამდვილი ღილაკი. სურათი ჯერ სიგანეს სცდება.', 'HTML first: an image with alt, a heading, a price and a real button. The image is still too wide.'],
                        [6, 11, 'border-box: 16rem უკვე padding-სა და border-ს მოიცავს.', 'border-box: 16rem now includes padding and border.'],
                        [12, 12, 'სურათი ბარათის სიგანეს იღებს და პროპორციას ინარჩუნებს.', 'The image takes the card’s width and keeps its proportions.'],
                    ],
                });
                await wait(300);
                const w = live.doc.querySelector('.card').getBoundingClientRect().width;
                say(`ბრაუზერი: ბარათის სიგანე ${w}px = 16rem. screen reader: „სურათი: მონსტერა თიხის ქოთანში… ღილაკი: კალათაში“.`, `The browser: the card is ${w}px = 16rem. A screen reader: “image: a monstera in a clay pot… button: Add to cart”.`);
                return null;
            },
        },

        /* ---------- 2. the site header ---------- */
        {
            id: 'header',
            title: ['საიტის ჰედერი', 'Site header'],
            story: ['ჰედერში ლოგოა მარცხნივ და მენიუ მარჯვნივ, ვერტიკალურად ცენტრში. გადახვევისას ჰედერი ზემოთ უნდა რჩებოდეს. screen reader-ის რეგიონების მენიუში ნავიგაცია უნდა ჩანდეს.', 'The header has the logo on the left and the menu on the right, centred vertically. It must stay on top while scrolling. Navigation must show up in a screen reader’s list of regions.'],
            lines: [
                line('<header class="header">', SE),
                line('  <a href="/">🌿 სანერგე</a>'),
                line('  <nav aria-label="მთავარი">', SE),
                line('    <a href="/plants">მცენარეები</a> <a href="/contact">კონტაქტი</a>'),
                line('  </nav>', SE),
                line('</header>', SE),
                line('.header {'),
                line('  display: flex;', FX),
                line('  justify-content: space-between;', FX),
                line('  align-items: center;', FX),
                line('  position: sticky; top: 0;', FX),
                line('}'),
                line('.header nav { display: flex; gap: 1rem; }', FX),
            ],
            needs: {
                semantic: ['<header> და <nav> banner და navigation რეგიონებს ქმნის: სწორედ ესენი ჩანს რეგიონების მენიუში.', '<header> and <nav> create the banner and navigation regions: exactly what the region list shows.'],
                flex: ['ერთ ხაზზე, კიდეებთან და ცენტრში: ეს Flexbox-ია. position: sticky კი ჰედერს ზემოთ ტოვებს.', 'One row, at the edges, centred: that is Flexbox. position: sticky keeps the header on top.'],
            },
            maybe: {
                tokens: ['ჰედერის ფერი ტოკენით: კარგი ჩვევაა, მაგრამ აუცილებელი არ არის.', 'The header colour as a token: a good habit, but not required.'],
            },
            no: {
                grid: ['ერთი ხაზია, ერთ განზომილებაში: Flexbox ზუსტად ამისთვისაა.', 'It is one row, one dimension: Flexbox is made for that.'],
                structure: ['ბმულები უკვე არსებობს, ახალი სათაური ან ღილაკი არ ჩნდება.', 'The links already exist; no new heading or button appears.'],
                responsive: ['ამოცანა ტელეფონის ცალკე განლაგებას არ ითხოვს.', 'The task asks for no separate phone layout.'],
            },
            async run(out, step) {
                const filler = '<p>მცენარეების სია…</p>'.repeat(10);
                const p = this;
                const { live, say } = await Lab.reveal(out, step, {
                    lines: [...p.lines.slice(0, 6).map((l, i) => (i === 5 ? { code: `${l.code}${filler}` } : l)), ...p.lines.slice(6)],
                }, {
                    split: 6,
                    height: 220,
                    css: 'body { padding: 0; } .header { padding: 10px 14px; background: #0c4a6e; color: #fff; } .header a { color: #e0f2fe; } p { margin: 12px 14px; }',
                    groups: [
                        [0, 5, 'სემანტიკური ჩონჩხი: banner და navigation „მთავარი“. ჯერ ყველაფერი ერთმანეთის ქვეშაა.', 'The semantic frame: banner and navigation “main”. Everything is still stacked.'],
                        [6, 9, 'Flexbox: ლოგო მარცხნივ, მენიუ მარჯვნივ, ორივე ცენტრში.', 'Flexbox: logo left, menu right, both centred.'],
                        [10, 12, 'sticky: გადახვევისას ჰედერი ადგილზე რჩება.', 'sticky: the header stays put while scrolling.'],
                    ],
                });
                for (let y = 0; y <= 240; y += 20) {
                    live.win.scrollTo(0, y);
                    await wait(60);
                }
                say('ჩამოსქროლა: ტექსტი ქვემოთ მიდის, ჰედერი კი ზემოთ რჩება.', 'Scrolled down: the text moves on, the header stays on top.');
                return null;
            },
        },

        /* ---------- 3. a gallery that fits any width ---------- */
        {
            id: 'gallery',
            title: ['მცენარეების გალერეა', 'Plant gallery'],
            story: ['ბარათები ტელეფონზე ერთ სვეტად უნდა ჩამოლაგდეს, ფართო ეკრანზე კი 4-მდე სვეტად. ბარათი 180px-ზე ვიწრო არ უნდა გახდეს. ახალი მცენარის დამატებისას CSS არ უნდა შეიცვალოს.', 'On a phone the cards stack in one column, on a wide screen in up to 4. A card must never get narrower than 180px. Adding a plant must not change the CSS.'],
            lines: [
                line('.plants {'),
                line('  display: grid;', GR),
                line('  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));', GR),
                line('  gap: 1rem;', GR),
                line('}'),
            ],
            needs: {
                grid: ['repeat(auto-fit, minmax(180px, 1fr)): რამდენი სვეტი ეტევა, ბრაუზერი თვითონ ითვლის. 180px მინიმუმია.', 'repeat(auto-fit, minmax(180px, 1fr)): the browser works out how many columns fit. 180px is the minimum.'],
            },
            maybe: {
                responsive: ['media query-ებითაც გამოვიდოდა (1, 2, 3, 4 სვეტი), მაგრამ auto-fit-ს ისინი არ სჭირდება.', 'Media queries would also do it (1, 2, 3, 4 columns), but auto-fit needs none.'],
            },
            no: {
                flex: ['flex-wrap-ით ბოლო ხაზის ბარათები გაიწელება და ზედა სვეტებს ვერ დაემთხვევა. ეს 2D-ა: Grid.', 'With flex-wrap the last row stretches and stops lining up with the columns above. This is 2D: Grid.'],
                structure: ['ბარათები უკვე მზადაა. ეს ამოცანა მხოლოდ მათ განლაგებაზეა.', 'The cards exist already. This task is only about placing them.'],
            },
            async run(out, step) {
                const { live, say } = await Lab.reveal(out, step, this, {
                    html: `<div class="plants">${SHOP.map(cardHtml).join('')}</div>`,
                    css: `${CARD_CSS} ${PAGE} .card { background: #fff; }`,
                    width: 360,
                    groups: [[0, 4, 'Grid ჩაირთო: 360px-ზე ერთი სვეტი ეტევა.', 'Grid is on: at 360px one column fits.']],
                });
                for (const w of [460, 640, 820]) {
                    live.width(w);
                    await wait(250);
                    const cols = live.win.getComputedStyle(live.doc.querySelector('.plants')).gridTemplateColumns.split(' ').length;
                    say(`${w}px: ${cols} სვეტი. CSS არ შეცვლილა.`, `${w}px: ${cols} columns. The CSS did not change.`);
                    await wait(1100);
                }
                live.width(0);
                return null;
            },
        },

        /* ---------- 4. dark theme from the system ---------- */
        {
            id: 'dark',
            title: ['მუქი თემა', 'Dark theme'],
            story: ['მომხმარებელს ტელეფონზე მუქი თემა აქვს ჩართული. საიტმა ეს თვითონ უნდა დაინახოს და გამუქდეს, JS-ის გარეშე. ბრენდის ფერი ერთ ადგილას უნდა ეწეროს.', 'The user has dark mode on their phone. The site must notice that itself and turn dark, without JS. The brand colour must be written in one place.'],
            lines: [
                line(':root {'),
                line('  color-scheme: light dark;', TK),
                line('  --color-bg: light-dark(#f8fafc, #0f172a);', TK),
                line('  --color-text: light-dark(#0f172a, #f1f5f9);', TK),
                line('  --color-brand: #0284c7;', TK),
                line('}'),
                line('body { background: var(--color-bg); color: var(--color-text); }', TK),
                line('.btn { background: var(--color-brand); }', TK),
            ],
            needs: {
                tokens: ['სემანტიკური ტოკენები light-dark()-ით: თემას სისტემა ირჩევს, კომპონენტები კი მხოლოდ var()-ს იყენებს.', 'Semantic tokens with light-dark(): the system picks the theme, components only use var().'],
            },
            maybe: {
                motion: ['თემის გლუვი გადასვლა (transition: background) სასიამოვნოა, მაგრამ ამოცანა ამას არ ითხოვს.', 'A smooth theme change (transition: background) is nice, but not asked for.'],
            },
            no: {
                responsive: ['მუქი თემა ეკრანის ზომაზე არ არის დამოკიდებული. light-dark()-ს media query-ც არ სჭირდება.', 'Dark mode does not depend on screen size, and light-dark() needs no media query either.'],
                cascade: ['წესები ერთმანეთს არ ეჯიბრება: იცვლება მხოლოდ ცვლადების მნიშვნელობა.', 'No rules compete: only the values of the variables change.'],
            },
            async run(out, step) {
                const { live, say } = await Lab.reveal(out, step, this, {
                    html: '<h3>ლავანდა · 15 ₾</h3><button class="btn" type="button">კალათაში</button>',
                    css: 'body { transition: background .4s, color .4s; } .btn { color: white; border: 0; padding: 8px 16px; border-radius: 999px; font: inherit; }',
                    groups: [
                        [0, 5, 'ტოკენები: ფონი და ტექსტი ორივე თემისთვის, ბრენდი ერთხელ.', 'Tokens: background and text for both themes, the brand once.'],
                        [6, 7, 'კომპონენტები მხოლოდ ტოკენებს იყენებს.', 'Components only use tokens.'],
                    ],
                });
                const base = live.doc.getElementById('live').textContent;
                await live.css(`${base}\n:root { color-scheme: light; }`);
                say('სისტემა: ნათელი თემა.', 'System: light theme.');
                await wait(1200);
                await live.css(`${base}\n:root { color-scheme: dark; }`);
                say('სისტემა: მუქი თემა. CSS-ში არაფერი შეცვლილა, JS არ გაშვებულა.', 'System: dark theme. Nothing changed in the CSS and no JS ran.');
                return null;
            },
        },

        /* ---------- 5. checkout form ---------- */
        {
            id: 'checkout',
            title: ['შეკვეთის ფორმა', 'Checkout form'],
            story: ['შეკვეთას ელფოსტა და ტელეფონი სჭირდება. ტელეფონზე სწორი კლავიატურა უნდა გამოჩნდეს, ბრაუზერმა ველები თვითონ შეავსოს, შეცდომა კი screen reader-მაც უნდა წაიკითხოს.', 'An order needs an email and a phone number. The right keyboard must show on a phone, the browser must fill the fields itself, and a screen reader must read the error too.'],
            lines: [
                line('<form novalidate>', FO),
                line('  <label for="email">ელფოსტა</label>', FO),
                line('  <input id="email" type="email" required autocomplete="email"', FO),
                line('         aria-describedby="email-error">', FO),
                line('  <p id="email-error" class="error"></p>', FO),
                line('  <label for="phone">ტელეფონი</label>', FO),
                line('  <input id="phone" type="tel" autocomplete="tel">', FO),
                line('  <button type="submit">შეკვეთა</button>', ST),
                line('</form>', FO),
            ],
            needs: {
                forms: ['label და for/id, სწორი type (email, tel), autocomplete და შეცდომის ტექსტი aria-describedby-ით.', 'label with for/id, the right type (email, tel), autocomplete, and the error text tied with aria-describedby.'],
                structure: ['გაგზავნა ნამდვილი <button>-ია: Enter-ით და კლავიატურითაც მუშაობს.', 'Sending is a real <button>: it works with Enter and the keyboard too.'],
            },
            maybe: {
                tokens: ['შეცდომის ფერი ტოკენით (--color-danger) კარგი ჩვევაა.', 'The error colour as a token (--color-danger) is a good habit.'],
                box: ['ველების დაშორება და ზომა ლამაზს ხდის, მაგრამ ფორმა მის გარეშეც მუშაობს.', 'Field spacing and size make it nicer, but the form works without it.'],
            },
            no: {
                grid: ['ველები ერთმანეთის ქვეშ ლაგდება, ნაგულისხმევად.', 'The fields stack one below the other by default.'],
                motion: ['შეცდომა ჩნდება და ჩანს: ანიმაცია არ არის საჭირო.', 'The error appears and stays: no animation is needed.'],
            },
            async run(out, step) {
                const { live, say } = await Lab.reveal(out, step, this, {
                    split: this.lines.length,
                    css: `${FORM_CSS} .error:empty { display: none; }`,
                    groups: [
                        [0, 4, 'ელფოსტა: label, type="email", autocomplete და შეცდომის ადგილი.', 'Email: a label, type="email", autocomplete and a place for the error.'],
                        [5, 8, 'ტელეფონი type="tel": ციფრების კლავიატურა, 0 თავში არ იკარგება.', 'Phone with type="tel": a digit keypad, and the leading 0 is kept.'],
                    ],
                });
                const doc = live.doc;
                const email = doc.getElementById('email');
                for (const ch of 'nino@') {
                    email.value += ch;
                    await wait(110);
                }
                say('მომხმარებელი „შეკვეთას“ აჭერს „nino@“-ით.', 'The user presses “Order” with “nino@”.');
                await wait(700);
                email.setAttribute('aria-invalid', 'true');
                doc.getElementById('email-error').textContent = 'ელფოსტას დომენი აკლია: nino@example.ge';
                email.focus();
                live.fit();
                say('🔊 „ელფოსტა, რედაქტირებადი ტექსტი, არავალიდური, ელფოსტას დომენი აკლია“.', '🔊 “Email, edit text, invalid entry, the email is missing a domain”.');
                return ['ფერი არ არის ერთადერთი სიგნალი: ტექსტიც ჩანს და ის ველთან id-ით არის დაკავშირებული.', 'Colour is not the only signal: there is text too, tied to the field by its id.'];
            },
        },

        /* ---------- 6. a hero image that does not jump ---------- */
        {
            id: 'hero-img',
            title: ['ჰეროს სურათი', 'Hero image'],
            story: ['გვერდის თავში დიდი ფოტოა. ტელეფონმა 4K ფაილი არ უნდა ჩამოტვირთოს, ჩატვირთვისას ტექსტი ქვემოთ არ უნდა „გადახტეს“ (CLS), ფოტო კი პირველი უნდა ჩაიტვირთოს (LCP). screen reader-მა ფოტოს შინაარსი უნდა თქვას.', 'There is a big photo at the top of the page. A phone must not download a 4K file, the text must not jump down while it loads (CLS), and the photo must load first (LCP). A screen reader must say what the photo shows.'],
            lines: [
                line('<img src="hero-960.webp"', ST),
                line('     srcset="hero-480.webp 480w, hero-960.webp 960w, hero-1600.webp 1600w"', RS),
                line('     sizes="100vw"', RS),
                line('     width="1600" height="900"', RS),
                line('     alt="სანერგის ვიტრინა მზიან დღეს"', ST),
                line('     fetchpriority="high">', RS),
                line('img { max-width: 100%; height: auto; }', RS),
            ],
            needs: {
                structure: ['<img> და მისი alt: სურათის შინაარსი სიტყვებით.', 'The <img> and its alt: what the picture shows, in words.'],
                responsive: ['srcset + sizes სწორ ფაილს არჩევინებს, width/height ადგილს წინასწარ იტოვებს (CLS), fetchpriority კი პირველად ტვირთავს (LCP).', 'srcset + sizes pick the right file, width/height reserve the space in advance (CLS), and fetchpriority loads it first (LCP).'],
            },
            maybe: {
                box: ['aspect-ratio-ს CSS-შიც დაწერ, მაგრამ width და height ატრიბუტებიდან ბრაუზერი მას თვითონ ითვლის.', 'You could write aspect-ratio in CSS, but the browser works it out from the width and height attributes.'],
            },
            no: {
                motion: ['ფოტო არ მოძრაობს. ჩატვირთვისას „ხტუნვა“ ანიმაცია კი არა, განლაგების ბაგია.', 'The photo does not move. A jump while loading is a layout bug, not an animation.'],
                grid: ['ერთი სურათია, სვეტები არ არის.', 'It is one picture; there are no columns.'],
            },
            async run(out, step) {
                const shot = `<p class="t">ფოთლების სანერგე</p><p>ტექსტი სურათის ქვეშ…</p>`;
                const css = 'body { font-size: 14px; } .t { font-weight: 800; font-size: 18px; margin: 0; } img { display: block; background: #e0f2fe; }';
                const live = livePreview(out, { label: 'შედეგი · Result' });
                live.width(320);
                const say = Kit.caption(out);
                await live.css(css + ' img { max-width: 100%; height: auto; }');

                say('ჯერ ცუდი ვერსია: width/height არ არის. სურათი მოვა და ტექსტი გადახტება.', 'The bad version first: no width/height. The picture arrives and the text jumps.');
                await live.set(`<img alt="">${shot}`);
                await wait(1000);
                live.doc.querySelector('img').src = LEAF_IMG;
                await wait(1100);

                await step([0, 5], 300);
                say('ჩვენი ვერსია: width და height ადგილს წინასწარ იტოვებს, srcset კი სწორ ფაილს ირჩევს.', 'Our version: width and height reserve the space, srcset picks the right file.');
                await live.set(`<img width="1600" height="900" alt="სანერგის ვიტრინა მზიან დღეს">${shot}`);
                await step(6, 300);
                await wait(1000);
                live.doc.querySelector('img').src = LEAF_IMG;
                await wait(700);
                const pick = (vw, dpr) => SRCSET_HERO.find(([w]) => w >= vw * dpr) || SRCSET_HERO[2];
                out.append(consoleBox([
                    `ტელეფონი 375px × 2x → ${pick(375, 2)[1]}`,
                    `ლეპტოპი 1280px × 1x → ${pick(1280, 1)[1]}`,
                    `ტექსტი არ გადახტა: CLS = 0`,
                ]));
                return null;
            },
        },

        /* ---------- 7. the mobile menu ---------- */
        {
            id: 'mobile-menu',
            title: ['მობილური მენიუ', 'Mobile menu'],
            story: ['ტელეფონზე მენიუ ☰ ღილაკის უკანაა და გვერდიდან გლუვად გამოსრიალდება. 768px-დან ზემოთ ღილაკი ქრება და მენიუ ჰორიზონტალურ ხაზად ჩანს. screen reader-მა უნდა იცოდეს, მენიუ გახსნილია თუ დახურული.', 'On a phone the menu hides behind a ☰ button and slides in smoothly from the side. From 768px up the button disappears and the menu shows as a horizontal row. A screen reader must know whether the menu is open or closed.'],
            lines: [
                line('<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">☰</button>', ST),
                line('<nav id="menu" class="menu" aria-label="მთავარი">…</nav>', SE),
                line('.menu {'),
                line('  position: fixed; inset: 0 auto 0 0; width: 260px;', FX),
                line('  translate: -100%;', MO),
                line('  transition: translate .3s ease-out;', MO),
                line('}'),
                line('.menu.is-open { translate: 0; }', MO),
                line('@media (min-width: 768px) {', RS),
                line('  .menu-btn { display: none; }', RS),
                line('  .menu { position: static; translate: none; display: flex; gap: 1rem; }', RS, FX),
                line('}', RS),
            ],
            needs: {
                structure: ['☰ ნამდვილი <button>-ია, aria-expanded კი ამბობს, გახსნილია თუ არა.', 'The ☰ is a real <button>, and aria-expanded says whether it is open.'],
                semantic: ['<nav> navigation რეგიონია: მენიუ რეგიონების სიაშიც ჩანს.', '<nav> is the navigation region: the menu shows in the region list too.'],
                flex: ['position: fixed მენიუს ეკრანის კიდეზე ამაგრებს. დესკტოპზე კი display: flex ბმულებს ერთ ხაზზე ალაგებს.', 'position: fixed pins the menu to the screen edge. On desktop display: flex lines the links up.'],
                motion: ['translate და transition: გლუვი გამოსრიალება, მხოლოდ Composite-ზე.', 'translate and transition: a smooth slide-in, on Composite only.'],
                responsive: ['@media (min-width: 768px): ფართო ეკრანზე სხვა განლაგება.', '@media (min-width: 768px): a different layout on wide screens.'],
            },
            maybe: {
                tokens: ['მენიუს ფონი და სიგანე ტოკენებით: კარგი ჩვევა, აუცილებელი არ არის.', 'The menu background and width as tokens: a good habit, not required.'],
            },
            no: {
                grid: ['ბმულები ერთ ხაზზეა: Flexbox საკმარისია.', 'The links sit in one row: Flexbox is enough.'],
                forms: ['ღილაკი ფორმის ნაწილი არ არის: მომხმარებელი არაფერს წერს.', 'The button is not part of a form: the user types nothing.'],
            },
            async run(out, step) {
                const nav = '<a href="#">მცენარეები</a> <a href="#">ქოთნები</a> <a href="#">კონტაქტი</a>';
                const p = { lines: this.lines.map((l, i) => (i === 1 ? { code: l.code.replace('…', nav) } : l)) };
                const { live, say } = await Lab.reveal(out, step, p, {
                    split: 2,
                    width: 360,
                    height: 220,
                    css: '.menu { padding: 12px; background: #0c4a6e; } .menu a { display: block; padding: 6px 0; color: #e0f2fe; } .menu-btn { font-size: 20px; padding: 4px 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; }',
                    groups: [
                        [0, 1, 'ღილაკი aria-expanded-ით და nav. ჯერ ყველაფერი ჩანს.', 'A button with aria-expanded and a nav. Everything shows for now.'],
                        [2, 6, 'მენიუ ეკრანის მიღმა იმალება: translate: -100%.', 'The menu hides off screen: translate: -100%.'],
                        [7, 7, 'გახსნისას translate: 0.', 'When open, translate: 0.'],
                    ],
                });
                const doc = live.doc;
                const btn = doc.querySelector('.menu-btn');
                await wait(300);
                btn.classList.add('is-press');
                doc.querySelector('.menu').classList.add('is-open');
                btn.setAttribute('aria-expanded', 'true');
                say('☰-ზე დაჭერა: JS ერთ კლასს და aria-expanded="true"-ს რთავს. 🔊 „მენიუ, ღილაკი, გაშლილი“.', 'Pressing ☰: JS adds one class and aria-expanded="true". 🔊 “Menu, button, expanded”.');
                await wait(1600);
                await step([8, 11], 300);
                await live.css(`${doc.getElementById('live').textContent}\n${this.lines.slice(8).map(l => l.code).join('\n')}`);
                live.width(820);
                say('820px: media query ჩაირთო. ღილაკი გაქრა, მენიუ ერთ ხაზზეა.', '820px: the media query is on. The button is gone and the menu is one row.');
                return null;
            },
        },

        /* ---------- 8. a price table ---------- */
        {
            id: 'delivery-table',
            title: ['მიწოდების ცხრილი', 'Delivery table'],
            story: ['მიწოდების გეგმების შედარება: გეგმა, ვადა და ფასი. screen reader-მა ყოველ ფასთან სვეტისა და სტრიქონის სახელი უნდა თქვას. ვიწრო ტელეფონზე ცხრილმა მთელი გვერდი არ უნდა გაჭიმოს.', 'A comparison of delivery plans: plan, time and price. A screen reader must say the column and row name with every price. On a narrow phone the table must not stretch the whole page.'],
            lines: [
                line('<div class="table-wrap">', BX),
                line('<table>', GR),
                line('  <caption>მიწოდების გეგმები</caption>', GR),
                line('  <thead><tr><th scope="col">გეგმა</th><th scope="col">ვადა</th><th scope="col">ფასი</th></tr></thead>', GR),
                line('  <tbody>'),
                line('    <tr><th scope="row">სტანდარტი</th><td>3 დღე</td><td>5 ₾</td></tr>', GR),
                line('    <tr><th scope="row">ექსპრესი</th><td>იმავე დღეს</td><td>12 ₾</td></tr>', GR),
                line('  </tbody>'),
                line('</table>'),
                line('</div>', BX),
                line('.table-wrap { overflow-x: auto; }', BX),
            ],
            needs: {
                grid: ['ეს მონაცემია სტრიქონებად და სვეტებად: <table>, caption და th scope.', 'This is data in rows and columns: <table>, caption and th scope.'],
                box: ['overflow-x: auto: ფართო ცხრილი თავის ყუთში სქროლავს, გვერდი კი არ იჭიმება.', 'overflow-x: auto: a wide table scrolls inside its own box, and the page does not stretch.'],
            },
            maybe: {
                responsive: ['ტელეფონზე ცხრილის ბარათებად გადაკეთება შეიძლება, მაგრამ სქროლი საკმარისია.', 'On a phone you could turn rows into cards, but scrolling is enough.'],
            },
            no: {
                flex: ['ცხრილი სვეტებს თვითონ ალაგებს: Flexbox ზედმეტია.', 'A table lines up its own columns: Flexbox is not needed.'],
                semantic: ['caption და th scope ცხრილის საკუთარი სემანტიკაა: ლანდმარკები არ გვჭირდება.', 'caption and th scope are the table’s own semantics: no landmarks are needed.'],
            },
            async run(out, step) {
                const { live, say } = await Lab.reveal(out, step, this, {
                    split: 10,
                    width: 280,
                    css: 'table { border-collapse: collapse; min-width: 340px; font-size: 14px; } caption { text-align: left; font-weight: 700; margin-bottom: 6px; } th, td { padding: 6px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; white-space: nowrap; } thead th { background: #e0f2fe; }',
                    groups: [
                        [0, 9, 'ნამდვილი ცხრილი: caption, სვეტების და სტრიქონების სათაურები. 280px-ზე გვერდს სცდება.', 'A real table: a caption, column and row headers. At 280px it overflows the page.'],
                        [10, 10, 'overflow-x: auto: ცხრილი თავის ყუთში სქროლავს.', 'overflow-x: auto: the table scrolls inside its box.'],
                    ],
                });
                say('🔊 „ექსპრესი, ფასი, 12 ₾“: th scope-ის წყალობით.', '🔊 “Express, price, 12 ₾”: thanks to th scope.');
                const wrap = live.doc.querySelector('.table-wrap');
                for (let x = 0; x <= 80; x += 10) {
                    wrap.scrollLeft = x;
                    await wait(50);
                }
                return null;
            },
        },

        /* ---------- 9. beat a library without !important ---------- */
        {
            id: 'library',
            title: ['ბიბლიოთეკის ღილაკი', 'The library button'],
            story: ['UI ბიბლიოთეკა ღილაკს ნაცრისფრად ხატავს: #app .btn.primary. მისი ფაილის შეცვლა არ შეიძლება, !important-ის ომი კი არ გინდა. ჩვენი ღილაკი ბრენდის ცისფერი უნდა იყოს.', 'A UI library paints the button grey: #app .btn.primary. You may not edit its file, and you do not want an !important war. Our button must be the brand blue.'],
            lines: [
                line('@layer library, brand;', CA),
                line('@layer library {', CA),
                line('  #app .btn.primary { background: gray; }  /* = @import url(ui.css) layer(library) */'),
                line('}'),
                line('@layer brand {', CA),
                line('  .btn { background: #0284c7; }'),
                line('}'),
            ],
            needs: {
                cascade: ['@layer: ბოლო ფენა იგებს, რაც არ უნდა ძლიერი იყოს სელექტორი წინა ფენაში. (1,2,0) (0,1,0)-ს აღარ სჯობს.', '@layer: the later layer wins, however strong the selector in an earlier one. (1,2,0) no longer beats (0,1,0).'],
            },
            maybe: {
                tokens: ['ცისფერი ტოკენით (var(--color-brand)) უკეთესია, მაგრამ კასკადის პრობლემას ეს არ წყვეტს.', 'The blue as a token (var(--color-brand)) is better, but it does not solve the cascade problem.'],
            },
            no: {
                structure: ['ღილაკი უკვე არსებობს: იცვლება მხოლოდ მისი ფერი.', 'The button already exists: only its colour changes.'],
                box: ['ზომა და დაშორება არ იცვლება.', 'Size and spacing do not change.'],
            },
            async run(out, step) {
                const live = livePreview(out, { label: 'შედეგი · Result' });
                const say = Kit.caption(out);
                const base = '.btn { color: white; border: 0; padding: 8px 18px; border-radius: 999px; font: inherit; font-weight: 700; }';
                await live.set('<div id="app"><button class="btn primary" type="button">კალათაში</button></div>');
                await live.css(`${base}\n#app .btn.primary { background: gray; }\n.btn { background: #0284c7; }`);
                say('ფენების გარეშე: ბიბლიოთეკის (1,2,0) ჩვენს (0,1,0)-ს სჯობს. ღილაკი ნაცრისფერია.', 'Without layers: the library’s (1,2,0) beats our (0,1,0). The button is grey.');
                await wait(1600);
                await step([0, 3], 400);
                say('ბიბლიოთეკა საკუთარ, პირველ ფენაში.', 'The library goes into its own, first layer.');
                await wait(600);
                await step([4, 6], 400);
                await live.css(`${base}\n${this.lines.map(l => l.code).join('\n')}`);
                const color = live.win.getComputedStyle(live.doc.querySelector('.btn')).backgroundColor;
                say(`ჩვენი ფენა ბოლოა და იგებს: getComputedStyle → ${color}. არც ერთი !important.`, `Our layer is last and wins: getComputedStyle → ${color}. Not a single !important.`);
                return null;
            },
        },

        /* ---------- 10. a loading skeleton ---------- */
        {
            id: 'skeleton',
            title: ['ჩატვირთვის ჩონჩხი', 'Loading skeleton'],
            story: ['სანამ მცენარეები იტვირთება, ბარათების ადგილას ნაცრისფერი ზოლები უნდა „სუნთქავდეს“. ანიმაცია გლუვი უნდა იყოს სუსტ ტელეფონზეც. ვინც სისტემაში მოძრაობის შემცირება ჩართო, ის უძრავ ზოლებს ნახავს.', 'While the plants load, grey bars must “breathe” where the cards will be. The animation must be smooth even on a weak phone. Whoever turned on reduced motion sees still bars.'],
            lines: [
                line('@keyframes pulse {', MO),
                line('  from { opacity: .45; } to { opacity: 1; }', MO),
                line('}'),
                line('.skeleton {'),
                line('  height: 1rem; border-radius: 6px; background: #e2e8f0;'),
                line('  animation: pulse .9s ease-in-out infinite alternate;', MO),
                line('}'),
                line('@media (prefers-reduced-motion: reduce) {', MO),
                line('  .skeleton { animation: none; }', MO),
                line('}'),
            ],
            needs: {
                motion: ['@keyframes opacity-ით (მხოლოდ Composite, გლუვია) და prefers-reduced-motion: ეს ერთად ანიმაციის თემაა.', '@keyframes on opacity (Composite only, smooth) and prefers-reduced-motion: together that is the motion topic.'],
            },
            maybe: {
                tokens: ['ზოლის ფერი ტოკენით: მუქ თემაზეც სწორი იქნება.', 'The bar colour as a token: it will be right in dark mode too.'],
                box: ['ზოლების ზომა და დაშორება ბარათის ფორმას იმეორებს. სასიამოვნოა, მაგრამ საკმარისია ერთი height.', 'Bar sizes and gaps can mimic the card. Nice, but one height is enough.'],
            },
            no: {
                responsive: ['prefers-reduced-motion media query-ა, მაგრამ ეკრანის ზომას არ ეხება: ის ანიმაციის თემის ნაწილია.', 'prefers-reduced-motion is a media query, but it is not about screen size: it belongs to motion.'],
                grid: ['ზოლები ერთმანეთის ქვეშ ლაგდება, ბადე არ გვჭირდება.', 'The bars stack; no grid is needed.'],
            },
            async run(out, step) {
                const { live, say } = await Lab.reveal(out, step, this, {
                    html: '<div style="display:grid;gap:8px;max-width:260px"><div class="skeleton" style="height:110px"></div><div class="skeleton" style="width:60%"></div><div class="skeleton" style="width:35%"></div></div>',
                    groups: [
                        [0, 2, 'სცენარი: opacity 0.45-დან 1-მდე.', 'The script: opacity from 0.45 to 1.'],
                        [3, 6, 'ზოლები სუნთქავს: infinite alternate.', 'The bars breathe: infinite alternate.'],
                        [7, 9, 'და მათთვის, ვისაც მოძრაობა უჭირს: animation: none.', 'And for those who struggle with motion: animation: none.'],
                    ],
                });
                await wait(1200);
                say('მონაცემი მოვიდა: ზოლები ბარათით იცვლება.', 'The data arrived: the bars give way to the card.');
                await live.css(CARD_CSS + ' .card { max-width: 260px; }');
                await live.set(cardHtml(SHOP[3]));
                return null;
            },
        },

        /* ---------- 11. an article Google can read ---------- */
        {
            id: 'article',
            title: ['სტატია Google-ისთვის', 'An article for Google'],
            story: ['ბლოგ-პოსტი „მონსტერას მოვლა“. Google-ის შედეგებში სწორი სათაური და აღწერა უნდა ჩანდეს, screen reader-მა მთავარ ტექსტზე ერთი ღილაკით უნდა გადახტეს, დესკტოპზე კი სტრიქონი იმდენად გრძელი არ უნდა იყოს, რომ წაკითხვა გაჭირდეს.', 'A blog post, “Monstera care”. Google’s results must show the right title and description, a screen reader must jump to the main text with one key, and on desktop the lines must not be so long that reading gets hard.'],
            lines: [
                line('<title>მონსტერას მოვლა | ფოთლების სანერგე</title>', ST),
                line('<meta name="description" content="მორწყვა, სინათლე და გადარგვა: სრული გზამკვლევი.">', ST),
                line('<main>', SE),
                line('  <article class="post">', SE),
                line('    <h1>მონსტერას მოვლა</h1>', ST),
                line('    <p>მონსტერას გაფანტული სინათლე უყვარს. მორწყე, როცა ნიადაგის ზედა ორი სანტიმეტრი გაშრება…</p>'),
                line('  </article>', SE),
                line('</main>', SE),
                line('.post { max-width: 65ch; margin-inline: auto; }', BX),
            ],
            needs: {
                structure: ['title და meta description Google-ის შედეგია, h1 კი გვერდის მთავარი სათაური.', 'The title and meta description are Google’s result, and h1 is the page’s main heading.'],
                semantic: ['<main> და <article>: screen reader მთავარ ტექსტზე პირდაპირ გადადის, Google კი იცის, სადაა სტატია.', '<main> and <article>: a screen reader jumps straight to the main text, and Google knows where the article is.'],
                box: ['max-width: 65ch: ტექსტის სვეტი წასაკითხად კომფორტული სიგრძისაა, margin-inline: auto კი ცენტრში სვამს.', 'max-width: 65ch keeps the text column a comfortable length, and margin-inline: auto centres it.'],
            },
            maybe: {
                responsive: ['clamp()-ით სათაურის ზომა ეკრანს მიჰყვება. ლამაზია, მაგრამ აუცილებელი არ არის.', 'clamp() lets the heading size follow the screen. Nice, not required.'],
            },
            no: {
                grid: ['ერთი სვეტი ტექსტია: ბადე არ გვჭირდება.', 'It is one column of text: no grid needed.'],
                flex: ['ცენტრში დასაყენებლად margin-inline: auto საკმარისია.', 'margin-inline: auto is enough to centre it.'],
            },
            async run(out, step) {
                const serp = el('div', 'pd-serp', '<b>…</b><small>sanerge.ge › blog</small>');
                out.append(serp);
                const { live, say } = await Lab.reveal(out, step, this, {
                    split: 8,
                    width: 640,
                    css: 'h1 { margin: 0 0 8px; } p { margin: 0; }',
                    groups: [
                        [0, 1, 'title და description: ეს ჩანს Google-ში.', 'The title and description: this is what Google shows.'],
                        [2, 7, 'main და article: რეგიონები და სტატია.', 'main and article: the regions and the article.'],
                        [8, 8, '65ch: სტრიქონი ≈ 65 ასო, ცენტრში.', '65ch: a line of about 65 characters, centred.'],
                    ],
                });
                serp.innerHTML = `<b>${escapeHtml(live.doc.querySelector('title').textContent)}</b><small>sanerge.ge › blog</small><p class="demo-note">${escapeHtml(live.doc.querySelector('meta').content)}</p>`;
                say('Google-ის შედეგი და 🔊 „main, article: მონსტერას მოვლა, სათაური, დონე 1“.', 'The Google result and 🔊 “main, article: Monstera care, heading level 1”.');
                return null;
            },
        },

        /* ---------- 12. the footer ---------- */
        {
            id: 'footer',
            title: ['ფუტერი', 'Footer'],
            story: ['მუქი ფუტერი: ბმულები მარცხნივ, საავტორო ტექსტი მარჯვნივ. ბმულები ფუტერის ღია ფერს უნდა მიჰყვებოდეს, ბრაუზერის ცისფერს კი არა. screen reader-მა ფუტერის ბმულები მთავარი მენიუსგან უნდა გაარჩიოს.', 'A dark footer: links on the left, copyright on the right. The links must follow the footer’s light colour, not the browser’s blue. A screen reader must tell the footer links apart from the main menu.'],
            lines: [
                line('<footer class="footer">', SE),
                line('  <nav aria-label="ფუტერის ბმულები">', SE),
                line('    <a href="/about">ჩვენ შესახებ</a> <a href="/delivery">მიწოდება</a>'),
                line('  </nav>', SE),
                line('  <p>© 2026 სანერგე</p>'),
                line('</footer>', SE),
                line('.footer { display: flex; justify-content: space-between; background: #0f172a; color: #e2e8f0; }', FX),
                line('.footer a { color: inherit; }', CA),
            ],
            needs: {
                semantic: ['<footer> (contentinfo) და მეორე <nav> საკუთარი aria-label-ით: ასე ორი მენიუ ერთმანეთში არ ირევა.', '<footer> (contentinfo) and a second <nav> with its own aria-label: that way two menus do not get mixed up.'],
                flex: ['ბმულები მარცხნივ, ტექსტი მარჯვნივ, ერთ ხაზზე: justify-content: space-between.', 'Links left, text right, one row: justify-content: space-between.'],
                cascade: ['ბრაუზერი a-ს ცისფერს პირდაპირ ანიჭებს და ეს მემკვიდრეობას სჯობს. color: inherit ფუტერის ფერს აბრუნებს.', 'The browser gives a its blue directly, and that beats inheritance. color: inherit brings back the footer’s colour.'],
            },
            maybe: {
                tokens: ['ფუტერის ფერები ტოკენებით: კარგი ჩვევაა.', 'Footer colours as tokens: a good habit.'],
            },
            no: {
                grid: ['ერთი ხაზია: Flexbox საკმარისია.', 'It is one row: Flexbox is enough.'],
                structure: ['ბმულები უკვე სწორია: href აქვს.', 'The links are already right: they have an href.'],
            },
            async run(out, step) {
                const { say } = await Lab.reveal(out, step, this, {
                    split: 6,
                    css: '.footer { padding: 12px 16px; border-radius: 10px; align-items: center; } .footer nav { display: flex; gap: 14px; } .footer p { margin: 0; }',
                    groups: [
                        [0, 5, 'სემანტიკური ფუტერი მეორე nav-ით.', 'A semantic footer with a second nav.'],
                        [6, 6, 'Flexbox და მუქი ფონი. ბმულები კი ჯერ ბრაუზერის ცისფერია: ძნელი წასაკითხი.', 'Flexbox and a dark background. The links are still the browser’s blue: hard to read.'],
                        [7, 7, 'color: inherit: ბმულები ფუტერის ფერს მიჰყვება.', 'color: inherit: the links follow the footer’s colour.'],
                    ],
                });
                say('🔊 რეგიონები: „navigation, ფუტერის ბმულები“ და „contentinfo“.', '🔊 Regions: “navigation, footer links” and “contentinfo”.');
                return null;
            },
        },

        /* ---------- 13. a search box ---------- */
        {
            id: 'search',
            title: ['ძებნის ველი', 'Search box'],
            story: ['ჰედერში მცენარის ძებნის ველია. დიზაინში წარწერა არ ჩანს, მაგრამ screen reader-მა ველის სახელი უნდა თქვას. Enter-ზე ძებნა უნდა დაიწყოს.', 'The header has a plant search box. The design shows no label, but a screen reader must say the field’s name. Enter must start the search.'],
            lines: [
                line('<form role="search" action="/search">', FO),
                line('  <label for="q" class="visually-hidden">მცენარის ძებნა</label>', FO),
                line('  <input id="q" name="q" type="search" placeholder="მაგ. ფიკუსი">', FO),
                line('  <button type="submit">ძებნა</button>', ST),
                line('</form>', FO),
                line('.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }', FO),
            ],
            needs: {
                forms: ['form role="search", type="search" და label: ვიზუალურად დამალული, მაგრამ screen reader-ისთვის არსებული. placeholder label-ს ვერ ცვლის.', 'form role="search", type="search" and a label: hidden visually but there for screen readers. A placeholder cannot replace a label.'],
                structure: ['გაგზავნის ნამდვილი <button>: Enter და კლავიატურა თვითონ მუშაობს.', 'A real <button> to submit: Enter and the keyboard just work.'],
            },
            maybe: {
                flex: ['ველი და ღილაკი ერთ ხაზზე display: flex-ით. ლამაზია, მაგრამ inline ელემენტები ისედაც ერთ ხაზზეა.', 'The field and button in one row with display: flex. Nice, but inline elements already sit in one row.'],
            },
            no: {
                semantic: ['role="search" ფორმის ARIA-ა, ახალი ლანდმარკის ელემენტი არ გვჭირდება.', 'role="search" is ARIA on the form; we need no new landmark element.'],
                motion: ['არაფერი მოძრაობს.', 'Nothing moves.'],
            },
            async run(out, step) {
                const { live, say } = await Lab.reveal(out, step, this, {
                    split: 5,
                    css: 'input { padding: 8px 10px; border: 2px solid #cbd5e1; border-radius: 8px; font: inherit; } button { padding: 8px 14px; border: 0; border-radius: 8px; background: #0369a1; color: #fff; font: inherit; } input:focus-visible { outline: 3px solid #f59e0b; }',
                    groups: [
                        [0, 4, 'ფორმა ჩანს, მაგრამ წარწერა „მცენარის ძებნა“ დიზაინს არღვევს.', 'The form shows, but the “Search plants” label breaks the design.'],
                        [5, 5, 'visually-hidden: თვალისთვის დამალულია, screen reader-ისთვის კი არა (display: none ორივესგან მალავს).', 'visually-hidden: hidden from eyes, not from screen readers (display: none hides it from both).'],
                    ],
                });
                live.doc.getElementById('q').focus();
                say('🔊 „მცენარის ძებნა, საძიებო ველი, ძებნის რეგიონი“.', '🔊 “Search plants, search field, search region”.');
                return null;
            },
        },

        /* ---------- 14. a rebrand ---------- */
        {
            id: 'rebrand',
            title: ['რებრენდინგი', 'Rebrand'],
            story: ['მარკეტინგმა ბრენდის ფერი ცისფრიდან მწვანეზე შეცვალა. ის 40 ადგილასაა: ღილაკები, ფასები, ბმულები. ცვლილება ერთ ხაზში უნდა მოხდეს, hover-ის მუქი ელფერი კი თვითონ უნდა გამოითვალოს.', 'Marketing moved the brand colour from blue to green. It is in 40 places: buttons, prices, links. The change must take one line, and the darker hover shade must work itself out.'],
            lines: [
                line(':root { --color-brand: #16a34a; }', TK),
                line('.btn { background: var(--color-brand); }', TK),
                line('.btn:hover { background: color-mix(in oklch, var(--color-brand), black 15%); }', TK),
                line('.price, a { color: var(--color-brand); }', TK),
            ],
            needs: {
                tokens: ['ერთი სემანტიკური ტოკენი ყველა ადგილისთვის, hover კი color-mix()-ით მისგანვე: ცვლილება ერთი ხაზია.', 'One semantic token for every place, and the hover made from it with color-mix(): the change is one line.'],
            },
            maybe: {},
            no: {
                cascade: ['წესები ერთმანეთს არ ეჯიბრება: ეს სპეციფიკურობის საკითხი არ არის.', 'No rules compete: this is not a specificity question.'],
                motion: ['hover-ზე ფერის გლუვი გადასვლა სასიამოვნოა, მაგრამ ამოცანა ფერზეა, არა მოძრაობაზე.', 'A smooth colour change on hover is nice, but the task is about colour, not motion.'],
            },
            async run(out, step) {
                const { live, say } = await Lab.reveal(out, step, this, {
                    html: '<p>მონსტერა <span class="price">45 ₾</span> · <a href="#">დეტალურად</a></p><button class="btn" type="button">კალათაში</button>',
                    css: '.btn { color: white; border: 0; padding: 8px 16px; border-radius: 999px; font: inherit; }',
                    groups: [[0, 3, 'ყველა ადგილი ერთ ტოკენს იყენებს.', 'Every place uses one token.']],
                });
                const base = live.doc.getElementById('live').textContent;
                await wait(800);
                await live.css(base.replace('#16a34a', '#0284c7'));
                say('ერთი ხაზი: --color-brand: #0284c7. ღილაკი, ფასი და ბმული ერთად შეიცვალა.', 'One line: --color-brand: #0284c7. The button, price and link changed together.');
                await wait(1400);
                await live.css(base);
                say('და უკან მწვანეზე. hover-ის ელფერს color-mix() თვითონ ითვლის.', 'And back to green. color-mix() works out the hover shade itself.');
                return null;
            },
        },
    ];
})();

const SRCSET_HERO = [[480, 'hero-480.webp'], [960, 'hero-960.webp'], [1600, 'hero-1600.webp']];
