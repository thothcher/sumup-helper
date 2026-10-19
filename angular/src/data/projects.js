'use strict';

/* =========================================================
   PROJECTS — data for the fifth level: a real task, and the topics it needs.

   The student reads a task ("a price label") and switches on the topics that solving
   it takes. Every text is a [Georgian, English] pair.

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
    components: ['UI ცალკე ბლოკებადაა დაყოფილი, რომლებიც ბევრგან გამოიყენება?', 'Is the UI split into separate blocks that are reused in many places?'],
    bindings: ['კლასსა და შაბლონს შორის მნიშვნელობა ან ივენთი უნდა გადაიცეს?', 'Must a value or an event travel between the class and the template?'],
    signals: ['რაღაც იცვლება და ეკრანმა უნდა გააყოლოს?', 'Does something change, and must the screen follow?'],
    control: ['ბევრი ერთნაირი ელემენტია, ან რაღაც ხან უნდა ჩანდეს, ხან არა?', 'Many similar items, or something that sometimes shows and sometimes does not?'],
    io: ['მშობელსა და შვილ კომპონენტს შორის მონაცემი უნდა გადაიცეს?', 'Must data pass between a parent and a child component?'],
    directives: ['უკვე არსებულ ელემენტს ახალი ქცევა უნდა დაემატოს?', 'Must an existing element get a new behaviour?'],
    pipes: ['მნიშვნელობა ეკრანზე სხვა სახით უნდა გამოჩნდეს: თარიღი, თანხა, რეგისტრი?', 'Must a value look different on screen: a date, an amount, letter case?'],
    services: ['ერთი მონაცემი ან ლოგიკა ბევრ ადგილას უნდა გამოვიყენოთ?', 'Must one piece of data or logic be used in many places?'],
    router: ['რამდენიმე გვერდია და მისამართი უნდა იცვლებოდეს?', 'Are there several pages, and must the address change?'],
    http: ['მონაცემი სერვერიდან მოდის ან სერვერზე უნდა გაიგზავნოს?', 'Does data come from a server, or must it be sent to one?'],
};

/** Why a topic is not needed, when a task has nothing more specific to say. */
const NO_BECAUSE = {
    components: ['ამოცანა ერთი ბლოკის ზომისაა: გასამეორებელი ხედი არ გვჭირდება.', 'The task is the size of one block: no reusable view is needed.'],
    bindings: ['კლასსა და შაბლონს შორის გადასაცემი არაფერია.', 'There is nothing to pass between the class and the template.'],
    signals: ['არაფერი იცვლება, რასაც ეკრანმა უნდა გააყოლოს.', 'Nothing changes that the screen would have to follow.'],
    control: ['არც ბევრი ერთნაირი ელემენტია, არც რამეს დამალვა-გამოჩენა.', 'No crowd of similar items, and nothing that hides and shows.'],
    io: ['ერთმანეთს მშობელი და შვილი კომპონენტი არ ელაპარაკება.', 'No parent and child component talk to each other.'],
    directives: ['ელემენტს ახალი ქცევა არ ემატება.', 'No element gets a new behaviour.'],
    pipes: ['მნიშვნელობა იმავე სახით ჩანს, როგორიც არის: ფორმატირება არ გვჭირდება.', 'The value shows as it is: no formatting is needed.'],
    services: ['მონაცემს მხოლოდ ერთი კომპონენტი იყენებს: სერვისი ზედმეტია.', 'Only one component uses the data: a service would be overkill.'],
    router: ['გვერდი ერთია, მისამართი არ იცვლება.', 'There is one page, and the address does not change.'],
    http: ['მონაცემი კოდშია, სერვერს არავინ ეკითხება.', 'The data is in the code; no server is asked.'],
};

