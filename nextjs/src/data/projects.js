'use strict';

/* =========================================================
   PROJECTS — data for the fifth level: a real task, and the topics it needs.

   The student reads a task ("a mobile app needs the plant list") and switches on the
   topics that solving it takes. Every text is a [Georgian, English] pair.

   lines   the smallest honest solution, one entry per line, each tagged with the
           topics that line uses. The answer key comes from here: a topic is NEEDED
           when a line of the smallest solution cannot do without it.
   needs   topic → why it is needed (the same topics the lines use)
   maybe   topic → a good extra that is NOT required. Switching it on or off costs nothing.
   no      topic → why NOT, for the ones a student is tempted by; the rest get NO_BECAUSE
   run     async (out, step) → the code runs in slow motion: step(i) lights line i
           (step([a, b]) lights several). It may return a [ka, en] note for the student.

   Keep it that way when adding a task: each topic should be needed in a few tasks and
   clearly unneeded in others, or the switches stop teaching anything.
   Next.js note: every component is a Server Component by default, so "server" is only
   needed when the solution really has a "use client" boundary.
   The demo helpers (Kit) are in shared/src/project-kit.js.
   ========================================================= */

/** The question each topic answers: the questions to ask while reading a task. */
const PROJECT_ASKS = {
    rendering: ['Google-მა გვერდი უნდა ნახოს, ან გვერდი სწრაფად უნდა იხსნებოდეს?', 'Must Google see the page, or must it open fast?'],
    routing: ['გვერდს საკუთარი მისამართი სჭირდება, ან მისამართში ცვლადი ნაწილია?', 'Does the page need an address of its own, or a variable part in it?'],
    server: ['რამე ბრაუზერში უნდა იმუშაოს: ღილაკი, state, ივენთი?', 'Must something run in the browser: a button, state, an event?'],
    data: ['გვერდი მონაცემს ელოდება, ან ნელმა ნაწილმა დანარჩენი არ უნდა შეაჩეროს?', 'Does the page wait for data, or must a slow part not hold up the rest?'],
    cache: ['ერთი და იგივე შედეგი ბევრჯერ გვჭირდება და იშვიათად იცვლება?', 'Do we need the same result many times, and does it rarely change?'],
    actions: ['მომხმარებელი ფორმით ან ღილაკით სერვერზე რამეს ცვლის?', 'Does the user change something on the server with a form or a button?'],
    api: ['გარე პროგრამა (აპი, სერვისი) უნდა დაგვიკავშირდეს HTTP-ით?', 'Must an outside program (an app, a service) reach us over HTTP?'],
    db: ['მონაცემი უნდა შეინახოს და მერე ვიპოვოთ?', 'Must data be stored and found again?'],
    auth: ['უნდა ვიცოდეთ, ვინ არის მომხმარებელი და რა შეუძლია?', 'Must we know who the user is and what they may do?'],
};

/** Why a topic is not needed, when a task has nothing more specific to say. */
const NO_BECAUSE = {
    rendering: ['რენდერის განსაკუთრებული მოთხოვნა არ არის: ნაგულისხმევი საკმარისია.', 'There is no special rendering need: the default is enough.'],
    routing: ['ახალი მისამართი ან დინამიური სეგმენტი არ გვჭირდება.', 'We need no new address and no dynamic segment.'],
    server: ['ბრაუზერში მუშაობას არაფერი ითხოვს. ყველა კომპონენტი ნაგულისხმევად Server Component-ია და "use client" არ გვჭირდება.', 'Nothing has to run in the browser. Every component is a Server Component by default, so "use client" is not needed.'],
    data: ['მონაცემის დალოდება ან ნაწილ-ნაწილ ჩვენება ამ ამოცანაში არ არის.', 'There is no waiting for data and no showing it in parts here.'],
    cache: ['შედეგი ყოველ ჯერზე ახალია ან ისე იშვიათად საჭირო, რომ ქეში ზედმეტია.', 'The result is fresh every time, or needed so rarely that a cache is overkill.'],
    actions: ['მომხმარებელი სერვერზე არაფერს ცვლის.', 'The user changes nothing on the server.'],
    api: ['ჩვენს გვერდებს გარე პროგრამა არ იძახებს: HTTP endpoint არ გვჭირდება.', 'No outside program calls us, so we need no HTTP endpoint.'],
    db: ['არაფერი უნდა შეინახოს ან ვიპოვოთ.', 'Nothing has to be stored or found.'],
    auth: ['ყველასთვის ერთნაირია: არ ვეკითხებით, ვინ არის მომხმარებელი.', 'It is the same for everyone: we never ask who the user is.'],
};

