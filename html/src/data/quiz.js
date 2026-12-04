'use strict';

/* Quiz: which topic does this snippet belong to?
   explain may contain HTML (write < as &lt;). */

const QUIZ = [
    { code: '<meta name="viewport" content="width=device-width, initial-scale=1">', answer: 'structure', explain: 'viewport meta head-ში იწერება: მის გარეშე ტელეფონი გვერდს 980px-ად ხატავს და აპატარავებს.' },
    { code: '<img src="monstera.webp" alt="მონსტერა თიხის ქოთანში">', answer: 'structure', explain: 'alt სურათის ტექსტური ალტერნატივაა: screen reader-ისთვის და მაშინ, როცა სურათი ვერ ჩაიტვირთა.' },
    { code: '<button type="button">კალათაში</button>\n<a href="/cart">კალათის ნახვა</a>', answer: 'structure', explain: 'Button vs Link: ღილაკი ამ გვერდზე მოქმედებს, ბმული სხვაგან გადადის.' },
    { code: '<html lang="ka">', answer: 'structure', explain: 'lang ენას აცხადებს: screen reader ქართულ ხმას ირჩევს, Google კი სწორ ენაზე აჩვენებს.' },

    { code: '<nav aria-label="მთავარი">\n  <a href="/plants">მცენარეები</a>\n</nav>', answer: 'semantic', explain: 'nav ნავიგაციის რეგიონია. ორი nav-ის შემთხვევაში aria-label მათ ერთმანეთისგან არჩევს.' },
    { code: '<main id="main">\n  <article>…</article>\n</main>', answer: 'semantic', explain: 'main მთავარი შინაარსია (გვერდზე ერთი), article კი დამოუკიდებელი ნაწილი.' },
    { code: '<a class="skip" href="#main">გადადი შინაარსზე</a>', answer: 'semantic', explain: 'Skip link კლავიატურის მომხმარებელს მენიუს გამოტოვების საშუალებას აძლევს: main ლანდმარკზე მიდის.' },
    { code: '.card:has(img) { padding-top: 0; }', answer: 'semantic', explain: ':has() მშობლის სელექტორია: სტილავს ბარათს, რომელიც სურათს შეიცავს.' },

    { code: '#menu a { color: crimson; }  /* (1,0,1) */', answer: 'cascade', explain: 'სპეციფიკურობა: ერთი ID და ერთი ტეგი. ID ნებისმიერ რაოდენობის კლასს სჯობს.' },
    { code: '@layer reset, base, components;', answer: 'cascade', explain: '@layer ფენების რიგს აწესებს: ბოლო ფენა იგებს, სპეციფიკურობის მიუხედავად.' },
    { code: ':where(.nav) a { color: gray; }', answer: 'cascade', explain: ':where() ნულ სპეციფიკურობას ითვლის: ასეთ წესს ადვილად გადაწერ.' },
    { code: '.price { color: inherit; }', answer: 'cascade', explain: 'inherit მნიშვნელობას მშობლისგან იღებს: მემკვიდრეობის ხელით მართვა.' },

    { code: '*, *::before, *::after {\n  box-sizing: border-box;\n}', answer: 'box', explain: 'border-box-ით width padding-სა და border-საც მოიცავს: ზომა პროგნოზირებადია.' },
    { code: 'margin-block: 1.5rem;\npadding-inline: 1rem;', answer: 'box', explain: 'ლოგიკური თვისებები: block ზემოთ-ქვემოთ, inline გვერდებზე.' },
    { code: '.card { display: flow-root; }', answer: 'box', explain: 'flow-root ახალ ბლოკურ კონტექსტს ქმნის: შვილის margin მშობლიდან აღარ „ჟონავს“.' },
    { code: '.article { max-width: 65ch; }', answer: 'box', explain: 'ch ერთეული სიმბოლოს სიგანეა. 65ch ტექსტის სვეტის კომფორტული სიგრძეა.' },

    { code: '.header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}', answer: 'flex', explain: 'Flexbox: justify-content მთავარ ღერძზე, align-items გარდიგარდმო ღერძზე.' },
    { code: '.badge {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n}', answer: 'flex', explain: 'absolute ელემენტი უახლოეს position-იან წინაპარს ეყრდნობა.' },
    { code: '.title { flex: 1; min-width: 0; }', answer: 'flex', explain: 'min-width: 0 flex-შვილს გრძელი ტექსტით გადმოსვლის ნებას არ აძლევს.' },
    { code: 'header { position: sticky; top: 0; z-index: 10; }', answer: 'flex', explain: 'sticky გადახვევისას top: 0-ზე ჩერდება. z-index კი შიგთავსის ზემოთ ტოვებს.' },

    { code: 'grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));', answer: 'grid', explain: 'auto-fit + minmax: სვეტების რაოდენობას ბრაუზერი თვითონ ითვლის.' },
    { code: 'grid-template-areas:\n  "head head"\n  "side main";', answer: 'grid', explain: 'სახელიანი არეები: განლაგება CSS-შივე იხატება.' },
    { code: '<th scope="col">ფასი</th>', answer: 'grid', explain: 'სემანტიკური ცხრილი: th scope ეუბნება screen reader-ს, რომ ეს სვეტის სათაურია.' },
    { code: '.featured { grid-column: 1 / -1; }', answer: 'grid', explain: 'პირველი ხაზიდან ბოლომდე: ელემენტი ბადის მთელ სიგანეს იკავებს.' },

    { code: '@media (min-width: 600px) {\n  .plants { grid-template-columns: repeat(2, 1fr); }\n}', answer: 'responsive', explain: 'mobile-first: min-width media query ფართო ეკრანზე ამატებს.' },
    { code: 'font-size: clamp(1.5rem, 3vw + 1rem, 3rem);', answer: 'responsive', explain: 'clamp: შრიფტი ეკრანს მიჰყვება, მაგრამ მინიმუმსა და მაქსიმუმს შორის.' },
    { code: '@container (min-width: 420px) {\n  .card { grid-template-columns: 160px 1fr; }\n}', answer: 'responsive', explain: 'container query კონტეინერის სიგანეს უსმენს და არა ეკრანისას.' },
    { code: '<img srcset="p-480.webp 480w, p-960.webp 960w"\n     sizes="(min-width: 900px) 33vw, 100vw">', answer: 'responsive', explain: 'srcset და sizes: ბრაუზერი ეკრანისა და pixel ratio-სთვის სწორ ფაილს ირჩევს.' },

    { code: '.card { transition: transform .25s ease-out; }', answer: 'motion', explain: 'transition: ორ მდგომარეობას შორის გლუვი გადასვლა.' },
    { code: '@keyframes pulse {\n  from { opacity: .4; }\n  to { opacity: 1; }\n}', answer: 'motion', explain: '@keyframes დამოუკიდებელი ანიმაციის სცენარია.' },
    { code: '@media (prefers-reduced-motion: reduce) {\n  * { animation: none !important; }\n}', answer: 'motion', explain: 'ხელმისაწვდომობა: ვინც მოძრაობის შემცირება აირჩია, ანიმაციას აღარ ხედავს.' },
    { code: '.card { will-change: transform; }', answer: 'motion', explain: 'will-change ბრაუზერს წინასწარ ეუბნება, რომ ეს ელემენტი GPU ფენაზე იმოძრავებს.' },

    { code: '<label for="email">ელფოსტა</label>\n<input id="email" type="email" required>', answer: 'forms', explain: 'label ველთან for/id-ით არის დაკავშირებული: დაჭერაც მუშაობს და screen reader-იც კითხულობს.' },
    { code: 'input:user-invalid { border-color: red; }', answer: 'forms', explain: ':user-invalid შეცდომას მხოლოდ მაშინ აჩვენებს, როცა მომხმარებელი ველს შეეხო.' },
    { code: '<input aria-invalid="true" aria-describedby="email-error">', answer: 'forms', explain: 'ARIA: ველი არავალიდურია და შეცდომის ტექსტი id-ით უკავშირდება.' },
    { code: '<fieldset>\n  <legend>მიწოდება</legend>\n  …\n</fieldset>', answer: 'forms', explain: 'fieldset ველებს აჯგუფებს, legend კი ჯგუფის სათაურია: რადიო ღილაკებისთვის აუცილებელი.' },

    { code: ':root { --color-brand: var(--sky-600); }', answer: 'tokens', explain: 'სემანტიკური ტოკენი primitive-ზე მიუთითებს: კომპონენტი მხოლოდ --color-brand-ს იცნობს.' },
    { code: 'background: light-dark(white, #0f172a);', answer: 'tokens', explain: 'light-dark() თემის მიხედვით ირჩევს: ნათელი და მუქი თემა ერთ ხაზში.' },
    { code: '[data-theme="dark"] {\n  --color-bg: var(--slate-900);\n}', answer: 'tokens', explain: 'თემა სემანტიკური ტოკენების გადაწერაა.' },
    { code: '<button class="px-4 py-2 rounded-xl md:px-6 hover:bg-sky-700">', answer: 'tokens', explain: 'Tailwind: utility კლასები ტოკენებიდან (spacing, radius, color) და md:, hover: პრეფიქსები.' },
];

const QUIZ_LENGTH = 12;
