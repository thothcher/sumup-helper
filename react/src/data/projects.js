'use strict';

/* =========================================================
   PROJECTS — data for the fifth level: a real task, and the topics it needs.

   The student reads a task ("show users from a server") and switches on the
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
   The demo helpers (Kit) are in shared/src/project-kit.js.
   ========================================================= */

/** The question each topic answers: the questions to ask while reading a task. */
const PROJECT_ASKS = {
    components: ['UI რამდენიმე ცალკე, ხელახლა გამოსაყენებელ ბლოკადაა დაყოფილი?', 'Is the UI split into separate, reusable blocks?'],
    state: ['რამე იცვლება და ეკრანმა უნდა გააყოლოს?', 'Does something change, and must the screen follow?'],
    lists: ['ბევრი ერთნაირი ელემენტია, ან რაღაც ხან უნდა გამოჩნდეს, ხან არა?', 'Many similar items, or something that sometimes shows and sometimes does not?'],
    effects: ['გარე სამყაროსთან უნდა დაკავშირება: ტაიმერი, ბრაუზერი, გამოწერა?', 'Must it connect to the outside: a timer, the browser, a subscription?'],
    context: ['ერთი მონაცემი ბევრ, ერთმანეთისგან შორს მდგარ კომპონენტს სჭირდება?', 'Does one value reach many components that sit far apart?'],
    router: ['რამდენიმე გვერდია და მისამართი უნდა იცვლებოდეს?', 'Are there several pages, and must the address change?'],
    forms: ['მომხმარებელი ველებს ავსებს და შეყვანა უნდა შემოწმდეს?', 'Does the user fill in fields that must be checked?'],
    query: ['მონაცემი სერვერიდან მოდის?', 'Does the data come from a server?'],
};

/** Why a topic is not needed, when a task has nothing more specific to say. */
const NO_BECAUSE = {
    components: ['ამოცანა ერთ ბლოკზე მეტს არ მოითხოვს.', 'The task does not ask for more than one block.'],
    state: ['არაფერი იცვლება, რასაც ეკრანმა უნდა გააყოლოს.', 'Nothing changes that the screen would have to follow.'],
    lists: ['არც ბევრი ერთნაირი ელემენტია, არც რამეს დამალვა-გამოჩენა.', 'No crowd of similar items, and nothing that hides and shows.'],
    effects: ['გარე სამყაროსთან დასაკავშირებელი არაფერია: ყველაფერი რენდერშივე ჩანს.', 'There is nothing to connect to the outside: everything shows in the render.'],
    context: ['მონაცემს ერთმანეთთან ახლოს მდგარი კომპონენტები იყენებენ: props საკმარისია.', 'Components close to each other use the data: props are enough.'],
    router: ['გვერდი ერთია, მისამართი არ იცვლება.', 'There is one page, and the address does not change.'],
    forms: ['მომხმარებელი ფორმას არ ავსებს, ამიტომ ვალიდაციაც არ გვჭირდება.', 'The user fills in no form, so there is nothing to validate.'],
    query: ['მონაცემი სერვერიდან არ მოდის.', 'No data comes from a server.'],
};