const PROJECTS = (() => {
    const RE = 'rendering', RO = 'routing', SV = 'server', DA = 'data', CA = 'cache', AC = 'actions', AP = 'api', DB = 'db', AU = 'auth';
    const line = (code, ...topics) => ({ code, topics });
    const { el, wait, server, caption, press, bump } = Kit;

    return [
        /* ---------- 1. a page and a title ---------- */
        {
            id: 'about',
            title: ['ჩვენ შესახებ გვერდი', 'About page'],
            story: ['საიტს უნდა ჰქონდეს გვერდი მისამართით /about. Google-ის შედეგებში მას სათაური „ჩვენ შესახებ | ფოთლების სანერგე“ უნდა ეწეროს.', 'The site needs a page at /about. In Google’s results its title must read “About us | Leaf Nursery”.'],
            lines: [
                line('// app/about/page.tsx', RO),
                line('export const metadata = {', RE),
                line("  title: 'ჩვენ შესახებ | ფოთლების სანერგე',", RE),
                line('};', RE),
                line('export default function AboutPage() {', RO),
                line('  return <h1>ჩვენ შესახებ</h1>;'),
                line('}'),
            ],
            needs: {
                routing: ['ფოლდერი app/about და მასში page.tsx თვითონ ქმნის მისამართს /about. ფაილების ადგილი არის მარშრუტი.', 'The folder app/about with a page.tsx creates the address /about by itself. Where the files sit is the route.'],
                rendering: ['Google-მა სათაური მზა HTML-ში უნდა ნახოს. metadata სერვერზე ჩაიწერება <head>-ში, ბრაუზერამდე.', 'Google must find the title in ready HTML. metadata is written into <head> on the server, before the browser gets anything.'],
            },
            maybe: {},
            no: {
                server: ['ეს უბრალო ტექსტია, ივენთი ან state არ არის: ნაგულისხმევი Server Component საკმარისია.', 'It is plain text with no events or state: the default Server Component is enough.'],
                db: ['გვერდის ტექსტი კოდშია, ბაზას არავინ ეკითხება.', 'The text is in the code; no database is asked.'],
            },
            async run(out, step) {
                const tree = el('pre', 'pd-tree-files', 'app/\n└─ page.tsx          → /');
                out.append(tree);
                const br = Kit.browser(out, '/');
                br.page.innerHTML = '<h4>მთავარი</h4>';
                const say = caption(out);

                say('ახალი ფოლდერი და ფაილი: app/about/page.tsx.', 'A new folder and file: app/about/page.tsx.');
                await step(0);
                tree.innerHTML = 'app/\n├─ page.tsx          → /\n<span class="is-new">└─ about/page.tsx    → /about</span>';
                await wait(500);
                await step([4, 5]);
                br.go('/about');
                br.page.innerHTML = '<h4>ჩვენ შესახებ</h4>';
                bump(br.page);
                say('მისამართი /about ახლა არსებობს: არც ბმული, არც რეგისტრაცია საჭირო არ იყო.', 'The address /about exists now: no registration or wiring was needed.');
                await wait(900);
                say('სერვერი HTML-ს აგებს და metadata-ს <head>-ში წერს, Google კი ამ სათაურს კითხულობს.', 'The server builds the HTML and writes metadata into <head>, and Google reads that title.');
                await step([1, 3]);
                out.append(el('div', 'pd-serp', '<b>ჩვენ შესახებ | ფოთლების სანერგე</b><small>sanerge.ge › about</small>'));
                return null;
            },
        },

        /* ---------- 2. one button needs the browser ---------- */
        {
            id: 'like',
            title: ['მოწონების ღილაკი', 'Like button'],
            story: ['მცენარის გვერდზე ღილაკია გულით და რიცხვით. ყოველ დაჭერაზე რიცხვი 1-ით უნდა გაიზარდოს. გვერდის დანარჩენი ნაწილი სერვერზე რჩება.', 'A plant page has a button with a heart and a number. Each click must raise the number by 1. The rest of the page stays on the server.'],
            lines: [
                line('// app/plants/[slug]/like-button.tsx'),
                line("'use client';", SV),
                line('export function LikeButton() {'),
                line('  const [likes, setLikes] = useState(0);', SV),
                line('  return (', ),
                line('    <button onClick={() => setLikes(likes + 1)}>', SV),
                line('      ♥ {likes}', SV),
                line('    </button>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                server: ['onClick და useState მხოლოდ ბრაუზერში მუშაობს: Server Component ივენთს ვერ მოისმენს. "use client" ამ ღილაკს ბრაუზერში გაუშვებს, გვერდი კი სერვერზე დარჩება.', 'onClick and useState only work in the browser: a Server Component cannot listen to an event. "use client" runs this button in the browser while the page stays on the server.'],
            },
            maybe: {},
            no: {
                routing: ['ღილაკი ისედაც არსებული გვერდის ნაწილია: ახალი მისამართი არ გვჭირდება.', 'The button is part of a page that already exists: no new address is needed.'],
                data: ['რიცხვი ბრაუზერში იცვლება, სერვერიდან არაფერი იკითხება.', 'The number changes in the browser; nothing is read from the server.'],
                actions: ['რიცხვი მხოლოდ ეკრანზე ინახება. სერვერზე არაფერი იცვლება.', 'The number lives on screen only. Nothing changes on the server.'],
            },
            async run(out, step) {
                const server_ = el('div', '', '<h5>Server</h5><code>&lt;button&gt;♥ 0&lt;/button&gt;</code><p class="demo-note">JS ბრაუზერში: 0 kB</p>');
                const browser_ = el('div', '', '<h5>Browser</h5>');
                const pair = el('div', 'pd-pair');
                pair.append(server_, browser_);
                out.append(pair);
                const say = caption(out);
                const note = server_.querySelector('p');
                const btn = el('button', 'btn btn--primary', '♥ 0');
                browser_.append(btn);
                btn.disabled = true;

                say('სერვერმა გვერდი HTML-ად ააწყო, ღილაკი კი ჯერ არ „ცოცხლობს“.', 'The server built the page as HTML; the button is not alive yet.');
                await step([0, 2]);
                await wait(500);
                say('"use client": ამ ერთი ღილაკის კოდი ბრაუზერშიც მიდის და ის ცოცხლდება.', '"use client": the code of this one button also goes to the browser, and it comes alive.');
                await step(1);
                note.textContent = 'JS ბრაუზერში: ≈ 1 kB (მხოლოდ ღილაკი)';
                bump(note);
                btn.disabled = false;
                let likes = 0;
                for (let i = 0; i < 3; i++) {
                    await press(btn);
                    await step([3, 5]);
                    likes++;
                    btn.textContent = `♥ ${likes}`;
                    await step(6);
                }
                btn.addEventListener('click', () => { likes++; btn.textContent = `♥ ${likes}`; });
                return ['დანარჩენი გვერდი ბრაუზერს JS-ს არ აზიანებს. ახლა შენ სცადე ღილაკი.', 'The rest of the page costs the browser no JS. Now you try the button.'];
            },
        },

        /* ---------- 3. a dynamic page from a database ---------- */
        {
            id: 'plant',
            title: ['მცენარის გვერდი', 'Plant page'],
            story: ['მისამართზე /plants/monstera უნდა გაიხსნას მონსტერას გვერდი ბაზიდან: სახელი და ფასი. თუ ასეთი მცენარე არ არსებობს, 404 უნდა გამოჩნდეს.', 'The address /plants/monstera must open the monstera page from the database: its name and price. If there is no such plant, a 404 must show.'],
            lines: [
                line('// app/plants/[slug]/page.tsx', RO),
                line('export default async function PlantPage({ params }: Props) {', RO, DA),
                line('  const { slug } = await params;', RO),
                line('  const plant = await db.query.plants.findFirst({', DB, DA),
                line('    where: eq(plants.slug, slug),', DB),
                line('  });'),
                line('  if (!plant) notFound();', RO),
                line('  return <h1>{plant.name}: {plant.price} ₾</h1>;'),
                line('}'),
            ],
            needs: {
                routing: ['[slug] ფოლდერი მისამართის ცვლად ნაწილს იჭერს: /plants/monstera და /plants/ficus ერთსა და იმავე ფაილს ხსნის. notFound() კი 404-ს აჩვენებს.', 'A [slug] folder catches the variable part of the address: /plants/monstera and /plants/ficus open the same file. notFound() shows the 404.'],
                db: ['მცენარე ბაზაშია: findFirst slug-ით პოულობს ერთ ჩანაწერს.', 'The plant is in the database: findFirst finds one row by slug.'],
                data: ['გვერდი async-ია და await-ით დაელოდება ბაზის პასუხს, სანამ HTML-ს ააწყობს. useEffect არ გვჭირდება.', 'The page is async and awaits the database’s answer before building the HTML. No useEffect is needed.'],
            },
            maybe: {
                rendering: ['generateMetadata-თი ყოველი მცენარის გვერდს საკუთარი სათაური Google-ისთვის ექნებოდა. კარგი დამატებაა, ამოცანა ამას არ ითხოვს.', 'generateMetadata could give each plant page its own title for Google. A nice extra, but the task does not ask for it.'],
                cache: ['თუ ფასი იშვიათად იცვლება, მცენარის გვერდს ქეშირება დაეხმარებოდა. არჩევითია.', 'If prices rarely change, caching the plant page would help. Optional.'],
            },
            no: {
                server: ['გვერდს ბრაუზერში რამე არ სჭირდება: ნაგულისხმევი Server Component ბაზასთან პირდაპირ მუშაობს.', 'The page needs nothing in the browser: the default Server Component talks to the database directly.'],
                actions: ['მომხმარებელი არაფერს ცვლის, მხოლოდ კითხულობს.', 'The user changes nothing, only reads.'],
                auth: ['ეს გვერდი ყველასთვის ღიაა.', 'This page is open to everyone.'],
            },
            async run(out, step) {
                const t = Kit.table(['slug', 'name', 'price'], [['ficus', 'ფიკუსი', 24], ['monstera', 'მონსტერა', 38], ['aloe', 'ალოე', 12]]);
                out.append(t.root);
                const br = Kit.browser(out, '/plants/monstera');
                const say = caption(out);

                for (const [slug, ok] of [['monstera', true], ['cactus', false]]) {
                    br.go(`/plants/${slug}`);
                    say(`მისამართი /plants/${slug}: Next.js ფაილ [slug]/page.tsx-ს ირჩევს.`, `The address /plants/${slug}: Next.js picks the file [slug]/page.tsx.`);
                    await step([0, 2]);
                    say('await: გვერდი ბაზის პასუხს ელოდება.', 'await: the page waits for the database’s answer.');
                    await step([3, 5]);
                    t.mark(slug === 'monstera' ? 1 : -1);
                    await wait(500);
                    await step(6);
                    br.page.innerHTML = ok ? '<h4>მონსტერა: 38 ₾</h4>' : '<h4>404</h4><p class="demo-note">ასეთი გვერდი არ არსებობს.</p>';
                    bump(br.page);
                    if (ok) await step(7);
                    await wait(800);
                }
                return null;
            },
        },

        /* ---------- 4. a slow part must not hold back the page ---------- */
        {
            id: 'stock',
            title: ['ნელი შეფასებები', 'Slow reviews'],
            story: ['მცენარის გვერდზე სახელი და მარაგი სწრაფად იკითხება (300 და 500 ms), შეფასებები კი ნელა (1,5 წმ). გვერდი ორივე სწრაფი მონაცემით ერთ-ერთის მერე არ უნდა გაჩერდეს, შეფასებებს არც უნდა დაელოდოს.', 'On a plant page the name and the stock load fast (300 and 500 ms), while reviews are slow (1.5 s). The page must not wait for one fast value after the other, and must not wait for the reviews at all.'],
            lines: [
                line('export default async function PlantPage({ params }: Props) {', DA),
                line('  const { slug } = await params;'),
                line('  const [plant, stock] = await Promise.all([', DA),
                line('    getPlant(slug),', DA),
                line('    getStock(slug),', DA),
                line('  ]);'),
                line('  return ('),
                line('    <article>'),
                line('      <h1>{plant.name}: {stock} ცალი</h1>'),
                line('      <Suspense fallback={<p>შეფასებები იტვირთება...</p>}>', DA),
                line('        <Reviews slug={slug} />', DA),
                line('      </Suspense>'),
                line('    </article>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                data: ['Promise.all ორ სწრაფ მოთხოვნას ერთდროულად უშვებს (500 ms და არა 800), Suspense კი ნელ შეფასებებს გვერდისგან ცალკე „ნაკადად“ გამოაქვს: დანარჩენი მაშინვე ჩანს, შეფასებები მერე ემატება.', 'Promise.all starts both fast requests at once (500 ms instead of 800), and Suspense lets the slow reviews arrive as a separate stream: the rest shows at once and the reviews join later.'],
            },
            maybe: {
                rendering: ['streaming სერვერული რენდერის ნაწილია, მაგრამ აქ ყველაფერს data-ს თემა აკეთებს.', 'Streaming is a part of server rendering, but here the data topic does all of it.'],
            },
            no: {
                routing: ['გვერდი უკვე არსებობს, ახალი მისამართი არ გვჭირდება.', 'The page already exists; no new address is needed.'],
                server: ['ბრაუზერში არაფერი უნდა იმუშაოს: Suspense სერვერზეც მუშაობს.', 'Nothing has to run in the browser: Suspense works on the server too.'],
                cache: ['ამოცანა სიჩქარეზეა ერთი ჩატვირთვისას, ქეშზე კი არა.', 'The task is about the speed of one load, not about a cache.'],
            },
            async run(out, step) {
                const lane = el('div', 'pd-lane', [['getPlant', 300], ['getStock', 500], ['Reviews', 1500]].map(([n, ms]) => `<div class="pd-lane__row"><span>${n}</span><span class="pd-lane__bar"><i style="transition-duration:${ms}ms"></i></span><output>${ms} ms</output></div>`).join(''));
                const page = el('div', 'pd-page', '<i class="pd-note">ცარიელი გვერდი · empty page</i>');
                out.append(lane, page);
                const say = caption(out);
                const bars = [...lane.querySelectorAll('.pd-lane__bar i')];

                say('Promise.all ორივე სწრაფ მოთხოვნას ერთდროულად უშვებს.', 'Promise.all starts both fast requests at the same time.');
                await step([2, 4]);
                bars[0].style.width = '100%';
                bars[1].style.width = '100%';
                await wait(560);
                say('500 ms: ორივე მზადაა, გვერდი უკვე ჩანს. შეფასებებისთვის ადგილია და სიტყვა „იტვირთება“.', '500 ms: both are ready and the page already shows. The reviews have a spot with the word “loading”.');
                await step([8, 9]);
                page.innerHTML = '<h4>მონსტერა: 14 ცალი</h4><p class="demo-note">შეფასებები იტვირთება...</p>';
                bump(page);
                bars[2].style.width = '100%';
                await wait(1500);
                say('1,5 წმ: შეფასებები სერვერიდან „ჩამოიწია“ და ჩაჯდა, გვერდი არ გადატვირთულა.', '1.5 s: the reviews streamed in and slotted in; the page never reloaded.');
                await step(10);
                page.innerHTML = '<h4>მონსტერა: 14 ცალი</h4><ul class="pd-list"><li>★★★★★ ლამაზია</li><li>★★★★☆ სწრაფად მოვიდა</li></ul>';
                bump(page);
                return null;
            },
        },

        /* ---------- 5. cache a heavy query ---------- */
        {
            id: 'prices',
            title: ['ფასების სია', 'Price list'],
            story: ['ფასების გვერდი ბაზას ყოველ ვიზიტზე არ უნდა სცემდეს: ფასები საათში ერთხელ იცვლება. გვერდი ბევრმა ადამიანმა იცის.', 'The price page must not hit the database on every visit: prices change once an hour. Many people visit the page.'],
            lines: [
                line('// lib/plants.ts'),
                line('export async function getPlants() {'),
                line("  'use cache';", CA),
                line("  cacheLife('hours');", CA),
                line('  return db.select().from(plants);', DB),
                line('}'),
            ],
            needs: {
                cache: ['Next.js 16-ში ქეში ნაგულისხმევად გამორთულია. "use cache" შედეგს ინახავს, cacheLife კი ამბობს, რამდენ ხანს: ასე ბაზა საათში ერთხელ ითხოვება და არა ყოველ ვიზიტზე.', 'In Next.js 16 caching is off by default. "use cache" stores the result and cacheLife says for how long: the database is asked once an hour, not on every visit.'],
                db: ['ფასები ბაზაშია: db.select() მათ იღებს.', 'The prices are in the database: db.select() reads them.'],
            },
            maybe: {
                data: ['გვერდი await-ით დაელოდება getPlants()-ს, ეს ჩვეულებრივი async კომპონენტია. ცალკე თემად აქ არ ითვლება.', 'The page awaits getPlants(): an ordinary async component. It does not count as a topic of its own here.'],
            },
            no: {
                actions: ['ფასებს მხოლოდ ვკითხულობთ, ფორმა არ არის.', 'We only read the prices; there is no form.'],
                auth: ['ფასები ყველასთვის ერთნაირია, საჯარო მონაცემია: ამიტომ ქეშიც შეიძლება.', 'The prices are the same for everyone, public data: that is why a cache is safe.'],
                api: ['გვერდს ჩვენი კოდი იძახებს, გარე პროგრამა არ არის.', 'Our own code calls it; there is no outside program.'],
            },
            async run(out, step) {
                const wire = Kit.wire(out);
                const say = caption(out);
                await step([1, 3]);
                say('პირველი ვიზიტორი: ქეში ცარიელია, ამიტომ ბაზას ვეკითხებით.', 'The first visitor: the cache is empty, so we ask the database.');
                await wire.send('ანა', 'Server', 'GET /prices');
                await step(4);
                await wire.send('Server', 'DB', 'SELECT * FROM plants');
                await wire.send('DB', 'Server', '12 rows');
                await wire.note('"use cache": შედეგი ინახება 1 საათით · stored for 1 hour');
                await wire.send('Server', 'ანა', 'HTML (12 ფასი)');
                await wait(500);
                say('შემდეგი 1000 ვიზიტორი: ბაზა არც კი იგებს.', 'The next 1000 visitors: the database never even hears of them.');
                for (const who of ['ლევანი', 'მარიამი', 'გიორგი']) {
                    await step(2);
                    await wire.send(who, 'Server', 'GET /prices', 200);
                    await wire.note('ქეშიდან · from the cache (DB: 0 მოთხოვნა)', 200);
                }
                return null;
            },
        },

        /* ---------- 6. a form with server-side validation ---------- */
        {
            id: 'contact',
            title: ['შეტყობინების ფორმა', 'Contact form'],
            story: ['ფორმაში უნდა დაიწეროს შეტყობინება (მინიმუმ 5 სიმბოლო) და გაიგზავნოს. შემოწმება სერვერზე უნდა მოხდეს, შეცდომა ველის ქვეშ გამოჩნდეს, სწორი შეტყობინება კი ბაზაში შეინახოს.', 'A form takes a message (at least 5 characters) and sends it. The check must happen on the server, an error must show under the field, and a valid message must be saved in the database.'],
            lines: [
                line('// app/contact/actions.ts'),
                line("'use server';", AC),
                line("const Schema = z.object({ message: z.string().min(5, 'მინიმუმ 5 სიმბოლო') });", AC),
                line('export async function send(prev: State, formData: FormData) {', AC),
                line('  const parsed = Schema.safeParse(Object.fromEntries(formData));', AC),
                line('  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };', AC),
                line('  await db.insert(messages).values(parsed.data);', DB),
                line('  return { ok: true };'),
                line('}'),
                line(''),
                line('// app/contact/form.tsx'),
                line("'use client';", SV),
                line('export function ContactForm() {'),
                line('  const [state, action] = useActionState(send, {});', AC, SV),
                line('  return ('),
                line('    <form action={action}>', AC),
                line('      <textarea name="message" />'),
                line('      <p>{state.errors?.message}</p>'),
                line('      <button>გაგზავნა</button>'),
                line('    </form>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                actions: ['Server Action ფორმიდან პირდაპირ სერვერზე სრულდება: შემოწმებაც იქ ხდება, ბრაუზერს ვერ გააცურებ. ცალკე API route-ის აწყობა არ გვჭირდება.', 'A Server Action runs on the server straight from the form: the check happens there and cannot be bypassed in the browser. No separate API route is needed.'],
                db: ['სწორი შეტყობინება ბაზაში უნდა შეინახოს: db.insert.', 'A valid message must be saved in the database: db.insert.'],
                server: ['შეცდომის ჩასაწერად useActionState ჰუკი გვჭირდება, ჰუკი კი მხოლოდ Client Component-შია შესაძლებელი: ამიტომ ფორმაზე "use client" წერია.', 'To show the error we need the useActionState hook, and hooks only work in a Client Component: that is why the form has "use client".'],
            },
            maybe: {
                auth: ['თუ შეტყობინებას მხოლოდ შესული მომხმარებელი უნდა აგზავნიდეს, Action-ში სესიის შემოწმება დაგვჭირდებოდა. ამ ამოცანაში ფორმა ყველასთვის ღიაა.', 'If only a signed-in user may send a message, the Action would need a session check. In this task the form is open to everyone.'],
            },
            no: {
                api: ['ფორმა ჩვენსავე გვერდზეა: Server Action-ი HTTP endpoint-ის ხელით აწყობას ცვლის.', 'The form is on our own page: the Server Action replaces building an HTTP endpoint by hand.'],
                cache: ['თითოეული შეტყობინება ახალია: ქეშში ჩასადები არაფერია.', 'Every message is new: nothing to put in a cache.'],
            },
            async run(out, step) {
                const wrap = el('div', 'pd-form');
                const box = Kit.input('შეტყობინება');
                const err = el('p', 'pd-error');
                const btn = el('button', 'btn btn--primary', 'გაგზავნა');
                wrap.append(box.box, err, btn);
                out.append(wrap);
                const wire = Kit.wire(out);
                const say = caption(out);

                await step([11, 13]);
                say('მომხმარებელი ძალიან მოკლეს წერს და აგზავნის.', 'The user writes something too short and sends it.');
                await box.type('hi');
                await press(btn);
                await step(15);
                await wire.send('Browser', 'Server', 'send(formData)');
                await step([4, 5]);
                await wire.send('Server', 'Browser', '{ errors: "მინიმუმ 5 სიმბოლო" }');
                err.textContent = 'მინიმუმ 5 სიმბოლო';
                bump(err);
                await step(17);
                await wait(800);
                say('გამოსწორებული შეტყობინება: შემოწმება გავიდა და ჩანაწერი ბაზაში იწერება.', 'The corrected message: the check passes and a row is written to the database.');
                await box.type('გამარჯობა!');
                await press(btn);
                await wire.send('Browser', 'Server', 'send(formData)');
                await step(6);
                await wire.send('Server', 'DB', 'INSERT INTO messages');
                await step(7);
                err.textContent = '';
                btn.textContent = '✓ გაიგზავნა';
                return null;
            },
        },

        /* ---------- 7. a JSON endpoint for another program ---------- */
        {
            id: 'plants-api',
            title: ['მობილური აპის API', 'API for a mobile app'],
            story: ['ჩვენს მობილურ აპს მცენარეების სია JSON-ად სჭირდება მისამართზე /api/plants, ახალი მცენარის დამატებაც უნდა შეეძლოს. არასწორი მონაცემისას 400 უნდა დაბრუნდეს.', 'Our mobile app needs the list of plants as JSON at /api/plants and must be able to add a plant. Invalid data must return 400.'],
            lines: [
                line('// app/api/plants/route.ts', AP),
                line('export async function GET() {', AP),
                line('  const items = await db.select().from(plants);', DB),
                line('  return Response.json(items);', AP),
                line('}'),
                line(''),
                line('export async function POST(request: Request) {', AP),
                line('  const parsed = PlantSchema.safeParse(await request.json());', AP),
                line('  if (!parsed.success) {'),
                line("    return Response.json({ error: 'არასწორი მონაცემი' }, { status: 400 });", AP),
                line('  }'),
                line('  const [plant] = await db.insert(plants).values(parsed.data).returning();', DB),
                line('  return Response.json(plant, { status: 201 });', AP),
                line('}'),
            ],
            needs: {
                api: ['მობილური აპი ჩვენს გვერდებს არ ხსნის: მას HTTP მისამართი და JSON სჭირდება. route.ts ფაილის GET და POST ფუნქციები სწორედ ამას აკეთებს, სტატუსებითაც (200, 201, 400).', 'The mobile app does not open our pages: it needs an HTTP address and JSON. The GET and POST functions of route.ts do exactly that, with the right statuses (200, 201, 400).'],
                db: ['სია ბაზიდან მოდის, ახალი მცენარე კი ბაზაში იწერება.', 'The list comes from the database, and a new plant is written to it.'],
            },
            maybe: {
                auth: ['თუ მცენარეების დამატება მხოლოდ თანამშრომელს უნდა შეეძლოს, POST-ში გასაღების ან სესიის შემოწმება გვჭირდება. ამ ამოცანაში ამას არავინ ითხოვს.', 'If only staff may add plants, POST needs a key or session check. This task does not ask for it.'],
            },
            no: {
                actions: ['Server Action ჩვენი გვერდის ფორმისთვისაა. მობილური აპი ფუნქციას ვერ გამოიძახებს, მას მისამართი სჭირდება.', 'A Server Action is for a form on our own page. A mobile app cannot call a function; it needs an address.'],
                rendering: ['აქ HTML არ იქმნება, მხოლოდ JSON ბრუნდება.', 'No HTML is made here, only JSON is returned.'],
                server: ['route.ts ისედაც სერვერზეა, "use client" აქ საერთოდ არ გამოდგება.', 'route.ts is on the server anyway; "use client" makes no sense here.'],
            },
            async run(out, step) {
                const wire = Kit.wire(out);
                const say = caption(out);
                await step(0);
                say('აპი სიას ითხოვს.', 'The app asks for the list.');
                await wire.send('Mobile app', 'Server', 'GET /api/plants');
                await step([1, 3]);
                await wire.send('Server', 'Mobile app', '200 [{ "name": "ფიკუსი" }, …]');
                await wait(300);
                say('აპი ცუდ მონაცემს აგზავნის: ფასი უარყოფითია.', 'The app sends bad data: the price is negative.');
                await wire.send('Mobile app', 'Server', 'POST { "price": -5 }');
                await step([6, 9]);
                await wire.send('Server', 'Mobile app', '400 { "error": "არასწორი მონაცემი" }');
                await wait(300);
                say('სწორი მონაცემი: ჩანაწერი იქმნება და 201 ბრუნდება.', 'Valid data: a row is created and 201 comes back.');
                await wire.send('Mobile app', 'Server', 'POST { "name": "ალოე", "price": 12 }');
                await step(7);
                await step(11);
                await wire.send('Server', 'DB', 'INSERT INTO plants');
                await step(12);
                await wire.send('Server', 'Mobile app', '201 { "id": 13, … }');
                return null;
            },
        },

        /* ---------- 8. a webhook ---------- */
        {
            id: 'webhook',
            title: ['გადახდის შეტყობინება', 'Payment webhook'],
            story: ['გადახდის სერვისი გადახდის შემდეგ ჩვენს მისამართზე /api/webhook უგზავნის შეტყობინებას. თუ ხელმოწერა არასწორია, უარი უნდა ვუთხრათ (403), სწორზე კი ვუპასუხოთ „ok“.', 'After a payment, the payment service sends a message to our address /api/webhook. If the signature is wrong we must refuse (403); if it is right we answer “ok”.'],
            lines: [
                line('// app/api/webhook/route.ts', AP),
                line('export async function POST(request: Request) {', AP),
                line('  const body = await request.text();'),
                line("  const signature = request.headers.get('x-signature');"),
                line('  if (!isValid(body, signature)) {'),
                line("    return new Response('Forbidden', { status: 403 });", AP),
                line('  }'),
                line("  return new Response('ok');", AP),
                line('}'),
            ],
            needs: {
                api: ['გადახდის სერვისი პროგრამაა და ჩვენს მისამართს იძახებს: ფორმა ან გვერდი არ არსებობს. POST ფუნქცია route.ts-ში მის მოთხოვნას იღებს და სტატუსით პასუხობს.', 'The payment service is a program that calls our address: there is no form or page. The POST function in route.ts receives its request and answers with a status.'],
            },
            maybe: {
                db: ['რეალურ პროექტში შეკვეთას „გადახდილად“ ბაზაში მოვნიშნავდით. ამ ამოცანაში მხოლოდ პასუხია.', 'In a real project we would mark the order “paid” in the database. This task only answers.'],
            },
            no: {
                actions: ['Server Action ჩვენი გვერდის ფორმისთვისაა. გარე სერვისი ვერ გამოიძახებს.', 'A Server Action is for our own page’s form. An outside service cannot call it.'],
                auth: ['აქ მომხმარებელი არ არის: ხელმოწერა ამოწმებს გამგზავნს და სესია არ გვჭირდება.', 'There is no user here: the signature identifies the sender and no session is needed.'],
                rendering: ['HTML არ იქმნება, მხოლოდ პასუხი ბრუნდება.', 'No HTML is made; only a reply is returned.'],
            },
            async run(out, step) {
                const wire = Kit.wire(out);
                const say = caption(out);
                await step(0);
                say('გადახდის სერვისი შეტყობინებას გვიგზავნის, მაგრამ ხელმოწერა ყალბია.', 'The payment service sends a message, but the signature is fake.');
                await wire.send('Payment', 'Server', 'POST /api/webhook  x-signature: abc');
                await step([1, 4]);
                await wire.send('Server', 'Payment', '403 Forbidden');
                await step(5);
                await wait(500);
                say('ახლა ნამდვილი ხელმოწერით.', 'Now with a genuine signature.');
                await wire.send('Payment', 'Server', 'POST /api/webhook  x-signature: 9f2c…');
                await step([1, 4]);
                await wire.send('Server', 'Payment', '200 ok');
                await step(7);
                return null;
            },
        },

        /* ---------- 9. a site-wide marketing page ---------- */
        {
            id: 'landing',
            title: ['მთავარი გვერდი', 'Landing page'],
            story: ['მთავარი გვერდი Google-მა უნდა დაინახოს და ძალიან სწრაფად უნდა გაიხსნას ათასობით ვიზიტორისთვისაც. სიახლეები კვირაში ერთხელ იცვლება.', 'The home page must be seen by Google and open very fast even for thousands of visitors. The news changes once a week.'],
            lines: [
                line('// app/page.tsx'),
                line("export const metadata = { title: 'ფოთლების სანერგე' };", RE),
                line('export default async function Home() {', RE),
                line("  'use cache';", CA),
                line("  cacheLife('weeks');", CA),
                line('  const news = await getNews();'),
                line('  return <NewsList items={news} />;'),
                line('}'),
            ],
            needs: {
                rendering: ['გვერდი Google-ისთვის მზა HTML უნდა იყოს და სათაურიც metadata-ში უნდა ეწეროს. ქეშირებული გვერდი ბრაუზერამდე ისე მიდის, რომ სერვერი თავიდან არ აწყობს მას.', 'The page must be ready HTML for Google, with its title in metadata. A cached page reaches the browser without the server rebuilding it.'],
                cache: ['სიახლეები კვირაში ერთხელ იცვლება, ამიტომ ერთხელ აგებული გვერდი ათასობით ვიზიტორს მოემსახურება: "use cache" და cacheLife(\'weeks\').', 'The news changes once a week, so one built page serves thousands of visitors: "use cache" and cacheLife(\'weeks\').'],
            },
            maybe: {
                data: ['getNews()-ის await ჩვეულებრივი async კომპონენტია. ცალკე თემად აქ არ ითვლება.', 'The await of getNews() is an ordinary async component. It does not count as a topic of its own here.'],
            },
            no: {
                actions: ['ვიზიტორი არაფერს გზავნის.', 'The visitor sends nothing.'],
                auth: ['მთავარი გვერდი ყველასთვის ერთნაირია.', 'The home page is the same for everyone.'],
                routing: ['app/page.tsx უკვე არსებობს და მისამართია „/“.', 'app/page.tsx already exists and its address is “/”.'],
            },
            async run(out, step) {
                const row = el('div', 'pd-row');
                const visits = el('code', 'pd-tag', 'ვიზიტები: 0');
                const cms = el('code', 'pd-tag', 'სიახლეების მოთხოვნა: 0');
                row.append(visits, cms);
                out.append(row);
                const say = caption(out);
                let n = 0;
                let asks = 0;

                say('პირველი ვიზიტორი: გვერდი ერთხელ აიგება და ქეშში ჩაჯდება კვირით.', 'The first visitor: the page is built once and put in the cache for a week.');
                await step([1, 4]);
                await step(5);
                n++;
                asks++;
                visits.textContent = `ვიზიტები: ${n}`;
                cms.textContent = `სიახლეების მოთხოვნა: ${asks}`;
                bump(cms);
                await wait(800);
                say('შემდეგ ათასობით ვიზიტორს მზა გვერდი ეძლევა. სიახლეები აღარავის უკითხავს.', 'Then thousands of visitors get the ready page. Nobody asks for the news again.');
                for (const more of [60, 300, 1000]) {
                    n += more;
                    visits.textContent = `ვიზიტები: ${n}`;
                    bump(visits);
                    await wait(450);
                }
                await step([2, 3]);
                return ['Google იგივე მზა HTML-ს ხედავს, ბრაუზერი კი JS-ს არ ელოდება.', 'Google sees the same ready HTML, and the browser does not wait for JS.'];
            },
        },

        /* ---------- 10. the user's own orders ---------- */
        {
            id: 'orders',
            title: ['ჩემი შეკვეთები', 'My orders'],
            story: ['/orders გვერდზე შესულ მომხმარებელს მხოლოდ მისი საკუთარი შეკვეთები უნდა დაენახოს. სტუმარი შესვლის გვერდზე უნდა გადავიდეს.', 'On /orders a signed-in user must see only their own orders. A guest must be sent to the login page.'],
            lines: [
                line('// lib/dal/orders.ts'),
                line('export async function getMyOrders() {'),
                line('  const session = await auth.api.getSession({ headers: await headers() });', AU),
                line("  if (!session) redirect('/login');", AU),
                line('  return db.select().from(orders)', DB),
                line('    .where(eq(orders.userId, session.user.id));', DB, AU),
                line('}'),
            ],
            needs: {
                auth: ['ჯერ უნდა გავიგოთ, ვინ არის მომხმარებელი: სესია cookie-დან იკითხება. სტუმარი redirect-ით შესვლის გვერდზე გადადის, userId კი მხოლოდ მის ჩანაწერებს ტოვებს.', 'First we must learn who the user is: the session is read from the cookie. A guest is redirected to the login page, and userId keeps only their own rows.'],
                db: ['შეკვეთები ბაზაშია: where(eq(userId)) მხოლოდ საჭირო ჩანაწერებს იღებს.', 'The orders are in the database: where(eq(userId)) picks only the right rows.'],
            },
            maybe: {
                data: ['გვერდი await-ით დაელოდება getMyOrders()-ს: ჩვეულებრივი async კომპონენტია.', 'The page awaits getMyOrders(): an ordinary async component.'],
            },
            no: {
                cache: ['შეკვეთები პირადია: ქეში ისინი სხვა მომხმარებელსაც აჩვენებდა. აქ ქეში საშიშია.', 'Orders are personal: a cache could show them to another user. A cache would be dangerous here.'],
                actions: ['მომხმარებელი მხოლოდ კითხულობს, სერვერზე არაფერს ცვლის.', 'The user only reads; nothing changes on the server.'],
                api: ['ჩვენი გვერდი თვითონ კითხულობს ბაზას, გარე პროგრამა არ არის.', 'Our own page reads the database; there is no outside program.'],
            },
            async run(out, step) {
                const t = Kit.table(['id', 'userId', 'total'], [[1, 'ანა', '24 ₾'], [2, 'ლევანი', '12 ₾'], [3, 'ანა', '38 ₾'], [4, 'მარიამი', '9 ₾']]);
                out.append(t.root);
                const wire = Kit.wire(out);
                const say = caption(out);

                say('სტუმარი cookie-ს გარეშე.', 'A guest, with no cookie.');
                await wire.send('სტუმარი', 'Server', 'GET /orders');
                await step([1, 2]);
                await wire.note('სესია არ არის · no session');
                await step(3);
                await wire.send('Server', 'სტუმარი', '302 → /login');
                await wait(500);
                say('ანა შესულია: სესიიდან ვიგებთ, ვინ არის.', 'Ana is signed in: the session tells us who she is.');
                await wire.send('ანა', 'Server', 'GET /orders  Cookie: session');
                await step(2);
                await wire.note('session.user = ანა');
                await step([4, 5]);
                t.root.tBodies[0].rows[0].classList.add('is-hit');
                t.root.tBodies[0].rows[2].classList.add('is-hit');
                await wire.send('Server', 'ანა', 'მხოლოდ 2 შეკვეთა · only her 2 orders');
                return null;
            },
        },

        /* ---------- 11. the big one: an admin area ---------- */
        {
            id: 'admin',
            title: ['ადმინისტრატორის გვერდი', 'Admin area'],
            story: ['/admin/orders გვერდზე მხოლოდ ადმინისტრატორმა უნდა ნახოს შეკვეთები საერთო მენიუთი და წაშლის ღილაკით. ჩვეულებრივი მომხმარებელი კი მთავარ გვერდზე უნდა გადამისამართდეს.', 'On /admin/orders only an administrator may see the orders, with a shared menu and a delete button. An ordinary user must be sent to the home page.'],
            lines: [
                line('// app/admin/layout.tsx', RO),
                line('export default async function AdminLayout({ children }: Props) {', RO),
                line('  const session = await requireSession();', AU),
                line("  if (session.user.role !== 'admin') redirect('/');", AU),
                line('  return <><AdminNav />{children}</>;', RO),
                line('}'),
                line(''),
                line('// app/admin/orders/actions.ts'),
                line("'use server';", AC),
                line('export async function deleteOrder(id: number) {', AC),
                line('  await requireAdmin();', AU),
                line('  await db.delete(orders).where(eq(orders.id, id));', DB),
                line('}'),
            ],
            needs: {
                routing: ['layout.tsx ფოლდერ admin-ის ყველა გვერდს ერთ ჩარჩოში ათავსებს: მენიუც და შემოწმებაც ერთხელ იწერება.', 'layout.tsx wraps every page of the admin folder in one frame: the menu and the check are written once.'],
                auth: ['ადმინის გვერდი მხოლოდ role === "admin"-ს ეკუთვნის. შემოწმება layout-შიც უნდა იყოს და Action-შიც: Action საჯარო endpoint-ია და layout-ის შემოწმებას ავტომატურად არ მიჰყვება.', 'The admin area belongs to role === "admin" only. The check must be in the layout and in the Action: an Action is a public endpoint and does not follow the layout’s check automatically.'],
                actions: ['წაშლის ღილაკი სერვერზე ცვლის მონაცემს: deleteOrder Server Action-ია.', 'The delete button changes data on the server: deleteOrder is a Server Action.'],
                db: ['შეკვეთები ბაზაშია, წაშლა კი db.delete-ია.', 'The orders are in the database, and deleting is db.delete.'],
            },
            maybe: {
                data: ['გვერდებზე შეკვეთების წასაკითხად await გვჭირდება: ჩვეულებრივი async კომპონენტია.', 'Reading the orders on the pages needs await: an ordinary async component.'],
            },
            no: {
                cache: ['ადმინის მონაცემი ყოველ ჯერზე ახალი უნდა იყოს და სხვას არ უნდა გამოუჩნდეს: ქეში აქ არ ვარგა.', 'Admin data must be fresh every time and must not show up for anyone else: a cache does not belong here.'],
                api: ['ჩვენი გვერდები თვითონ ეხმიანებიან Action-ს, გარე პროგრამა არ არის.', 'Our own pages call the Action; there is no outside program.'],
                rendering: ['SEO არ გვჭირდება: ადმინის გვერდს Google არ უნდა ხედავდეს.', 'No SEO is needed: Google should never see the admin area.'],
            },
            async run(out, step) {
                const wire = Kit.wire(out);
                const say = caption(out);
                say('ჩვეულებრივი მომხმარებელი ადმინის მისამართს ხსნის.', 'An ordinary user opens the admin address.');
                await wire.send('მარიამი', 'Server', 'GET /admin/orders');
                await step([0, 2]);
                await wire.note('layout: role = customer');
                await step(3);
                await wire.send('Server', 'მარიამი', '302 → /');
                await wait(500);
                say('ადმინისტრატორი შედის: layout გზას უშვებს და მენიუც ჩანს.', 'The administrator comes in: the layout lets them through and the menu shows.');
                await wire.send('ანა', 'Server', 'GET /admin/orders');
                await step([1, 3]);
                await wire.note('layout: role = admin ✓');
                await step(4);
                await wire.send('Server', 'ანა', 'AdminNav + შეკვეთები');
                await wait(500);
                say('„წაშლა“: Action ყოველ ჯერზე თავისუფლად ამოწმებს უფლებას, layout-ზე არ ენდობა.', '“Delete”: the Action checks permission itself each time and does not trust the layout.');
                await wire.send('ანა', 'Server', 'deleteOrder(3)');
                await step([8, 10]);
                await wire.note('requireAdmin() ✓');
                await wire.send('Server', 'DB', 'DELETE FROM orders WHERE id = 3');
                await step(11);
                return null;
            },
        },
    ];
})();