const PROJECTS = (() => {
    const C = 'components', B = 'bindings', S = 'signals', T = 'control', I = 'io', D = 'directives', P = 'pipes', V = 'services', R = 'router', H = 'http';
    const line = (code, ...topics) => ({ code, topics });
    const { el, wait, server, caption, press, bump } = Kit;

    return [
        /* ---------- 1. the smallest one ---------- */
        {
            id: 'counter',
            title: ['მორწყვის მთვლელი', 'Watering counter'],
            story: ['ღილაკზე რიცხვი წერია: რამდენჯერ მოირწყა მცენარე. ყოველ დაჭერაზე ის 1-ით უნდა გაიზარდოს.', 'A button shows a number: how many times the plant was watered. Each click must raise it by 1.'],
            lines: [
                line('@Component({', C),
                line("  selector: 'app-counter',", C),
                line('  template: `<button (click)="inc()">{{ count() }}</button>`,', B),
                line('})'),
                line('export class Counter {', C),
                line('  count = signal(0);', S),
                line('  inc() { this.count.update(c => c + 1); }', S),
                line('}'),
            ],
            needs: {
                components: ['Counter ცალკე ბლოკია: selector-ით მას ნებისმიერ შაბლონში ჩასვამ.', 'Counter is a block of its own: with its selector you can drop it into any template.'],
                bindings: ['(click) ღილაკის ივენთს კლასის inc()-ს აკავშირებს, {{ }} კი კლასის რიცხვს ეკრანზე აჩვენებს.', '(click) connects the button’s event to inc() in the class, and {{ }} shows the class’s number on screen.'],
                signals: ['count სიგნალია: update() მას ცვლის და Angular მხოლოდ იმ ადგილს ხატავს თავიდან, სადაც count() იკითხება.', 'count is a signal: update() changes it, and Angular redraws only the place that reads count().'],
            },
            maybe: {},
            no: {
                control: ['ერთი ღილაკია. გასამეორებელი ან დასამალი არაფერია.', 'It is one button: nothing to repeat or hide.'],
                http: ['რიცხვი ბრაუზერში ინახება და იცვლება. სერვერი არ გვჭირდება.', 'The number lives and changes in the browser. No server is needed.'],
            },
            async run(out, step) {
                const row = el('div', 'pd-row');
                const btn = el('button', 'btn btn--primary', '0');
                const tag = el('code', 'pd-tag', 'განახლდა: მხოლოდ {{ count() }}');
                row.append(btn, tag);
                out.append(row);
                const say = caption(out);
                let n = 0;
                await step([0, 4]);
                say('კომპონენტი გვერდზე ჩაჯდა, count() 0-ს აბრუნებს.', 'The component sits on the page, and count() returns 0.');
                for (let i = 0; i < 3; i++) {
                    await press(btn);
                    say('დაჭერა: (click) inc()-ს იძახებს, update() ახალ რიცხვს ინახავს.', 'A click: (click) calls inc(), and update() stores the new number.');
                    await step([2, 6]);
                    n++;
                    say('სიგნალი შეიცვალა: Angular იმ ერთ ადგილს ახლებს, სადაც count() იკითხება.', 'The signal changed: Angular refreshes the one place where count() is read.');
                    await step(2);
                    btn.textContent = n;
                    bump(btn);
                    bump(tag);
                    await wait(250);
                }
                btn.addEventListener('click', () => { n++; btn.textContent = n; });
                return ['ახლა შენ სცადე: დააჭირე ღილაკს.', 'Now you try: press the button.'];
            },
        },

        /* ---------- 2. a list you can grow ---------- */
        {
            id: 'list',
            title: ['მცენარეების სია', 'List of plants'],
            story: ['ველში მცენარის სახელს წერ, „დამატებას“ აჭერ და სახელი სიაში ჩნდება. სანამ არაფერი დაგიმატებია, წარწერა „სათბური ცარიელია“ უნდა ჩანდეს.', 'You type a plant name, press “Add”, and it appears in the list. Until you add something, the text “The greenhouse is empty” must show.'],
            lines: [
                line('@Component({', C),
                line("  selector: 'app-plants',", C),
                line('  imports: [FormsModule],', B),
                line('  template: `', B),
                line('    <input [(ngModel)]="name" />', B),
                line('    <button (click)="add()">დამატება</button>', B),
                line('    <ul>'),
                line('      @for (p of plants(); track p) {', T),
                line('        <li>{{ p }}</li>', B),
                line('      } @empty {', T),
                line('        <li>სათბური ცარიელია</li>', T),
                line('      }'),
                line('    </ul>'),
                line('  `,'),
                line('})'),
                line('export class Plants {', C),
                line("  name = '';"),
                line('  plants = signal<string[]>([]);', S),
                line("  add() { this.plants.update(l => [...l, this.name]); this.name = ''; }", S),
                line('}'),
            ],
            needs: {
                bindings: ['[(ngModel)] ველის ტექსტს კლასის name-თან ორივე მიმართულებით აკავშირებს, (click) ღილაკს, {{ }} კი სახელს სიაში აჩვენებს.', '[(ngModel)] ties the box’s text to name in the class in both directions, (click) the button, and {{ }} shows the name in the list.'],
                signals: ['სია იცვლება და ეკრანმა უნდა გააყოლოს: plants სიგნალია, update ახალ მასივს ინახავს.', 'The list changes and the screen must follow: plants is a signal, and update stores a new array.'],
                control: ['სიის სიგრძე წინასწარ არ ვიცით: @for თითოს li-დ აქცევს, @empty კი ცარიელ სიას ამუშავებს.', 'We do not know the length of the list: @for turns each into an li, and @empty handles the empty list.'],
                components: ['Plants ერთი ბლოკია, სადაც ველიც, ღილაკიც და სიაც ერთად ცხოვრობს.', 'Plants is one block where the box, the button and the list live together.'],
            },
            maybe: {
                pipes: ['თუ სახელები დიდი ასოებით გინდა გამოჩნდეს, uppercase pipe გამოგადგება. ამოცანა ამას არ ითხოვს.', 'If you want the names in capitals, the uppercase pipe would do. The task does not ask for it.'],
            },
            no: {
                io: ['ყველაფერი ერთ კომპონენტშია: მშობელი და შვილი არ გვყავს.', 'Everything is in one component: there is no parent and child.'],
                services: ['სიას მხოლოდ ეს კომპონენტი იყენებს.', 'Only this component uses the list.'],
                router: ['გვერდი ერთია.', 'There is one page.'],
            },
            async run(out, step) {
                const input = Kit.input('მცენარის სახელი');
                const add = el('button', 'btn btn--primary', 'დამატება');
                const row = el('div', 'pd-row');
                row.append(input.box, add);
                const ul = el('ul', 'pd-list');
                ul.append(el('li', 'is-empty', 'სათბური ცარიელია'));
                out.append(row, ul);
                const say = caption(out);
                const plants = [];

                say('სია ცარიელია, ამიტომ @empty ბლოკი ჩანს.', 'The list is empty, so the @empty block shows.');
                await step([7, 10]);
                for (const word of ['პიტნა', 'ბაზილიკი', 'რეჰანი']) {
                    await input.type(word);
                    say('[(ngModel)] ყოველი ასოს შემდეგ name-ს ანახლებს.', '[(ngModel)] updates name after every letter.');
                    await step(4);
                    await press(add);
                    say('(click): add() ახალ მასივს ქმნის და plants-ს ანახლებს.', '(click): add() builds a new array and updates plants.');
                    await step([5, 18]);
                    plants.push(word);
                    input.set('');
                    ul.replaceChildren(...plants.map(p => el('li', '', p)));
                    bump(ul);
                    await step([7, 8]);
                    await wait(250);
                }
                return null;
            },
        },

        /* ---------- 3. parent and child ---------- */
        {
            id: 'card',
            title: ['მცენარის ბარათი', 'Plant card'],
            story: ['ბარათი მშობლისგან იღებს მცენარეს და აჩვენებს მის სახელს. ბარათზე „მორწყვას“ რომ დააჭირო, მშობელმა უნდა გაიგოს, რომელი მცენარე მოირწყა.', 'A card receives a plant from its parent and shows its name. When “Water” is pressed on the card, the parent must learn which plant was watered.'],
            lines: [
                line('// plant-card.ts'),
                line('@Component({', C),
                line("  selector: 'app-plant-card',", C),
                line('  template: `', B),
                line('    <b>{{ plant().name }}</b>', B),
                line('    <button (click)="watered.emit(plant().name)">მორწყვა</button>', B, I),
                line('  `,'),
                line('})'),
                line('export class PlantCard {', C),
                line('  plant = input.required<Plant>();', I),
                line('  watered = output<string>();', I),
                line('}'),
                line(''),
                line('// greenhouse.html'),
                line('<app-plant-card [plant]="mint" (watered)="log($event)" />', I, B),
            ],
            needs: {
                io: ['input() მშობლისგან მცენარეს იღებს, output() კი მშობელს ეუბნება, რომ მორწყვა მოხდა. ასე ბარათი თვითონ არაფერს იცნობს და ყოველ მშობელთან ერთნაირად მუშაობს.', 'input() takes the plant from the parent, and output() tells the parent that watering happened. The card knows nothing else and works with any parent.'],
                components: ['PlantCard ცალკე ბლოკია, რომელსაც მშობლის შაბლონში selector-ით ჩასვამ.', 'PlantCard is a block of its own that you drop into the parent’s template with its selector.'],
                bindings: ['[plant] მონაცემს ბარათს გადასცემს, (watered) მის ივენთს იჭერს, {{ }} კი სახელს აჩვენებს.', '[plant] hands the data to the card, (watered) catches its event, and {{ }} shows the name.'],
            },
            maybe: {},
            no: {
                signals: ['ამ ამოცანაში არაფერი იცვლება: ბარათი უბრალოდ აჩვენებს და ატყობინებს.', 'Nothing changes in this task: the card just shows and reports.'],
                services: ['ბარათი მხოლოდ მშობელს ელაპარაკება. საერთო სერვისი არ გვჭირდება.', 'The card only talks to its parent. No shared service is needed.'],
                http: ['მცენარე უკვე მშობელშია, სერვერს არავინ ეკითხება.', 'The plant is already in the parent; no server is asked.'],
            },
            async run(out, step) {
                const parent = el('div', '', '<h5>მშობელი · Parent</h5><code>mint = { name: "პიტნა" }</code><pre class="demo-console" data-log>log: —</pre>');
                const child = el('div', '', '<h5>ბარათი · Card</h5><b>პიტნა</b>');
                const btn = el('button', 'btn btn--sm btn--primary', 'მორწყვა');
                child.append(btn);
                const pair = el('div', 'pd-pair');
                pair.append(parent, child);
                out.append(pair);
                const say = caption(out);
                const log = parent.querySelector('[data-log]');

                say('მშობელი ბარათს მცენარეს [plant]-ით გადასცემს.', 'The parent hands the plant to the card with [plant].');
                await step(14);
                await step(9);
                await step(4);
                await wait(500);
                await press(btn);
                say('დაჭერა: ბარათი watered.emit(...)-ით მშობელს ეუბნება, რა მოხდა.', 'A click: the card tells its parent what happened with watered.emit(...).');
                await step(5);
                await step(10);
                await wait(300);
                say('მშობელი (watered)-ით ივენთს იჭერს და log($event)-ს იძახებს.', 'The parent catches the event with (watered) and calls log($event).');
                await step(14);
                log.textContent = "log: 'პიტნა' მოირწყა";
                bump(log);
                return null;
            },
        },

        /* ---------- 4. behaviour for any element ---------- */
        {
            id: 'highlight',
            title: ['ნათება მაუსზე', 'Glow on hover'],
            story: ['სიის ნებისმიერ ელემენტს, რომელსაც ატრიბუტი appHighlight აქვს, მაუსის მიტანისას ოქროსფერი ფონი უნდა გაუჩნდეს და მოშორებისას გაუქრეს.', 'Any element of a list that has the attribute appHighlight must get a golden background when the mouse enters and lose it when the mouse leaves.'],
            lines: [
                line('@Directive({', D),
                line("  selector: '[appHighlight]',", D),
                line('  host: {', D),
                line("    '(mouseenter)': 'on.set(true)',", D, S),
                line("    '(mouseleave)': 'on.set(false)',", D, S),
                line("    '[style.background]': \"on() ? 'gold' : null\",", D, S),
                line('  },'),
                line('})'),
                line('export class Highlight {', D),
                line('  on = signal(false);', S),
                line('}'),
                line(''),
                line('<li appHighlight>პიტნა</li>', D),
            ],
            needs: {
                directives: ['ამ ქცევას არსებული li-ს უნდა მივცეთ და საკუთარი ხედი არ გვჭირდება. დირექტივა ატრიბუტით ნებისმიერ ელემენტზე ჯდება, host კი ელემენტის ივენთებს და სტილებს მართავს.', 'We must give this behaviour to an existing li and need no view of our own. A directive fits any element through an attribute, and host drives the element’s events and styles.'],
                signals: ['on „ანთია თუ არა“ მდგომარეობას ინახავს: mouseenter მას ცვლის და ფონიც თავისით იცვლება.', 'on holds “lit or not”: mouseenter changes it and the background follows by itself.'],
            },
            maybe: {},
            no: {
                components: ['ახალი ხედი არ იქმნება: ქცევა უკვე არსებულ ელემენტს ემატება და კომპონენტი ზედმეტია.', 'No new view is made: the behaviour joins an existing element, so a component is overkill.'],
                io: ['მშობელი და შვილი კომპონენტი არ გვყავს.', 'There is no parent and child component.'],
                pipes: ['მნიშვნელობის ფორმატირება აქ არ ხდება.', 'No value is formatted here.'],
            },
            async run(out, step) {
                const ul = el('ul', 'pd-list');
                const names = ['პიტნა', 'ბაზილიკი', 'რეჰანი'];
                const items = names.map((n) => { const li = el('li', 'pd-glow', n); ul.append(li); return li; });
                out.append(ul);
                const say = caption(out);
                await step([0, 2]);
                for (const li of items) {
                    say('მაუსი ელემენტზე შევიდა: mouseenter on-ს ჩართავს.', 'The mouse entered the element: mouseenter switches on on.');
                    await step(3);
                    li.classList.add('is-glow');
                    await step([5, 9]);
                    await wait(450);
                    say('მაუსი გავიდა: mouseleave on-ს გამორთავს.', 'The mouse left: mouseleave switches on off.');
                    await step(4);
                    li.classList.remove('is-glow');
                    await wait(250);
                }
                items.forEach((li) => {
                    li.addEventListener('pointerenter', () => li.classList.add('is-glow'));
                    li.addEventListener('pointerleave', () => li.classList.remove('is-glow'));
                });
                return ['ახლა შენ სცადე: მიიტანე მაუსი სიის ელემენტებთან.', 'Now you try: move the mouse over the items.'];
            },
        },

        /* ---------- 5. one tiny directive ---------- */
        {
            id: 'autofocus',
            title: ['ველი ავტოფოკუსით', 'Auto-focused field'],
            story: ['გვერდის გახსნისთანავე კურსორი სახელის ველში უნდა იდგეს, რომ მომხმარებელმა მაშინვე წერა დაიწყოს. ეს ქცევა ბევრ ველზე გვინდა.', 'The moment the page opens, the cursor must sit in the name field so the user can start typing. We want this behaviour on many fields.'],
            lines: [
                line("@Directive({ selector: '[appAutofocus]' })", D),
                line('export class Autofocus {', D),
                line('  private el = inject(ElementRef<HTMLInputElement>);', D),
                line('  constructor() {', D),
                line('    afterNextRender(() => this.el.nativeElement.focus());', D),
                line('  }'),
                line('}'),
                line(''),
                line('<input appAutofocus placeholder="მცენარის სახელი" />', D),
            ],
            needs: {
                directives: ['ქცევა ბევრ ველზე უნდა ჩაჯდეს და ველებს ახალი ხედი არ სჭირდებათ: ატრიბუტიანი დირექტივა ზუსტად ამას აკეთებს. ElementRef თვითონ ველამდე მიგვიყვანს, afterNextRender კი ელოდება, სანამ ელემენტი ეკრანზე დაიხატება.', 'The behaviour must sit on many fields that need no new view: an attribute directive does exactly that. ElementRef leads to the field itself, and afterNextRender waits until the element is drawn.'],
            },
            maybe: {
                components: ['თუ ფორმას ცალკე ბლოკად ააწყობ, კომპონენტი გამოგადგება. დირექტივა ამის გარეშეც იმუშავებს.', 'If you build the form as a block of its own, a component helps. The directive works without it.'],
            },
            no: {
                signals: ['დირექტივაში არაფერი იცვლება: ფოკუსი ერთხელ ისმება.', 'Nothing changes in the directive: focus is set once.'],
                bindings: ['ველში მონაცემი არ გადადის: ბრძანება ერთხელ სრულდება.', 'No data moves into the field: one command runs once.'],
                control: ['ერთი ველია, გასამეორებელი არაფერი.', 'One field, nothing to repeat.'],
            },
            async run(out, step) {
                const name = Kit.input('მცენარის სახელი');
                const other = Kit.input('სხვა ველი');
                name.box.querySelector('.pd-caret').style.visibility = 'hidden';
                const wrap = el('div', 'pd-form');
                wrap.append(name.box, other.box);
                out.append(wrap);
                const say = caption(out);
                other.box.querySelector('.pd-caret').style.visibility = 'hidden';

                say('გვერდი ჩაიტვირთა, არც ერთ ველში კურსორი არ დგას.', 'The page loaded; no field has the cursor.');
                await step(8);
                await wait(500);
                say('დირექტივა ელემენტს პოულობს და afterNextRender მას დახატვის შემდეგ ფოკუსს აძლევს.', 'The directive finds the element and afterNextRender gives it focus after it is drawn.');
                await step([2, 4]);
                name.box.classList.add('is-focus');
                name.box.querySelector('.pd-caret').style.visibility = 'visible';
                bump(name.box);
                return ['appAutofocus ნებისმიერ ველზე ერთი ატრიბუტით მუშაობს.', 'appAutofocus works on any field with a single attribute.'];
            },
        },

        /* ---------- 6. shared state ---------- */
        {
            id: 'sensor',
            title: ['ერთი სენსორი ორ პანელზე', 'One sensor, two panels'],
            story: ['სათბურს ორი პანელი აქვს: ფანჯრის და კარის. ორივე ერთსა და იმავე ტემპერატურას აჩვენებს და ორივეს „+1“ ღილაკი აქვს. ერთზე დაჭერისას ორივე უნდა განახლდეს.', 'The greenhouse has two panels: window and door. Both show the same temperature and both have a “+1” button. Pressing one must update both.'],
            lines: [
                line("@Injectable({ providedIn: 'root' })", V),
                line('export class SensorService {', V),
                line('  temp = signal(21);', S),
                line('  warm() { this.temp.update(t => t + 1); }', S),
                line('}'),
                line(''),
                line('@Component({', C),
                line("  selector: 'app-panel',", C),
                line('  template: `{{ sensor.temp() }}°C <button (click)="sensor.warm()">+1</button>`,', B),
                line('})'),
                line('export class Panel {', C),
                line('  sensor = inject(SensorService);', V),
                line('}'),
                line(''),
                line('<app-panel /> <app-panel />', C),
            ],
            needs: {
                services: ['ორივე პანელს ერთი და იგივე სენსორი სჭირდება. providedIn: \'root\' სერვისის ერთ ეგზემპლარს ქმნის, inject() კი ორივე პანელს სწორედ მას აძლევს.', 'Both panels need the same sensor. providedIn: \'root\' makes one instance of the service, and inject() hands exactly that one to both panels.'],
                signals: ['temp იცვლება და ორივე ეკრანმა უნდა გააყოლოს: სიგნალს ვინც კითხულობს, ყველა თავისით ახლდება.', 'temp changes and both screens must follow: everything that reads the signal refreshes by itself.'],
                components: ['Panel ერთხელ იწერება და ორჯერ ჯდება გვერდზე.', 'Panel is written once and sits twice on the page.'],
                bindings: ['(click) ღილაკს სერვისს აკავშირებს, {{ }} ტემპერატურას აჩვენებს.', '(click) connects the button to the service, and {{ }} shows the temperature.'],
            },
            maybe: {},
            no: {
                io: ['პანელებს ერთმანეთისთვის არაფერი გადაუცია props-ის ან output-ის გზით: მათ სერვისი აკავშირებს.', 'The panels pass nothing to each other through input or output: the service connects them.'],
                router: ['გვერდი ერთია.', 'There is one page.'],
                http: ['ტემპერატურა სერვისშივეა, სერვერს არავინ ეკითხება.', 'The temperature is in the service; no server is asked.'],
            },
            async run(out, step) {
                const mk = (title) => {
                    const panel = el('div', '', `<h5>${title}</h5><b class="pd-count">21°C</b>`);
                    const btn = el('button', 'btn btn--sm btn--primary', '+1');
                    panel.append(btn);
                    return { panel, btn, num: panel.querySelector('b') };
                };
                const a = mk('app-panel · ფანჯარა');
                const b = mk('app-panel · კარი');
                const pair = el('div', 'pd-pair');
                pair.append(a.panel, b.panel);
                const svc = el('code', 'pd-tag', 'SensorService (1 ეგზემპლარი): temp = 21');
                out.append(pair, svc);
                const say = caption(out);
                let t = 21;

                say('ორივე პანელი inject()-ით ერთსა და იმავე სერვისს იღებს.', 'Both panels get the same service with inject().');
                await step([0, 1]);
                await step(11);
                await wait(400);
                for (const who of [a, b, a]) {
                    await press(who.btn);
                    say('დაჭერა: warm() ერთადერთ temp სიგნალს ცვლის.', 'A click: warm() changes the one and only temp signal.');
                    await step(3);
                    t++;
                    svc.textContent = `SensorService (1 ეგზემპლარი): temp = ${t}`;
                    bump(svc);
                    await wait(300);
                    say('ორივე პანელი temp()-ს კითხულობს, ამიტომ ორივე ახლდება.', 'Both panels read temp(), so both refresh.');
                    a.num.textContent = b.num.textContent = `${t}°C`;
                    bump(a.num);
                    bump(b.num);
                    await step(8);
                    await wait(300);
                }
                return null;
            },
        },

        /* ---------- 7. a page with a parameter ---------- */
        {
            id: 'plantpage',
            title: ['მცენარის გვერდი', 'Plant page'],
            story: ['მისამართზე /plants/7 უნდა გაიხსნას მე-7 მცენარის გვერდი და მასზე ეწეროს „მცენარე #7“. მისამართში ნომერი რომ შეიცვალოს, გვერდიც მას უნდა მიჰყვეს.', 'The address /plants/7 must open the page of plant 7, showing “Plant #7”. When the number in the address changes, the page must follow it.'],
            lines: [
                line('export const routes: Routes = [', R),
                line("  { path: 'plants/:id', component: PlantPage },", R),
                line('];'),
                line('// provideRouter(routes, withComponentInputBinding())', R),
                line(''),
                line('@Component({', C),
                line("  selector: 'app-plant-page',", C),
                line('  template: `<h1>მცენარე #{{ id() }}</h1>`,', B),
                line('})'),
                line('export class PlantPage {', C),
                line('  id = input.required<string>();', I, R),
                line('}'),
            ],
            needs: {
                router: ['გვერდი URL-ით უნდა გაიხსნას და ნომერი მისამართიდან უნდა წამოვიდეს: plants/:id მარშრუტი სწორედ ამას აკეთებს.', 'The page must open by URL, and the number must come from the address: the route plants/:id does exactly that.'],
                io: ['withComponentInputBinding-ით Router :id-ს კომპონენტის input()-ში წერს, ამიტომ id() ისე იკითხება, როგორც ნებისმიერი input.', 'With withComponentInputBinding the Router writes :id into the component’s input(), so id() reads like any other input.'],
                components: ['PlantPage გვერდია და გვერდი კომპონენტია: მარშრუტი მას component-ად იღებს.', 'PlantPage is a page, and a page is a component: the route takes it as its component.'],
                bindings: ['{{ id() }} მისამართიდან მოსულ ნომერს გვერდზე აჩვენებს.', '{{ id() }} shows the number that came from the address.'],
            },
            maybe: {
                http: ['რეალურ პროექტში id-ით სერვერიდან მცენარეს წამოიღებდი. ამ ამოცანაში მხოლოდ ნომერი ჩანს.', 'In a real project you would fetch the plant by id from a server. This task only shows the number.'],
            },
            no: {
                signals: ['id() input-ის სიგნალია და Router მას თვითონ ანახლებს: ჩვენ სიგნალი არ გვიქმნია.', 'id() is the input’s signal and the Router updates it itself: we created no signal.'],
                services: ['ნომერი URL-შია, საერთო სერვისი არ გვჭირდება.', 'The number is in the URL; no shared service is needed.'],
                directives: ['არსებულ ელემენტს ახალ ქცევას არ ვაძლევთ.', 'We give no existing element a new behaviour.'],
            },
            async run(out, step) {
                const br = Kit.browser(out, '/plants/7');
                const view = el('div', 'pd-view', '<h4>მცენარე #7</h4>');
                br.page.append(view);
                const say = caption(out);
                await step([0, 3]);
                say('მისამართი /plants/7: მარშრუტი plants/:id ემთხვევა და id = "7".', 'The address /plants/7: the route plants/:id matches and id = "7".');
                await wait(500);
                await step(10);
                await step(7);
                await wait(700);
                say('მისამართში ნომერი შეიცვალა: Router input-ს განაახლებს და გვერდი ახალ ნომერს აჩვენებს.', 'The number in the address changed: the Router updates the input and the page shows the new number.');
                br.go('/plants/12');
                br.canGoBack(true);
                await step([1, 3]);
                await step(10);
                view.innerHTML = '<h4>მცენარე #12</h4>';
                bump(view);
                await step(7);
                return null;
            },
        },

        /* ---------- 8. data from a server ---------- */
        {
            id: 'fetch',
            title: ['მცენარეები სერვერიდან', 'Plants from a server'],
            story: ['სერვერზე მცენარეების სიაა. გვერდმა უნდა წამოიღოს ის და სახელები ჩამოწეროს, სანამ პასუხი მოვა კი „იტვირთება“ უნდა ეწეროს.', 'A server holds a list of plants. The page must fetch it and write the names, and say “Loading” until the answer arrives.'],
            lines: [
                line('@Component({', C),
                line("  selector: 'app-plants',", C),
                line('  template: `', B),
                line('    @if (plants.isLoading()) {', T),
                line('      <p>იტვირთება...</p>', T),
                line('    }'),
                line('    <ul>'),
                line('      @for (p of plants.value() ?? []; track p.id) {', T),
                line('        <li>{{ p.name }}</li>', B),
                line('      }'),
                line('    </ul>'),
                line('  `,'),
                line('})'),
                line('export class Plants {', C),
                line("  plants = httpResource<Plant[]>(() => '/api/plants');", H),
                line('}'),
            ],
            needs: {
                http: ['მონაცემი სერვერზეა. httpResource მოთხოვნასაც აგზავნის და isLoading()/value()-ს სიგნალებად გვაძლევს.', 'The data lives on a server. httpResource sends the request and gives us isLoading() and value() as signals.'],
                control: ['@if ირჩევს, რა ჩანდეს: „იტვირთება“ თუ არა, @for კი ყოველ მცენარეს li-დ აქცევს.', '@if decides what shows: “Loading” or not, and @for turns every plant into an li.'],
                bindings: ['{{ p.name }} სახელს ეკრანზე აჩვენებს.', '{{ p.name }} shows the name on screen.'],
                components: ['Plants ერთი ბლოკია, რომელმაც იცის, რა მონაცემი სჭირდება.', 'Plants is one block that knows what data it needs.'],
            },
            maybe: {
                services: ['რეალურ პროექტში მოთხოვნას ცალკე სერვისში ჩადებდი. პატარა ამოცანისთვის არჩევითია.', 'In a real project you would put the request in a service of its own. For a small task it is optional.'],
            },
            no: {
                signals: ['httpResource უკვე სიგნალებს გვაძლევს: საკუთარი signal() არ გვიწერია.', 'httpResource already gives us signals: we wrote no signal() of our own.'],
                io: ['ერთი კომპონენტი ყველაფერს თვითონ აკეთებს.', 'One component does everything itself.'],
                router: ['გვერდი ერთია.', 'There is one page.'],
            },
            async run(out, step) {
                const box = el('div', 'pd-card');
                const tag = el('code', 'pd-tag', 'isLoading(): true');
                const body = el('div', 'pd-view');
                box.append(tag, body);
                out.append(box);
                const wire = Kit.wire(out);
                const say = caption(out);

                say('კომპონენტი გაჩნდა, httpResource მოთხოვნას აგზავნის.', 'The component appeared and httpResource sends the request.');
                await step([13, 14]);
                await wire.send('Plants', 'Server', 'GET /api/plants');
                await step([3, 4]);
                body.append(Kit.skeleton(3));
                const plants = await server(['პიტნა', 'ბაზილიკი', 'რეჰანი', 'ტარხუნა'], 1000);
                await wire.send('Server', 'Plants', '200 [{ id: 1, name: "პიტნა" }, …]');
                say('პასუხი მოვიდა: value() შეივსო, isLoading() false გახდა და შაბლონი თავისით ახლდება.', 'The answer arrived: value() was filled, isLoading() became false and the template refreshes by itself.');
                tag.textContent = 'isLoading(): false';
                bump(tag);
                await step([7, 8]);
                body.innerHTML = '<ul class="pd-list"></ul>';
                const ul = body.querySelector('ul');
                for (const name of plants) {
                    ul.append(el('li', '', name));
                    await wait(220);
                }
                return null;
            },
        },

        /* ---------- 9. formatting ---------- */
        {
            id: 'invoice',
            title: ['ინვოისი', 'Invoice'],
            story: ['ინვოისზე კლიენტის სახელი დიდი ასოებით, თარიღი 20.10.2026 ფორმატით და ყოველი მცენარის ფასი ლარში (₾24.00) უნდა ეწეროს. მონაცემებში ფასი უბრალო რიცხვია, თარიღი კი Date.', 'The invoice must show the client’s name in capitals, the date as 20.10.2026 and each plant’s price in lari (₾24.00). In the data the price is a plain number and the date a Date.'],
            lines: [
                line('@Component({', C),
                line("  selector: 'app-invoice',", C),
                line('  imports: [CurrencyPipe, DatePipe, UpperCasePipe],', P),
                line('  template: `', B),
                line('    <h3>{{ client | uppercase }}</h3>', P),
                line("    <p>{{ issued | date:'dd.MM.yyyy' }}</p>", P),
                line('    @for (row of rows; track row.name) {', T),
                line("      <li>{{ row.name }}: {{ row.price | currency:'GEL':'symbol-narrow' }}</li>", P),
                line('    }'),
                line('  `,'),
                line('})'),
                line('export class Invoice {', C),
                line("  client = 'green garden';"),
                line('  issued = new Date(2026, 9, 20);'),
                line("  rows = [{ name: 'ფიკუსი', price: 24 }, { name: 'ალოე', price: 12.5 }];"),
                line('}'),
            ],
            needs: {
                pipes: ['მონაცემი უნდა დარჩეს რიცხვად და Date-ად, ეკრანზე კი სხვა სახით გამოჩნდეს. uppercase, date და currency pipe-ები მნიშვნელობას ჩვენებამდე აფორმებენ და ისინი imports-შიც უნდა ეწეროს.', 'The data must stay a number and a Date while showing differently on screen. The uppercase, date and currency pipes format the value just before display, and they must also be listed in imports.'],
                control: ['რამდენი მცენარეა ინვოისში, წინასწარ არ ვიცით: @for თითოს li-დ აქცევს.', 'We do not know how many plants the invoice has: @for turns each into an li.'],
                bindings: ['{{ }} მნიშვნელობებს შაბლონში აჩვენებს, pipe კი | ნიშნით მას უერთდება.', '{{ }} shows the values in the template, and the pipe joins it with the | sign.'],
                components: ['Invoice ერთი ბლოკია, რომელიც ბევრ ინვოისზე ხელახლა გამოდგება.', 'Invoice is a block that is reusable for many invoices.'],
            },
            maybe: {
                signals: ['თუ ჯამი ავტომატურად უნდა გამოითვალოს, computed სიგნალი გამოგადგება. ამ ამოცანაში ჯამი არ არის.', 'If the total must be calculated automatically, a computed signal would help. This task has no total.'],
            },
            no: {
                io: ['მშობელი და შვილი კომპონენტი არ გვყავს.', 'There is no parent and child component.'],
                services: ['მონაცემი ამ კომპონენტშივეა.', 'The data is in this very component.'],
                http: ['მონაცემი კოდშია, სერვერს არავინ ეკითხება.', 'The data is in the code; no server is asked.'],
            },
            async run(out, step) {
                const pair = el('div', 'pd-pair');
                const raw = el('div', '', '<h5>მონაცემი · Data</h5><pre class="demo-console">client = \'green garden\'\nissued = Date(2026-10-20)\nficus  = 24\naloe   = 12.5</pre>');
                const shown = el('div', '', '<h5>ეკრანი · Screen</h5><div data-screen></div>');
                pair.append(raw, shown);
                out.append(pair);
                const say = caption(out);
                const screen = shown.querySelector('[data-screen]');

                await step([11, 14]);
                say('ჯერ ჯერ ყველაფერი ისეთია, როგორიც მონაცემშია.', 'First the screen would show everything as it is in the data.');
                await step(3);
                await wait(400);
                say('uppercase: სახელი დიდი ასოებით.', 'uppercase: the name in capitals.');
                await step(4);
                screen.append(el('h4', '', 'GREEN GARDEN'));
                await wait(550);
                say("date:'dd.MM.yyyy': თარიღი ფორმატს იღებს.", "date:'dd.MM.yyyy': the date gets its format.");
                await step(5);
                screen.append(el('p', 'demo-note', '20.10.2026'));
                await wait(550);
                const ul = el('ul', 'pd-list');
                screen.append(ul);
                say("currency:'GEL':'symbol-narrow': თითო ფასი თანხად იქცევა.", "currency:'GEL':'symbol-narrow': each price turns into an amount.");
                for (const [name, price] of [['ფიკუსი', '₾24.00'], ['ალოე', '₾12.50']]) {
                    await step(6);
                    await step(7);
                    ul.append(el('li', '', `${name}: ${price}`));
                    await wait(300);
                }
                return ['pipe-ი მხოლოდ ეკრანს ცვლის: price კლასში კვლავ 24-ია.', 'A pipe only changes the screen: price is still 24 in the class.'];
            },
        },

        /* ---------- 10. the async pipe ---------- */
        {
            id: 'clock',
            title: ['ციფრული საათი', 'Digital clock'],
            story: ['გვერდზე საათია, რომელიც ყოველ წამს ახლდება და ფორმატი HH:mm:ss აქვს. საათის გვერდიდან მოხსნისას დრო აღარ უნდა იწერებოდეს და მეხსიერებაში არაფერი უნდა დარჩეს.', 'The page shows a clock that updates every second in the format HH:mm:ss. When the clock leaves the page, time must stop being written and nothing may stay in memory.'],
            lines: [
                line('@Component({', C),
                line("  selector: 'app-clock',", C),
                line('  imports: [AsyncPipe, DatePipe],', P),
                line("  template: `<p>{{ now$ | async | date:'HH:mm:ss' }}</p>`,", P, B),
                line('})'),
                line('export class Clock {', C),
                line('  now$ = timer(0, 1000).pipe(map(() => new Date()));', P),
                line('}'),
            ],
            needs: {
                pipes: ['async pipe Observable-ს თვითონ გამოიწერს, ყოველ ახალ მნიშვნელობაზე შაბლონს აახლებს და კომპონენტის წაშლისას გამოწერას აუქმებს. date კი მიღებულ თარიღს ფორმატს აძლევს.', 'The async pipe subscribes to the Observable itself, refreshes the template on every new value and cancels the subscription when the component goes. The date pipe formats the date it receives.'],
                components: ['Clock ცალკე ბლოკია: ბევრგან ჩასვამ და თითოეულს თავისი საათი ექნება.', 'Clock is a block of its own: put it in many places and each gets its own clock.'],
                bindings: ['{{ }} შედეგს გვერდზე აჩვენებს, | კი pipe-ებს ჯაჭვად აერთებს.', '{{ }} shows the result on the page, and | chains the pipes.'],
            },
            maybe: {
                signals: ['ასევე შეიძლება toSignal(now$): მაშინ შაბლონში now() წერია და pipe არ გვჭირდება. ორივე გზა სწორია.', 'You could also use toSignal(now$): then the template reads now() and needs no pipe. Both ways are right.'],
            },
            no: {
                services: ['დრო ამ კომპონენტშივე იქმნება.', 'The time is made right in this component.'],
                http: ['დრო ბრაუზერის საათიდან მოდის, სერვერიდან არა.', 'The time comes from the browser’s clock, not from a server.'],
                control: ['ერთი საათია, გასამეორებელი არაფერი.', 'One clock, nothing to repeat.'],
            },
            async run(out, step) {
                const clock = el('output', 'pd-clock', '--:--:--');
                const tag = el('code', 'pd-tag', 'გამოწერა · subscription: —');
                const row = el('div', 'pd-row');
                row.append(clock, tag);
                out.append(row);
                const say = caption(out);
                const fmt = (s) => `12:00:${String(s).padStart(2, '0')}`;

                say('შაბლონი ხატავდება: async pipe now$-ს გამოიწერს.', 'The template is drawn: the async pipe subscribes to now$.');
                await step([3, 6]);
                tag.textContent = 'გამოწერა · subscription: ჩართულია · active';
                bump(tag);
                for (let s = 0; s <= 3; s++) {
                    clock.textContent = fmt(s);
                    bump(clock);
                    await step(3);
                    await wait(700);
                }
                say('საათი გვერდიდან მოვხსენით: async pipe თვითონ აუქმებს გამოწერას.', 'We take the clock off the page: the async pipe cancels the subscription by itself.');
                clock.classList.add('is-off');
                await step(2);
                tag.textContent = 'გამოწერა · subscription: გაუქმდა · cancelled';
                bump(tag);
                return ['ხელით subscribe()-ის შემთხვევაში unsubscribe() შენ დაგიწევდა წერა.', 'With a manual subscribe() you would have to write the unsubscribe() yourself.'];
            },
        },

        /* ---------- 11. a guarded page ---------- */
        {
            id: 'guard',
            title: ['დაცული გვერდი', 'Protected page'],
            story: ['/admin გვერდზე მხოლოდ შესულ მომხმარებელს უნდა შეეძლოს გადასვლა. სტუმარი /login გვერდზე უნდა გადავიდეს.', 'Only a signed-in user may enter the /admin page. A guest must be sent to /login.'],
            lines: [
                line("@Injectable({ providedIn: 'root' })", V),
                line('export class AuthState {', V),
                line('  user = signal<string | null>(null);', S),
                line('}'),
                line(''),
                line('export const authGuard: CanActivateFn = () => {', R),
                line('  const auth = inject(AuthState);', V),
                line("  return auth.user() ? true : inject(Router).createUrlTree(['/login']);", R, S),
                line('};'),
                line(''),
                line("{ path: 'admin', component: Admin, canActivate: [authGuard] },", R),
            ],
            needs: {
                router: ['გვერდზე გადასვლას Router წყვეტს: canActivate-ში ჩაწერილი guard ან უშვებს (true), ან სხვა მისამართზე გადაიყვანს (createUrlTree).', 'The Router decides about entering a page: a guard in canActivate either lets you through (true) or sends you to another address (createUrlTree).'],
                services: ['ვინ არის შესული, ეს მთელ აპს ერთნაირად უნდა ახსოვდეს: AuthState სერვისია, guard კი inject()-ით მას კითხულობს.', 'Who is signed in must be remembered the same way across the whole app: AuthState is a service, and the guard reads it with inject().'],
            },
            maybe: {
                signals: ['user სიგნალი კარგი ჩვევაა, მაგრამ უბრალო ველიც გამოდგებოდა. ამ ამოცანაში არჩევითია.', 'A signal for user is a good habit, but a plain field would work. Optional in this task.'],
            },
            no: {
                components: ['ახალი ხედი არ იქმნება: guard უბრალო ფუნქციაა.', 'No new view is made: a guard is just a function.'],
                http: ['ეს ამოცანა მხოლოდ იმას ამოწმებს, შესულია თუ არა: სერვერზე შესვლა აქ არ გვაინტერესებს.', 'This task only checks whether someone is signed in: signing in on a server is not our concern here.'],
                bindings: ['შაბლონში არაფერი ჩანს.', 'Nothing shows in a template.'],
            },
            async run(out, step) {
                const wire = Kit.wire(out);
                const say = caption(out);
                await step([0, 3]);
                say('სტუმარი /admin-ს ხსნის.', 'A guest opens /admin.');
                await wire.send('სტუმარი', 'Router', '/admin');
                await step([10, 5]);
                await wire.note('authGuard: auth.user() = null');
                await step([6, 7]);
                await wire.send('Router', 'სტუმარი', 'UrlTree → /login');
                await wait(500);
                say('ანა შევიდა სისტემაში: user = "ანა".', 'Ana signed in: user = "Ana".');
                await step(2);
                await wire.note('AuthState.user.set("ანა")');
                await wire.send('ანა', 'Router', '/admin');
                await step([10, 5]);
                await wire.note('authGuard: auth.user() = "ანა"');
                await step(7);
                await wire.send('Router', 'ანა', 'true → Admin გვერდი · the page opens');
                return null;
            },
        },

        /* ---------- 12. an interceptor ---------- */
        {
            id: 'interceptor',
            title: ['ტოკენი ყოველ მოთხოვნაზე', 'A token on every request'],
            story: ['აპი სერვერს ბევრ სხვადასხვა ადგილიდან მიმართავს. ყოველ მოთხოვნას ერთსა და იმავე Authorization ტოკენი უნდა ახლდეს, ტოკენი კი შესვლის შემდეგ ინახება.', 'The app calls a server from many different places. Every request must carry the same Authorization token, and the token is stored after signing in.'],
            lines: [
                line('export const authInterceptor: HttpInterceptorFn = (req, next) => {', H),
                line('  const token = inject(AuthState).token();', V),
                line('  return next(req.clone({', H),
                line('    setHeaders: { Authorization: "Bearer " + token },', H),
                line('  }));', H),
                line('};'),
                line(''),
                line('// app.config.ts'),
                line('provideHttpClient(withInterceptors([authInterceptor])),', H),
            ],
            needs: {
                http: ['ყოველი მოთხოვნა HttpClient-ით მიდის. interceptor მას გზაში ჩერდება, clone()-ით header ემატება და next-ით გზას აგრძელებს: ერთხელ იწერება და ყველა მოთხოვნაზე მუშაობს.', 'Every request goes through HttpClient. The interceptor stops it on the way, adds the header with clone() and continues with next: written once, it works on all requests.'],
                services: ['ტოკენი ერთგან ინახება, AuthState-ში. interceptor მას inject()-ით პოულობს.', 'The token is kept in one place, in AuthState. The interceptor finds it with inject().'],
            },
            maybe: {},
            no: {
                components: ['interceptor ფუნქციაა და ხედი არ აქვს.', 'An interceptor is a function and has no view.'],
                router: ['გვერდებს შორის გადასვლა ამ ამოცანის საქმე არ არის.', 'Moving between pages is not this task’s business.'],
                signals: ['ტოკენს ვკითხულობთ და არაფერი ახლდება ეკრანზე.', 'We read the token and nothing refreshes on screen.'],
            },
            async run(out, step) {
                const wire = Kit.wire(out);
                const say = caption(out);
                await step(8);
                say('ორი სხვადასხვა კომპონენტი სერვერს სხვადასხვა მისამართებს უგზავნის.', 'Two different components send different requests to the server.');
                for (const [who, url] of [['Plants', 'GET /api/plants'], ['Orders', 'GET /api/orders']]) {
                    await wire.send(who, 'interceptor', url, 250);
                    await step(0);
                    await step(1);
                    await wire.note('token = "abc123" (AuthState-დან · from AuthState)', 250);
                    await step([2, 4]);
                    await wire.send('interceptor', 'Server', `${url}  Authorization: Bearer abc123`, 300);
                    await wait(200);
                }
                return ['ორივე მოთხოვნას ტოკენი ახლავს, თუმცა არც Plants-ს და არც Orders-ს ამისთვის კოდი არ დაუწერია.', 'Both requests carry the token, though neither Plants nor Orders has a line of code for it.'];
            },
        },
    ];
})();