const PROJECTS = (() => {
    const C = 'components', S = 'state', L = 'lists', E = 'effects', X = 'context', R = 'router', F = 'forms', Q = 'query';
    const line = (code, ...topics) => ({ code, topics });
    const { el, wait, server, caption, press, bump } = Kit;

    return [
        /* ---------- 1. the smallest one ---------- */
        {
            id: 'like',
            title: ['მოწონების ღილაკი', 'Like button'],
            story: ['ღილაკზე გული და რიცხვი წერია. ყოველ დაჭერაზე რიცხვი 1-ით უნდა გაიზარდოს.', 'A button shows a heart and a number. Each click must raise the number by 1.'],
            lines: [
                line('function LikeButton() {', C),
                line('  const [likes, setLikes] = useState(0);', S),
                line('  return ('),
                line('    <button onClick={() => setLikes(likes + 1)}>', S),
                line('      ♥ {likes}', S),
                line('    </button>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                components: ['LikeButton ცალკე ბლოკია: ფუნქცია, რომელიც UI-ს აბრუნებს. ასე მას ბევრგან ჩასვამ.', 'LikeButton is a block of its own: a function that returns UI. That way you can drop it in many places.'],
                state: ['რიცხვი დაჭერებს შორის უნდა „ახსოვდეს“. useState მეხსიერებაა, setLikes კი ეკრანსაც ახლებს.', 'The number must be remembered between clicks. useState is the memory, and setLikes also refreshes the screen.'],
            },
            maybe: {},
            no: {
                lists: ['ერთი ღილაკია. გასამეორებელი ან დასამალი არაფერია.', 'It is one button: nothing to repeat or hide.'],
                effects: ['ყველაფერი დაჭერისას ხდება, ტაიმერი ან ბრაუზერის API საჭირო არ არის.', 'Everything happens on a click; no timer or browser API is needed.'],
            },
            async run(out, step) {
                const row = el('div', 'pd-row');
                const btn = el('button', 'btn btn--primary', '♥ 0');
                const tag = el('code', 'pd-tag', 'render #1');
                row.append(btn, tag);
                out.append(row);
                const say = caption(out);
                let likes = 0;
                let renders = 1;
                const rerender = () => { btn.textContent = `♥ ${likes}`; tag.textContent = `render #${++renders}`; bump(tag); };

                say('პირველი რენდერი: ფუნქცია გაეშვა და UI დააბრუნა.', 'First render: the function ran and returned UI.');
                await step([0, 4]);
                for (let i = 0; i < 3; i++) {
                    await press(btn);
                    say('დაჭერა: setLikes ახალ რიცხვს ინახავს.', 'A click: setLikes stores the new number.');
                    await step(3);
                    likes++;
                    say('React ფუნქციას თავიდან იძახებს, useState კი ახალ რიცხვს აბრუნებს.', 'React calls the function again, and useState hands back the new number.');
                    await step([0, 1]);
                    rerender();
                    await step(4);
                }
                btn.addEventListener('click', () => { likes++; rerender(); });
                return ['ახლა შენ სცადე: დააჭირე ღილაკს.', 'Now you try: press the button.'];
            },
        },

        /* ---------- 2. two pages ---------- */
        {
            id: 'pages',
            title: ['ორგვერდიანი საიტი', 'A two-page site'],
            story: ['საიტზე „მთავარი“ და „ჩვენ შესახებ“ გვერდებია. ბმულზე დაჭერისას მისამართი და გვერდი იცვლება, ბრაუზერი კი გვერდს თავიდან არ ტვირთავს.', 'The site has a “Home” and an “About” page. A click on a link changes the address and the page, and the browser does not reload anything.'],
            lines: [
                line('<BrowserRouter>', R),
                line('  <nav>'),
                line('    <Link to="/">მთავარი</Link>', R),
                line('    <Link to="/about">ჩვენ შესახებ</Link>', R),
                line('  </nav>'),
                line('  <Routes>', R),
                line('    <Route path="/" element={<Home />} />', R, C),
                line('    <Route path="/about" element={<About />} />', R, C),
                line('  </Routes>'),
                line('</BrowserRouter>'),
                line(''),
                line('function Home() { return <h1>მთავარი</h1>; }', C),
                line('function About() { return <h1>ჩვენ შესახებ</h1>; }', C),
            ],
            needs: {
                router: ['URL-ის მიხედვით გვერდის არჩევა Router-ის საქმეა. Link გადატვირთვის გარეშე ცვლის მისამართს, Routes კი ირჩევს, რომელი გვერდი ჩანდეს.', 'Choosing a page from the URL is the Router’s job. Link changes the address without a reload, and Routes picks which page shows.'],
                components: ['თითო გვერდი თითო კომპონენტია (Home, About): Route-ს element-ად სწორედ ის გადაეცემა.', 'Each page is a component (Home, About): that is what a Route receives as its element.'],
            },
            maybe: {},
            no: {
                state: ['რომელი გვერდია ახლა, ამას URL ინახავს. ცალკე state არ გვჭირდება.', 'Which page is open now is kept by the URL. No state of our own is needed.'],
                query: ['ორივე გვერდის ტექსტი კოდშია, სერვერს არავინ ეკითხება.', 'Both pages’ text is in the code; no server is asked.'],
            },
            async run(out, step) {
                const br = Kit.browser(out, '/');
                const nav = el('div', 'pd-nav', '<button class="pd-link is-active" type="button" data-to="/">მთავარი</button><button class="pd-link" type="button" data-to="/about">ჩვენ შესახებ</button>');
                const view = el('div', 'pd-view', '<h4>მთავარი</h4>');
                br.page.append(nav, view);
                const say = caption(out);
                const links = [...nav.children];
                const show = (url) => {
                    links.forEach(l => l.classList.toggle('is-active', l.dataset.to === url));
                    view.innerHTML = `<h4>${url === '/' ? 'მთავარი' : 'ჩვენ შესახებ'}</h4>`;
                    bump(view);
                    br.go(url);
                };
                say('მისამართია „/“: Routes პოულობს ბილიკს და Home-ს აჩვენებს.', 'The address is “/”: Routes finds the path and shows Home.');
                await step([0, 3]);
                await step([5, 6]);
                await wait(500);
                await press(links[1]);
                say('დაჭერა „ჩვენ შესახებ“-ზე: Link მისამართს ცვლის, გვერდი არ იტვირთება.', 'A click on “About”: Link changes the address, the page does not reload.');
                await step(3);
                show('/about');
                await step([5, 7]);
                br.canGoBack(true);
                await wait(500);
                await press(links[0]);
                await step(2);
                show('/');
                await step(6);
                links.forEach(l => l.addEventListener('click', () => show(l.dataset.to)));
                return ['გვერდი ერთხელაც არ გადატვირთულა. ახლა შენ სცადე: დააჭირე ბმულებს.', 'The page never reloaded. Now you try: click the links.'];
            },
        },

        /* ---------- 3. a timer ---------- */
        {
            id: 'clock',
            title: ['ციფრული საათი', 'Digital clock'],
            story: ['გვერდზე საათია, რომელიც ყოველ წამს ახლდება. საათის მოხსნისას ტაიმერი არ უნდა დარჩეს მუშაობაში.', 'The page shows a clock that updates every second. When the clock is removed, its timer must not keep running.'],
            lines: [
                line('function Clock() {', C),
                line('  const [now, setNow] = useState(new Date());', S),
                line('  useEffect(() => {', E),
                line('    const id = setInterval(() => setNow(new Date()), 1000);', E, S),
                line('    return () => clearInterval(id);', E),
                line('  }, []);', E),
                line('  return <p>{now.toLocaleTimeString()}</p>;', S),
                line('}'),
            ],
            needs: {
                state: ['ახლანდელი დრო იცვლება და ეკრანმა უნდა გააყოლოს: setNow ყოველ წამს ახალ დროს ინახავს.', 'The current time changes and the screen must follow: setNow stores a new time every second.'],
                effects: ['ტაიმერი გარე სამყაროა, რენდერის ნაწილი არ არის. useEffect მას რენდერის შემდეგ ჩართავს, cleanup კი გამორთავს.', 'A timer belongs to the outside world, not to rendering. useEffect starts it after the render, and the cleanup stops it.'],
                components: ['Clock ცალკე ბლოკია: მას ბევრგან ჩასვამ და თითოეულს თავისი ტაიმერი ექნება.', 'Clock is a block of its own: put it in many places and each gets its own timer.'],
            },
            maybe: {},
            no: {
                lists: ['ერთი საათია, გასამეორებელი არაფერია.', 'There is one clock; nothing repeats.'],
                query: ['დრო ბრაუზერისაა (new Date()), სერვერს არავინ ეკითხება.', 'The time comes from the browser (new Date()); no server is asked.'],
            },
            async run(out, step) {
                const clock = el('output', 'pd-clock', '12:00:00');
                const tag = el('code', 'pd-tag', 'setInterval: ჯერ არ არის · not yet');
                const row = el('div', 'pd-row');
                row.append(clock, tag);
                out.append(row);
                const say = caption(out);
                const fmt = (s) => `12:00:${String(s).padStart(2, '0')}`;

                say('პირველი რენდერი: state-ში საწყისი დროა.', 'First render: the state holds the starting time.');
                await step([0, 1]);
                await step(6);
                say('რენდერის შემდეგ useEffect ტაიმერს რთავს.', 'After the render, useEffect starts the timer.');
                await step([2, 3]);
                tag.textContent = 'setInterval: ჩართულია · running';
                bump(tag);
                for (let s = 1; s <= 3; s++) {
                    await wait(700);
                    say('ყოველ წამს setNow ახალ დროს ინახავს, კომპონენტი თავიდან ირენდერება.', 'Every second setNow stores a new time and the component renders again.');
                    await step(3);
                    clock.textContent = fmt(s);
                    bump(clock);
                    await step(6);
                }
                await wait(500);
                say('საათი გვერდიდან მოვხსენით: React cleanup-ს უშვებს და ტაიმერი ჩერდება.', 'We remove the clock from the page: React runs the cleanup and the timer stops.');
                clock.classList.add('is-off');
                await step([4, 5]);
                tag.textContent = 'clearInterval: გამორთულია · stopped';
                bump(tag);
                return ['cleanup-ის გარეშე ტაიმერი საათის წაშლის მერეც იმუშავებდა.', 'Without the cleanup the timer would keep running after the clock is gone.'];
            },
        },

        /* ---------- 4. a list you can grow ---------- */
        {
            id: 'todo',
            title: ['საყიდლების სია', 'Shopping list'],
            story: ['ველში წერ, რა უნდა იყიდო, „დამატებას“ აჭერ და ნივთი სიაში ჩნდება. ველი თავისით ცარიელდება.', 'You type what to buy, press “Add”, and the item appears in the list. The box empties itself.'],
            lines: [
                line('function Shopping() {', C),
                line("  const [text, setText] = useState('');", S),
                line('  const [items, setItems] = useState([]);', S),
                line('  const add = () => {', S),
                line('    setItems([...items, { id: Date.now(), text }]);', S),
                line("    setText('');", S),
                line('  };'),
                line('  return ('),
                line('    <div>'),
                line('      <input value={text} onChange={e => setText(e.target.value)} />', S),
                line('      <button onClick={add}>დამატება</button>'),
                line('      <ul>'),
                line('        {items.map(item => <li key={item.id}>{item.text}</li>)}', L),
                line('      </ul>'),
                line('    </div>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                state: ['ორი რამ უნდა „ახსოვდეს“: რა წერია ველში (text) და რა ნივთებია უკვე სიაში (items).', 'Two things must be remembered: what is in the box (text) and which items are already in the list (items).'],
                lists: ['სიის სიგრძე წინასწარ არ ვიცით, ამიტომ items.map ყოველ ნივთს li-დ აქცევს. key ელემენტებს ერთმანეთისგან ასხვავებს.', 'We do not know the length of the list in advance, so items.map turns every item into an li. The key tells the items apart.'],
                components: ['Shopping ერთი ცალკე ბლოკია: ველიც, ღილაკიც და სიაც ერთად ცხოვრობს მასში.', 'Shopping is one block of its own: the box, the button and the list live together in it.'],
            },
            maybe: {
                forms: ['თუ ცარიელი ნივთის დამატება გინდა აკრძალო, React Hook Form + Zod მზა შეტყობინებას მოგცემს. ამ ამოცანას უბრალო input საკმარისია.', 'To forbid an empty item, React Hook Form + Zod would give a ready message. A plain input is enough for this task.'],
                effects: ['თუ სია გადატვირთვის მერეც უნდა დარჩეს, useEffect მას localStorage-ში შეინახავდა. ამ ამოცანაში ამას არავინ ითხოვს.', 'If the list must survive a reload, useEffect could save it to localStorage. This task does not ask for that.'],
            },
            no: {
                context: ['ყველაფერი ერთ კომპონენტშია, არავისთან გვიწევს მონაცემის გადაცემა.', 'Everything is in one component; no data has to travel anywhere.'],
                router: ['ერთ გვერდზეა: მისამართი არ იცვლება.', 'It is one page: the address does not change.'],
            },
            async run(out, step) {
                const input = Kit.input('რა უნდა იყიდო?');
                const add = el('button', 'btn btn--primary', 'დამატება');
                const row = el('div', 'pd-row');
                row.append(input.box, add);
                const ul = el('ul', 'pd-list');
                out.append(row, ul);
                const say = caption(out);
                const items = [];
                const draw = () => { ul.innerHTML = items.map(t => `<li>${t}</li>`).join(''); };

                await step([0, 2]);
                for (const word of ['პური', 'ყველი', 'ჩაი']) {
                    say('ასოს აკრეფისას setText state-ს ანახლებს და ველი ახალ ტექსტს აჩვენებს.', 'While you type, setText updates the state and the box shows the new text.');
                    await step(9);
                    await input.type(word);
                    await press(add);
                    say('დამატება: ახალი მასივი იქმნება, ძველს ნივთი ემატება; ველი ცარიელდება.', 'Add: a new array is made from the old one plus the item; the box empties.');
                    await step([3, 5]);
                    items.push(word);
                    input.set('');
                    await step(12);
                    draw();
                    bump(ul);
                    await wait(300);
                }
                return null;
            },
        },

        /* ---------- 5. one value for many components ---------- */
        {
            id: 'theme',
            title: ['ბნელი რეჟიმი მთელ საიტზე', 'Dark mode for the whole site'],
            story: ['სათაურში ღილაკია, რომელიც საიტს ბნელ რეჟიმში გადაიყვანს. არჩევანი ბევრმა ბარათმა უნდა გაითვალისწინოს, მათ შორის ღრმად ჩადგმულმაც.', 'A button in the header switches the site to dark mode. Many cards must follow the choice, including deeply nested ones.'],
            lines: [
                line('const ThemeContext = createContext(null);', X),
                line(''),
                line('function App() {', C),
                line("  const [theme, setTheme] = useState('light');", S),
                line('  return ('),
                line('    <ThemeContext.Provider value={{ theme, setTheme }}>', X),
                line('      <Header />', C),
                line('      <Page />', C),
                line('    </ThemeContext.Provider>'),
                line('  );'),
                line('}'),
                line(''),
                line('function ThemeButton() {', C),
                line('  const { theme, setTheme } = useContext(ThemeContext);', X),
                line("  const next = { light: 'dark', dark: 'light' };"),
                line('  return <button onClick={() => setTheme(next[theme])}>◐</button>;', S),
                line('}'),
                line(''),
                line('function Card() {', C),
                line('  const { theme } = useContext(ThemeContext);', X),
                line("  return <div className={'card ' + theme}>…</div>;"),
                line('}'),
            ],
            needs: {
                state: ['თემა იცვლება და ეკრანმა უნდა გააყოლოს: theme ინახავს არჩევანს, setTheme კი ცვლის.', 'The theme changes and the screen must follow: theme holds the choice and setTheme changes it.'],
                context: ['ღილაკი სათაურშია, ბარათები კი ხის სხვადასხვა ადგილას. Context-ის გარეშე theme ყველა შუალედურ კომპონენტში props-ით უნდა გაგეტარებინა. ახლა useContext მას პირდაპირ ბარათამდე მიიტანს.', 'The button sits in the header and the cards elsewhere in the tree. Without Context, theme would have to pass through every component in between as props. Now useContext brings it straight to the card.'],
                components: ['App, Header, ThemeButton და Card ცალკე ბლოკებია: ყოველი თავის საქმეს აკეთებს.', 'App, Header, ThemeButton and Card are separate blocks; each does its own job.'],
            },
            maybe: {
                effects: ['თუ არჩევანი გადატვირთვის მერეც უნდა დარჩეს, useEffect მას localStorage-ში ჩაწერდა. ამოცანა ამას არ ითხოვს.', 'To keep the choice after a reload, useEffect could write it to localStorage. The task does not ask for that.'],
            },
            no: {
                lists: ['ბარათების რაოდენობა არ იცვლება და სიის გამეორება არ გვჭირდება.', 'We do not repeat anything from a list.'],
                router: ['გვერდი ერთია, მისამართი არ იცვლება.', 'There is one page, and the address does not change.'],
            },
            async run(out, step) {
                const stage = el('div', 'pd-page', '');
                const tree = el('div', 'pd-tree', `
                    <div class="pd-node" data-n="app">App <small>theme</small>
                        <div class="pd-node" data-n="header">Header<div class="pd-node" data-n="button">ThemeButton</div></div>
                        <div class="pd-node" data-n="page">Page<div class="pd-node" data-n="card">Card</div><div class="pd-node" data-n="card2">Card</div></div>
                    </div>`);
                stage.append(tree);
                out.append(stage);
                const say = caption(out);
                const node = (n) => tree.querySelector(`[data-n="${n}"]`);
                const light = (...names) => { tree.querySelectorAll('.pd-node').forEach(n => n.classList.remove('is-lit')); names.forEach(n => node(n).classList.add('is-lit')); };

                say('App-ში theme „light“-ია და Provider მას ხის ყველა კომპონენტისთვის ხელმისაწვდომს ხდის.', 'In App the theme is “light”, and the Provider makes it available to every component below.');
                await step([2, 7]);
                light('app');
                await step(5);
                await wait(500);
                say('ThemeButton-ი useContext-ით კითხულობს theme-ს, props-ის გარეშე.', 'ThemeButton reads the theme with useContext, without props.');
                light('button');
                await step([12, 13]);
                await wait(700);
                say('დაჭერა: setTheme „dark“-ს ინახავს.', 'A click: setTheme stores “dark”.');
                await step(15);
                stage.classList.add('is-dark');
                light('app');
                await wait(700);
                say('Provider-ის მნიშვნელობა შეიცვალა: ყველა კომპონენტი, რომელიც მას კითხულობს, თავიდან ირენდერება.', 'The Provider’s value changed: every component that reads it renders again.');
                light('card', 'card2', 'button');
                await step([18, 20]);
                await wait(800);
                light();
                return ['Header-სა და Page-ს თემა არ უკითხავთ, ისინი არც შეცვლილან. Context ბარათამდე პირდაპირ მიდის.', 'Header and Page never read the theme, so they stayed as they were. Context goes straight to the card.'];
            },
        },

        /* ---------- 6. the classic: data from a server ---------- */
        {
            id: 'users',
            title: ['მომხმარებლების სია სერვერიდან', 'Users from a server'],
            story: ['სერვერზე მომხმარებლების სიაა. გვერდმა უნდა წამოიღოს ის და სახელები სიად ჩამოწეროს. სანამ პასუხი მოვა, „იტვირთება“ უნდა ეწეროს.', 'A server holds a list of users. The page must fetch it and write the names as a list. Until the answer arrives, it must say “Loading”.'],
            lines: [
                line('function Users() {', C),
                line('  const { data, isPending } = useQuery({', Q),
                line("    queryKey: ['users'],", Q),
                line("    queryFn: () => fetch('/api/users').then(r => r.json()),", Q),
                line('  });'),
                line('  if (isPending) return <p>იტვირთება...</p>;', L),
                line('  return ('),
                line('    <ul>'),
                line('      {data.map(u => <li key={u.id}>{u.name}</li>)}', L),
                line('    </ul>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                query: ['მონაცემი სერვერზეა. useQuery მოთხოვნასაც აგზავნის და loading/error მდგომარეობებსაც ინახავს, ქეშს კი queryKey განსაზღვრავს.', 'The data lives on a server. useQuery sends the request and keeps the loading/error states, and the queryKey names the cache entry.'],
                lists: ['მომხმარებლების რაოდენობა წინასწარ არ ვიცით, ამიტომ data.map თითოს li-ს აქცევს. isPending-ის შემოწმება კი გადაწყვეტს, რა ჩანდეს: „იტვირთება“ თუ სია.', 'We do not know how many users there are, so data.map turns each into an li. Checking isPending decides what shows: “Loading” or the list.'],
                components: ['Users ცალკე ბლოკია: ის თვითონ იცის, რა მონაცემი სჭირდება.', 'Users is a block of its own: it knows what data it needs.'],
            },
            maybe: {
                state: ['ხელით useState-ში შეინახავდი სიასაც და loading-საც. Query ამას თვითონ აკეთებს, ამიტომ აქ არჩევითია.', 'You could keep the list and the loading flag in useState yourself. Query does that for you, so it is optional here.'],
                effects: ['ხელით useEffect-ში fetch-საც გაუშვებდი. useQuery ამას ისედაც აკეთებს, ამიტომ არჩევითია.', 'You could run the fetch in useEffect yourself. useQuery already does it, so it is optional.'],
            },
            no: {
                context: ['სია ერთ კომპონენტში ჩანს, ხეში გასატარებელი არაფერია.', 'The list shows in one component; nothing has to travel down the tree.'],
                forms: ['მომხმარებელი არაფერს ავსებს.', 'The user fills in nothing.'],
                router: ['გვერდი ერთია.', 'There is one page.'],
            },
            async run(out, step) {
                const box = el('div', 'pd-card');
                out.append(box);
                const say = caption(out);
                const tag = el('code', 'pd-tag', 'isPending: true');
                box.append(tag);
                const body = el('div', 'pd-view');
                box.append(body);

                say('პირველი რენდერი: useQuery მოთხოვნას აგზავნის, data ჯერ არ არის.', 'First render: useQuery sends the request, and there is no data yet.');
                await step([0, 3]);
                await step(5);
                body.append(Kit.skeleton(3));
                const users = await server(['ანა', 'ლევანი', 'მარიამი', 'გიორგი'], 1100);
                say('სერვერმა უპასუხა: Query მონაცემს ინახავს და კომპონენტს თავიდან ხატავს.', 'The server answered: Query stores the data and renders the component again.');
                tag.textContent = 'isPending: false';
                bump(tag);
                await step([1, 5]);
                body.innerHTML = '<ul class="pd-list"></ul>';
                const ul = body.querySelector('ul');
                for (const name of users) {
                    await step(8, 380);
                    ul.append(el('li', '', name));
                }
                return ['იგივე queryKey-ის მეორე კომპონენტი ქეშიდან წაიკითხავდა და ახალ მოთხოვნას აღარ გაგზავნიდა.', 'A second component with the same queryKey would read from the cache and send no new request.'];
            },
        },

        /* ---------- 7. a form that checks itself ---------- */
        {
            id: 'signup',
            title: ['რეგისტრაციის ფორმა', 'Sign-up form'],
            story: ['ფორმაში სახელი და ელფოსტაა. სახელი მინიმუმ 2 სიმბოლო უნდა იყოს, ელფოსტა კი სწორი ფორმატის. შეცდომა შესაბამისი ველის ქვეშ უნდა გამოჩნდეს.', 'The form has a name and an email. The name needs at least 2 characters and the email a valid format. An error must show under the field it belongs to.'],
            lines: [
                line('const schema = z.object({', F),
                line("  name: z.string().min(2, 'მინიმუმ 2 სიმბოლო'),", F),
                line("  email: z.string().email('არასწორი ელფოსტა'),", F),
                line('});'),
                line(''),
                line('function Signup() {', C),
                line('  const { register, handleSubmit, formState: { errors } } =', F),
                line('    useForm({ resolver: zodResolver(schema) });', F),
                line('  return ('),
                line('    <form onSubmit={handleSubmit(data => console.log(data))}>', F),
                line("      <input {...register('name')} />", F),
                line('      {errors.name && <p>{errors.name.message}</p>}', L),
                line("      <input {...register('email')} />", F),
                line('      {errors.email && <p>{errors.email.message}</p>}', L),
                line('      <button>რეგისტრაცია</button>'),
                line('    </form>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                forms: ['წესები ერთ სქემაშია (Zod), ველებს კი React Hook Form მართავს: register ველს აკავშირებს, handleSubmit კი ჯერ შემოწმებას აკეთებს და მერე იძახებს ფუნქციას.', 'The rules live in one schema (Zod) and React Hook Form runs the fields: register connects a field, and handleSubmit validates first and only then calls the function.'],
                lists: ['შეცდომა მხოლოდ მაშინ უნდა გამოჩნდეს, როცა ის არსებობს: errors.name && <p>… ეს პირობითი რენდერია.', 'An error must show only when there is one: errors.name && <p>… is conditional rendering.'],
                components: ['Signup ცალკე ბლოკია: ფორმა ერთ ადგილას ცხოვრობს.', 'Signup is a block of its own: the form lives in one place.'],
            },
            maybe: {
                query: ['თუ ფორმა მონაცემს სერვერზე უნდა გაგზავნოს, useMutation გამოგადგება. ამ ამოცანაში მხოლოდ შემოწმებაა.', 'If the form must send the data to a server, useMutation would help. This task only validates.'],
            },
            no: {
                state: ['ველების მნიშვნელობებს React Hook Form ინახავს, ხელით useState არ გჭირდება.', 'React Hook Form keeps the field values, so you need no useState.'],
                effects: ['შემოწმება submit-ზე ხდება, არა რენდერის შემდეგ: ეფექტი არ არის საჭირო.', 'Validation runs on submit, not after a render: no effect is needed.'],
                context: ['ფორმა ერთ კომპონენტშია.', 'The form lives in one component.'],
            },
            async run(out, step) {
                const wrap = el('div', 'pd-form');
                const nameBox = Kit.input('სახელი');
                const mailBox = Kit.input('ელფოსტა');
                const nameErr = el('p', 'pd-error');
                const mailErr = el('p', 'pd-error');
                const btn = el('button', 'btn btn--primary', 'რეგისტრაცია');
                wrap.append(nameBox.box, nameErr, mailBox.box, mailErr, btn);
                out.append(wrap);
                const say = caption(out);

                await step([0, 3]);
                say('მომხმარებელმა სახელის ადგილას ერთი ასო ჩაწერა და ელფოსტა გამოტოვა.', 'The user typed one letter as the name and left the email empty.');
                await step([10, 12]);
                await nameBox.type('ა');
                await press(btn);
                say('handleSubmit ჯერ სქემას ამოწმებს. ვერ გაიარა, ამიტომ ფუნქცია არ გაეშვა, errors კი შეივსო.', 'handleSubmit checks the schema first. It failed, so the function did not run and errors was filled.');
                await step(9);
                await step(11);
                nameErr.textContent = 'მინიმუმ 2 სიმბოლო';
                bump(nameErr);
                await step(13);
                mailErr.textContent = 'არასწორი ელფოსტა';
                bump(mailErr);
                await wait(900);
                say('მომხმარებელი ასწორებს და ისევ აჭერს.', 'The user fixes both and presses again.');
                await nameBox.type('ანა');
                await mailBox.type('ana@mail.ge');
                await press(btn);
                await step([1, 2]);
                nameErr.textContent = '';
                mailErr.textContent = '';
                await step(9);
                say('სქემა გაიარა: ახლა handleSubmit ფუნქციას იძახებს და მონაცემი მზადაა.', 'The schema passed: handleSubmit now calls the function, and the data is ready.');
                btn.textContent = '✓ გაიგზავნა';
                return null;
            },
        },

        /* ---------- 8. pages with data ---------- */
        {
            id: 'catalog',
            title: ['ფოთლების კატალოგი', 'Leaf catalogue'],
            story: ['/leaves გვერდზე ფოთლების სიაა სერვერიდან. ფოთოლზე დაჭერისას იხსნება /leaves/7 ტიპის გვერდი, რომელიც ამ ფოთლის დეტალებს სერვერიდან იღებს.', 'The /leaves page lists leaves from a server. Clicking one opens a page like /leaves/7, which loads that leaf’s details from the server.'],
            lines: [
                line('<Routes>', R),
                line('  <Route path="/leaves" element={<LeafList />} />', R, C),
                line('  <Route path="/leaves/:id" element={<LeafPage />} />', R, C),
                line('</Routes>'),
                line(''),
                line('function LeafList() {', C),
                line("  const { data = [] } = useQuery({ queryKey: ['leaves'], queryFn: getLeaves });", Q),
                line('  return data.map(leaf => (', L),
                line('    <Link key={leaf.id} to={`/leaves/${leaf.id}`}>{leaf.name}</Link>', L, R),
                line('  ));'),
                line('}'),
                line(''),
                line('function LeafPage() {', C),
                line('  const { id } = useParams();', R),
                line("  const { data } = useQuery({ queryKey: ['leaf', id], queryFn: () => getLeaf(id) });", Q, R),
                line('  return <h1>{data?.name}</h1>;'),
                line('}'),
            ],
            needs: {
                router: ['ორი გვერდია და მეორე URL-იდან იგებს, რომელი ფოთოლი აჩვენოს: /leaves/:id და useParams. Link გადატვირთვის გარეშე გადადის.', 'There are two pages, and the second learns which leaf to show from the URL: /leaves/:id and useParams. Link navigates without a reload.'],
                query: ['ორივე გვერდის მონაცემი სერვერიდან მოდის. queryKey-ში id წერია, ამიტომ ყოველ ფოთოლს თავისი ქეში აქვს.', 'Both pages’ data comes from a server. The id is in the queryKey, so each leaf has its own cache entry.'],
                lists: ['ფოთლების რაოდენობა სერვერზეა, ამიტომ data.map თითოს ბმულად აქცევს.', 'The number of leaves is up to the server, so data.map turns each into a link.'],
                components: ['LeafList და LeafPage ორი გვერდია, ორივე ცალკე კომპონენტი.', 'LeafList and LeafPage are the two pages, each a component of its own.'],
            },
            maybe: {},
            no: {
                state: ['რომელი ფოთოლია გახსნილი, ამას URL ინახავს, მონაცემს კი Query: ხელით useState არ გვჭირდება.', 'The URL holds which leaf is open, and Query holds the data: no useState of our own.'],
                effects: ['მოთხოვნებს useQuery აგზავნის, ხელით useEffect არ გვჭირდება.', 'useQuery sends the requests, so no useEffect of our own.'],
                forms: ['მომხმარებელი არაფერს ავსებს.', 'The user fills in nothing.'],
            },
            async run(out, step) {
                const br = Kit.browser(out, '/leaves');
                const view = el('div', 'pd-view');
                br.page.append(view);
                const say = caption(out);
                const leaves = [{ id: 1, name: 'მუხა' }, { id: 4, name: 'ნეკერჩხალი' }, { id: 7, name: 'ცაცხვი' }];

                say('მისამართია /leaves: მარშრუტი LeafList-ს ირჩევს და ის სიას სერვერიდან ითხოვს.', 'The address is /leaves: the route picks LeafList, which asks the server for the list.');
                await step([0, 1]);
                await step(6);
                view.append(Kit.skeleton(3));
                await server(null, 900);
                await step([7, 8]);
                view.innerHTML = `<ul class="pd-list">${leaves.map(l => `<li><a class="pd-link" data-id="${l.id}">${l.name}</a></li>`).join('')}</ul>`;
                await wait(500);
                const link = view.querySelector('[data-id="7"]');
                await press(link);
                say('„ცაცხვზე“ დაჭერა: Link გვერდს გადატვირთვის გარეშე ცვლის, მისამართი /leaves/7 ხდება.', 'A click on “Linden”: Link switches the page without a reload, and the address becomes /leaves/7.');
                br.go('/leaves/7');
                br.canGoBack(true);
                await step(2);
                await step([12, 13]);
                view.innerHTML = '';
                view.append(Kit.skeleton(2));
                say("useParams id-ს კითხულობს, queryKey კი ['leaf', '7'] ხდება: ცალკე ქეში ამ ფოთოლისთვის.", "useParams reads the id, and the queryKey becomes ['leaf', '7']: a cache entry of its own.");
                await step(14);
                await server(null, 900);
                view.innerHTML = '<h4>ცაცხვი</h4>';
                bump(view);
                await step(15);
                return null;
            },
        },

        /* ---------- 9. state + server ---------- */
        {
            id: 'search',
            title: ['ცოცხალი ძებნა', 'Live search'],
            story: ['ველში წერ და ქვემოთ ფოთლების სია იცვლება: სერვერი მხოლოდ იმ ფოთლებს აბრუნებს, რომლებიც ჩაწერილ ტექსტს ემთხვევა.', 'You type in a box and the list of leaves below changes: the server returns only the leaves that match the text.'],
            lines: [
                line('function Search() {', C),
                line("  const [text, setText] = useState('');", S),
                line('  const { data = [] } = useQuery({', Q),
                line("    queryKey: ['search', text],", Q, S),
                line("    queryFn: () => fetch('/api/leaves?q=' + text).then(r => r.json()),", Q),
                line('  });'),
                line('  return ('),
                line('    <div>'),
                line('      <input value={text} onChange={e => setText(e.target.value)} />', S),
                line('      <ul>'),
                line('        {data.map(leaf => <li key={leaf.id}>{leaf.name}</li>)}', L),
                line('      </ul>'),
                line('    </div>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                state: ['რაც ჩაწერე, ის უნდა „ახსოვდეს“: text ველსაც მართავს და მოთხოვნასაც განსაზღვრავს.', 'What you typed must be remembered: text controls the box and also decides the request.'],
                query: ['შედეგი სერვერიდან მოდის. text queryKey-შია, ამიტომ ყოველი ახალი ტექსტი ახალი მოთხოვნაა, ძველი ტექსტი კი ქეშიდან დაბრუნდება.', 'The result comes from a server. text is in the queryKey, so every new text is a new request, while an old text returns from the cache.'],
                lists: ['შედეგების რაოდენობა ყოველი მოთხოვნისას სხვაა: data.map თითოს li-ს აქცევს.', 'The number of results differs for every request: data.map turns each into an li.'],
                components: ['Search ერთი ბლოკია: ველიც და სიაც მასშია.', 'Search is one block: the box and the list are in it.'],
            },
            maybe: {
                effects: ['თუ მოთხოვნას ასო-ასო არ გაგზავნი და ტექსტის დასრულებას დაელოდები (debounce), useEffect ტაიმერს ჩართავდა. არჩევითი გაუმჯობესებაა.', 'To avoid a request per letter and wait until typing stops (debounce), useEffect could run a timer. It is an optional improvement.'],
            },
            no: {
                forms: ['ერთი ველია და შემოწმება არ არის საჭირო: useState საკმარისია.', 'There is one box and nothing to validate: useState is enough.'],
                context: ['ყველაფერი ერთ კომპონენტშია.', 'Everything is in one component.'],
                router: ['გვერდი ერთია.', 'There is one page.'],
            },
            async run(out, step) {
                const input = Kit.input('ძებნა…');
                const tag = el('code', 'pd-tag', "queryKey: ['search', '']");
                const row = el('div', 'pd-row');
                row.append(input.box, tag);
                const ul = el('ul', 'pd-list');
                out.append(row, ul);
                const say = caption(out);
                const all = ['მუხა', 'მუხუდო', 'ნეკერჩხალი', 'ცაცხვი', 'მურყანი'];
                const find = (q) => all.filter(n => n.includes(q));

                await step([0, 1]);
                for (const q of ['მ', 'მუ', 'მუხ']) {
                    await input.type(q, 0);
                    say('ასო ჩაიწერა: setText ახალ ტექსტს ინახავს, queryKey იცვლება და Query ახალ მოთხოვნას აგზავნის.', 'A letter was typed: setText stores the new text, the queryKey changes and Query sends a new request.');
                    await step(8);
                    tag.textContent = `queryKey: ['search', '${q}']`;
                    bump(tag);
                    await step([2, 4]);
                    ul.replaceChildren(Kit.skeleton(2));
                    const hits = await server(find(q), 650);
                    await step(10);
                    ul.replaceChildren(...hits.map(n => el('li', '', n)));
                    await wait(250);
                }
                return null;
            },
        },

        /* ---------- 10. the big one: shared state, a list, context ---------- */
        {
            id: 'cart',
            title: ['კალათა', 'Shopping cart'],
            story: ['მაღაზიის გვერდზე პროდუქტებია, თითოს „დამატების“ ღილაკით. სათაურში კალათის რიცხვი ჩანს: ის ღილაკებისგან ხის შორეულ კუთხეშია და ნებისმიერი ღილაკის დაჭერაზე უნდა გაიზარდოს.', 'A shop page lists products, each with an “Add” button. The header shows the cart count, which sits in a far corner of the tree and must grow on any button press.'],
            lines: [
                line('const CartContext = createContext(null);', X),
                line(''),
                line('function App() {', C),
                line('  const [cart, setCart] = useState([]);', S),
                line('  return ('),
                line('    <CartContext.Provider value={{ cart, setCart }}>', X),
                line('      <Header />', C),
                line('      <Shop />', C),
                line('    </CartContext.Provider>'),
                line('  );'),
                line('}'),
                line(''),
                line('function Header() {', C),
                line('  const { cart } = useContext(CartContext);', X),
                line('  return <p>🛒 {cart.length}</p>;', S),
                line('}'),
                line(''),
                line('function Shop() {', C),
                line('  const { cart, setCart } = useContext(CartContext);', X),
                line('  return PRODUCTS.map(p => (', L),
                line('    <button key={p.id} onClick={() => setCart([...cart, p])}>{p.name}</button>', L, S),
                line('  ));'),
                line('}'),
            ],
            needs: {
                state: ['კალათა იცვლება და ეკრანმა უნდა გააყოლოს: cart ინახავს ნივთებს, setCart კი ამატებს.', 'The cart changes and the screen must follow: cart holds the items and setCart adds to it.'],
                context: ['რიცხვი Header-შია, ღილაკები Shop-ში: ორივეს ერთი და იგივე cart სჭირდება. Context მას ორივემდე პირდაპირ მიიტანს, props-ის ჯაჭვის გარეშე.', 'The count is in Header and the buttons are in Shop: both need the same cart. Context brings it straight to both, without a chain of props.'],
                lists: ['პროდუქტები მასივშია: PRODUCTS.map თითოს ღილაკად აქცევს, key კი მათ ერთმანეთისგან ასხვავებს.', 'The products are an array: PRODUCTS.map turns each into a button, and the key tells them apart.'],
                components: ['App, Header და Shop ცალკე ბლოკებია, თითო თავის საქმეს აკეთებს.', 'App, Header and Shop are separate blocks, each doing its own job.'],
            },
            maybe: {
                effects: ['თუ კალათა გადატვირთვის მერეც უნდა დარჩეს, useEffect მას localStorage-ში ჩაწერდა. არჩევითი გაუმჯობესებაა.', 'To keep the cart after a reload, useEffect could write it to localStorage. It is an optional improvement.'],
            },
            no: {
                router: ['გვერდი ერთია, მისამართი არ იცვლება.', 'There is one page; the address does not change.'],
                forms: ['მომხმარებელი არაფერს წერს, მხოლოდ ღილაკებს აჭერს.', 'The user types nothing and only presses buttons.'],
                query: ['პროდუქტები კოდშია (PRODUCTS), სერვერს არავინ ეკითხება.', 'The products are in the code (PRODUCTS); no server is asked.'],
            },
            async run(out, step) {
                const wrap = el('div', 'pd-shop');
                const header = el('div', 'pd-shop__head', '<b>Header</b><span class="pd-badge">🛒 <output>0</output></span>');
                const shop = el('div', 'pd-shop__items');
                const products = ['ბალახი', 'ქოთანი', 'სასუქი'];
                const buttons = products.map((name) => { const b = el('button', 'btn btn--sm', name); shop.append(b); return b; });
                wrap.append(header, shop);
                out.append(wrap);
                const say = caption(out);
                const count = header.querySelector('output');
                let n = 0;

                say('App-ში cart ცარიელია. Provider მას Header-სა და Shop-ს უზიარებს.', 'In App the cart is empty. The Provider shares it with Header and Shop.');
                await step([2, 7]);
                await step(5);
                await wait(400);
                for (const i of [0, 2, 0]) {
                    await press(buttons[i]);
                    say(`„${products[i]}“: Shop-ი cart-ს useContext-ით კითხულობს და setCart-ით ახალ მასივს ინახავს.`, `“${['Plant', 'Pot', 'Fertiliser'][i]}”: Shop reads the cart with useContext and stores a new array with setCart.`);
                    await step([18, 20]);
                    n++;
                    say('Header-ი იმავე Context-ს კითხულობს, ამიტომ თვითონ ახლდება.', 'Header reads the same Context, so it updates by itself.');
                    await step([13, 14]);
                    count.textContent = n;
                    bump(count);
                    await wait(300);
                }
                return ['Header და Shop ერთმანეთს არ იცნობენ, ორივე Context-ს ეკითხება.', 'Header and Shop do not know each other; both ask the Context.'];
            },
        },

        /* ---------- 11. the browser tab ---------- */
        {
            id: 'title',
            title: ['სათაური ბრაუზერის ჩანართში', 'The browser tab’s title'],
            story: ['მოწონებების ღილაკს რიცხვი აქვს. იგივე რიცხვი ბრაუზერის ჩანართის სათაურშიც უნდა ჩანდეს: „მოწონებები: 3“.', 'A like button has a number. The same number must also show in the browser tab’s title: “Likes: 3”.'],
            lines: [
                line('function Likes() {', C),
                line('  const [likes, setLikes] = useState(0);', S),
                line('  useEffect(() => {', E),
                line("    document.title = 'მოწონებები: ' + likes;", E),
                line('  }, [likes]);', E),
                line('  return <button onClick={() => setLikes(likes + 1)}>♥ {likes}</button>;', S),
                line('}'),
            ],
            needs: {
                state: ['რიცხვი დაჭერებს შორის უნდა „ახსოვდეს“ და ეკრანმა უნდა გააყოლოს: likes ამას აკეთებს.', 'The number must be remembered between clicks and the screen must follow: likes does that.'],
                effects: ['document.title ბრაუზერის საკუთარი ობიექტია, რენდერის ნაწილი არ არის. useEffect მას რენდერის შემდეგ ანახლებს, [likes] კი ამბობს, როდის: მხოლოდ likes-ის შეცვლისას.', 'document.title belongs to the browser itself, not to rendering. useEffect updates it after the render, and [likes] says when: only when likes changes.'],
                components: ['Likes ცალკე ბლოკია, რომელსაც ბევრგან ჩასვამ.', 'Likes is a block of its own that you can drop in many places.'],
            },
            maybe: {},
            no: {
                lists: ['ერთი ღილაკია, გასამეორებელი არაფერი.', 'One button, nothing to repeat.'],
                query: ['რიცხვი ბრაუზერშია, სერვერს არავინ ეკითხება.', 'The number is in the browser; no server is asked.'],
                context: ['ყველაფერი ერთ კომპონენტშია.', 'Everything is in one component.'],
            },
            async run(out, step) {
                const row = el('div', 'pd-row');
                const btn = el('button', 'btn btn--primary', '♥ 0');
                row.append(btn);
                const br = Kit.browser(out, 'localhost:5173');
                br.page.innerHTML = '<span class="pd-tag">ჩანართი · tab: React App</span>';
                const tab = br.page.firstChild;
                out.insertBefore(row, br.root);
                const say = caption(out);
                let likes = 0;

                await step([0, 1]);
                say('პირველი რენდერი: ღილაკი ჩანს. useEffect კი ეკრანის დახატვის შემდეგ ეშვება.', 'The first render: the button shows. useEffect runs after the screen is drawn.');
                await step(5);
                await step([2, 4]);
                tab.textContent = 'ჩანართი · tab: მოწონებები: 0';
                bump(tab);
                for (let i = 0; i < 3; i++) {
                    await press(btn);
                    likes++;
                    say('likes შეიცვალა: კომპონენტი ხელახლა ირენდერება, ეფექტი კი რენდერის შემდეგ ბრაუზერის სათაურს ცვლის.', 'likes changed: the component renders again and, after the render, the effect updates the browser’s title.');
                    await step(1);
                    btn.textContent = `♥ ${likes}`;
                    await step([2, 4]);
                    tab.textContent = `ჩანართი · tab: მოწონებები: ${likes}`;
                    bump(tab);
                    await wait(250);
                }
                return null;
            },
        },

        /* ---------- 12. a form that moves on ---------- */
        {
            id: 'login',
            title: ['შესვლის ფორმა', 'Login form'],
            story: ['ფორმაში ელფოსტა და პაროლია (მინიმუმ 6 სიმბოლო). თუ ორივე სწორია, მომხმარებელი /profile გვერდზე უნდა გადავიდეს.', 'The form has an email and a password (at least 6 characters). If both are valid, the user must move on to the /profile page.'],
            lines: [
                line('const schema = z.object({', F),
                line('  email: z.string().email(),', F),
                line('  password: z.string().min(6),', F),
                line('});'),
                line(''),
                line('function Login() {', C),
                line('  const navigate = useNavigate();', R),
                line('  const { register, handleSubmit } = useForm({ resolver: zodResolver(schema) });', F),
                line('  return ('),
                line("    <form onSubmit={handleSubmit(() => navigate('/profile'))}>", F, R),
                line("      <input {...register('email')} />", F),
                line("      <input type=\"password\" {...register('password')} />", F),
                line('      <button>შესვლა</button>'),
                line('    </form>'),
                line('  );'),
                line('}'),
            ],
            needs: {
                forms: ['სქემა ერთ ადგილას აღწერს წესებს, handleSubmit კი ფუნქციას მხოლოდ მაშინ იძახებს, როცა ორივე ველი გავიდა შემოწმებაზე.', 'The schema describes the rules in one place, and handleSubmit calls the function only when both fields pass the check.'],
                router: ['წარმატების შემდეგ მისამართი უნდა შეიცვალოს: navigate("/profile") გვერდს გადატვირთვის გარეშე ცვლის.', 'After success the address must change: navigate("/profile") switches the page without a reload.'],
                components: ['Login ცალკე გვერდია და ცალკე ბლოკიც.', 'Login is a page and a block of its own.'],
            },
            maybe: {
                query: ['თუ პაროლი სერვერზე უნდა შემოწმდეს, useMutation გამოგადგება. ამ ამოცანაში მხოლოდ ფორმის შემოწმებაა.', 'If the password must be checked on a server, useMutation would help. This task only validates the form.'],
            },
            no: {
                state: ['ველების მნიშვნელობებს React Hook Form ინახავს.', 'React Hook Form keeps the field values.'],
                lists: ['ფორმას ბევრი ერთნაირი ელემენტი არ აქვს, შეცდომების ჩვენებაც ამ ამოცანაში არ გვჭირდება.', 'The form has no crowd of similar items, and showing the errors is not required in this task.'],
                effects: ['ყველაფერი submit-ზე ხდება, რენდერის შემდეგ არაფერი უნდა გაეშვას.', 'Everything happens on submit; nothing has to run after a render.'],
            },
            async run(out, step) {
                const br = Kit.browser(out, '/login');
                const form = el('div', 'pd-form');
                const mail = Kit.input('ელფოსტა');
                const pass = Kit.input('პაროლი');
                const btn = el('button', 'btn btn--primary', 'შესვლა');
                form.append(mail.box, pass.box, btn);
                br.page.append(form);
                const say = caption(out);

                await step([0, 3]);
                await step([5, 7]);
                say('მომხმარებელი არასწორ მონაცემს წერს.', 'The user types invalid data.');
                await mail.type('ana');
                await pass.type('123', 60);
                await press(btn);
                await step(9);
                say('სქემამ უარყო: handleSubmit ფუნქციას არ იძახებს, მისამართი იგივე რჩება.', 'The schema refused: handleSubmit does not call the function and the address stays the same.');
                await wait(900);
                mail.set('');
                pass.set('');
                say('სწორი მონაცემი.', 'Valid data.');
                await mail.type('ana@mail.ge', 50);
                await pass.type('secret1', 60);
                await press(btn);
                await step([1, 2]);
                await step(9);
                say('სქემა გაიარა: ფუნქცია გაეშვა და navigate გვერდს ცვლის.', 'The schema passed: the function ran and navigate switches the page.');
                await step(6);
                br.go('/profile');
                br.canGoBack(true);
                form.innerHTML = '<h4>პროფილი · Profile</h4><p class="demo-note">გამარჯობა, ana@mail.ge!</p>';
                bump(form);
                return null;
            },
        },
    ];
})();
