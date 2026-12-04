'use strict';

/* =========================================================
   1. DATA — the 10 HTML & CSS topics, chained in learning order
   (lectures 04–14 of "Visual Product Foundations").
   One running example flows through all of them: the shop window of
   "ფოთლების სანერგე", the plant nursery that JS, React and Next.js build on later.
   HTML is allowed in summary, more.title, more.points and more.tip
   (write < as &lt; there). The other text fields are escaped.
   ========================================================= */

const TOPICS = [
    {
        id: 'structure',
        title: 'HTML დოკუმენტი',
        en: 'Document · Content · Button vs Link',
        label: 'HTML',
        short: 'HTML',
        icon: 'code',
        summary: 'HTML შინაარსის <b>მნიშვნელობას</b> აღწერს, გარეგნობას არა. <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;head&gt;</code>-ში title და viewport, <code>&lt;body&gt;</code>-ში სათაურების იერარქია, სიები, ბმულები, სურათები alt-ით და ღილაკები. ბრაუზერი, Google და screen reader ერთსა და იმავე ხეს კითხულობენ.',
        analogy: 'წიგნი. head ყდა და სარჩევია: სათაური, ენა, ზომა. body თავად ტექსტია. h1 წიგნის სათაურია, h2 თავები, h3 ქვეთავები: თავს ვერ გამოტოვებ. ბმული სხვა გვერდზე გადაგიყვანს, ღილაკი კი ამ გვერდზე რაღაცას აკეთებს.',
        keyPoints: [
            'ერთი h1, დონეები არ გამოტოვო',
            'ბმული სადმე მიდის, ღილაკი რამეს აკეთებს',
            'ყოველ <img>-ს alt, დეკორაციას alt=""',
        ],
        bridge: 'სანერგეს ვიტრინა სჭირდება. ჯერ ჩონჩხი: ტექსტი, სურათები, ღილაკები, ისე, რომ ყველამ წაიკითხოს.',
        code: `<!DOCTYPE html>
<html lang="ka">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>მცენარეები | ფოთლების სანერგე</title>
  <meta name="description" content="ოთახის მცენარეები თბილისში">
</head>
<body>
  <h1>ფოთლების სანერგე</h1>
  <h2>ახალი მცენარეები</h2>
  <img src="monstera.webp" alt="მონსტერა თიხის ქოთანში" width="480" height="320">
  <a href="/plants/monstera">დეტალურად</a>
  <button type="button">კალათაში</button>
</body>
</html>`,
        more: {
            title: 'head, სემანტიკური შინაარსი და a11y-ის საფუძველი',
            points: [
                '<code>lang="ka"</code>: screen reader ქართულ ხმას ირჩევს, ბრაუზერი კი სწორ დამარცვლას',
                '<code>viewport</code> meta-ს გარეშე ტელეფონი გვერდს 980px-ად ხატავს და აპატარავებს',
                '<code>&lt;title&gt;</code> ჩანართის სახელია, Google-ის შედეგის სათაური და პირველი, რასაც screen reader ამბობს',
                '<code>&lt;div onclick&gt;</code> ღილაკი არ არის: Tab-ით არ ფოკუსდება, Enter/Space არ მუშაობს, ტიპს ვერავინ იგებს',
                '<code>&lt;a&gt;</code> <code>href</code>-ის გარეშე ფოკუსდება? არა. ბმულს ყოველთვის href სჭირდება',
                'ღილაკი ფორმის შიგნით ნაგულისხმევად <code>type="submit"</code>-ია: სხვა რამისთვის <code>type="button"</code> დაწერე',
                '<code>width</code> და <code>height</code> სურათზე ბრაუზერს ადგილს წინასწარ უტოვებს: გვერდი აღარ ხტება (CLS)',
                'Open Graph (<code>og:title</code>, <code>og:image</code>): როგორ გამოჩნდება ბმული Facebook-სა და Messenger-ში',
                '<code>&lt;dialog&gt;</code>, <code>&lt;details&gt;</code>, <code>popover</code>: მზა ინტერაქტიული ელემენტები JS-ის ბიბლიოთეკების გარეშე',
            ],
            code: `<!-- ბმული: გადადის -->
<a href="/cart">კალათის ნახვა</a>

<!-- ღილაკი: აქ აკეთებს -->
<button type="button" aria-expanded="false">მენიუ</button>

<!-- ჩაშენებული ინტერაქცია, JS-ის გარეშე -->
<details>
  <summary>მოვლის ინსტრუქცია</summary>
  <p>მორწყე კვირაში ერთხელ.</p>
</details>

<button popovertarget="info">?</button>
<div id="info" popover>მონსტერას ჩრდილი უყვარს.</div>`,
            tip: '2025 წლიდან ევროკავშირში მოქმედებს European Accessibility Act: ონლაინ მაღაზია, რომელსაც კლავიატურით ან screen reader-ით ვერ იყენებ, კანონს არღვევს. a11y „სასიამოვნო დამატება“ აღარ არის.',
        },
        run(out) {
            demoStructure(out);
        },
    },
    {
        id: 'semantic',
        title: 'სემანტიკური HTML',
        en: 'header · nav · main · article · aside · footer',
        label: 'სემანტიკა',
        short: 'Semantic',
        icon: 'layers',
        summary: 'სემანტიკური ელემენტები გვერდს რეგიონებად ყოფს: <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;section&gt;</code>, <code>&lt;aside&gt;</code>, <code>&lt;footer&gt;</code>. თვალით <code>&lt;div&gt;</code>-ს ჰგავს, მაგრამ screen reader-ს რუკას აძლევს, Google-ს კი მთავარ ტექსტს აჩვენებს.',
        analogy: 'სავაჭრო ცენტრის რუკა. div-ებით აშენებულ ცენტრში ყველა კარი ერთნაირია და წარწერა არსად არის. სემანტიკურში ეწერა: „შესასვლელი“, „ინფორმაცია“, „მაღაზიები“, „გასასვლელი“. ბრმა ადამიანი რუკით პირდაპირ სასურველ სართულზე ადის.',
        keyPoints: [
            'ერთი <main> გვერდზე',
            'article დამოუკიდებელია, section ნაწილია',
            'ჯერ სწორი ელემენტი, ARIA მხოლოდ მერე',
        ],
        bridge: 'ჩონჩხი მზადაა. ახლა მას ოთახებად ვყოფთ: სად არის ნავიგაცია, სად მთავარი შინაარსი, სად ფუტერი.',
        code: `<header>
  <a href="/">🌿 სანერგე</a>
  <nav aria-label="მთავარი">
    <a href="/plants">მცენარეები</a>
    <a href="/contact">კონტაქტი</a>
  </nav>
</header>

<main>
  <article>
    <h2>მონსტერა</h2>
    <p>ტროპიკული მცენარე დიდი ფოთლებით.</p>
  </article>
  <aside>ფასდაკლება: -20%</aside>
</main>

<footer>© 2026 სანერგე</footer>`,
        more: {
            title: 'რეგიონები, CSS-ის წესი და სელექტორები',
            points: [
                '<code>header</code> → banner, <code>nav</code> → navigation, <code>main</code> → main, <code>aside</code> → complementary, <code>footer</code> → contentinfo',
                'ორი <code>&lt;nav&gt;</code>? ორივეს <code>aria-label</code>: „მთავარი“ და „ფუტერის ბმულები“',
                '<code>&lt;section&gt;</code>-ს სათაური სჭირდება. თუ სათაური არ აქვს, ალბათ <code>&lt;div&gt;</code> გინდა',
                '<code>&lt;article&gt;</code>: ის, რაც ცალკეც გასაგებია: პროდუქტის ბარათი, ბლოგ-პოსტი, კომენტარი',
                '„Skip link“: პირველი ბმული „გადადი შინაარსზე“ → <code>href="#main"</code>, კლავიატურის მომხმარებლისთვის',
                'ARIA-ს პირველი წესი: თუ მშობლიური ელემენტი არსებობს (<code>button</code>, <code>nav</code>), ARIA არ გჭირდება',
                'CSS-ის წესი: <code>სელექტორი { თვისება: მნიშვნელობა; }</code>. ტეგი, <code>.class</code>, <code>#id</code>, <code>[attr]</code>',
                'კომბინატორები: <code>nav a</code> (შთამომავალი), <code>ul &gt; li</code> (შვილი), <code>h2 + p</code> (მეზობელი)',
                '<code>:has()</code>: მშობლის სელექტორი, მაგ. <code>.card:has(img)</code> მხოლოდ სურათიან ბარათებს',
            ],
            code: `<a class="skip" href="#main">გადადი შინაარსზე</a>
<main id="main">…</main>

/* CSS: ლანდმარკებზე დაყრდნობილი სელექტორები */
nav a { color: var(--brand); }
main > article + article { margin-top: 24px; }
.card:has(img) { padding-top: 0; }

/* skip link ჩანს მხოლოდ ფოკუსისას */
.skip { position: absolute; translate: 0 -200%; }
.skip:focus { translate: 0 0; }`,
            tip: 'შეამოწმე: Chrome DevTools → Elements → Accessibility პანელი გაჩვენებს, რას „ხედავს“ screen reader. Lighthouse-ის Accessibility ქულაც აქვე ითვლება.',
        },
        run(out) {
            demoSemantic(out);
        },
    },
    {
        id: 'cascade',
        title: 'კასკადი და სპეციფიკურობა',
        en: 'Cascade · Specificity · Inheritance · @layer',
        label: 'კასკადი',
        short: 'Cascade',
        icon: 'listOrdered',
        summary: 'როცა ერთ ელემენტს რამდენიმე წესი ეხება, ბრაუზერი ასე ირჩევს: <b>წარმომავლობა და !important</b> → <b>@layer</b> → <b>სპეციფიკურობა</b> (ID, კლასი, ტეგი) → <b>რიგი</b> (ბოლო იგებს). ზოგი თვისება (color, font) მშობლიდან <b>მემკვიდრეობით</b> მოდის, ზოგი (margin, border) არა.',
        analogy: 'ფეხბურთის მსაჯი. ჯერ რანგი: მთავარი მსაჯის სიტყვა ყველაზე ძლიერია (ID), მერე გვერდითის (კლასი), მერე მაყურებლის (ტეგი). რანგი თანაბარია? იგებს ის, ვინც ბოლოს დაიყვირა. !important კი წითელი ბარათია: მისი გაუქმება ძნელია და თამაშს ანგრევს.',
        keyPoints: [
            'სპეციფიკურობა: (ID, კლასი, ტეგი)',
            'თანაბარია? ბოლო წესი იგებს',
            ':where() = 0, !important თავიდან აირიდე',
        ],
        bridge: 'სემანტიკურ HTML-ს სელექტორებით ვეძებთ. მაგრამ როცა ორი წესი ერთსა და იმავე ბმულს ეხება, ვინ იგებს?',
        code: `/* (1, 0, 1): ერთი ID, ერთი ტეგი */
#menu a { color: crimson; }

/* (0, 2, 0): ორი კლასი */
.link.active { color: green; }

/* ბმული წითელია: ID ნებისმიერ რაოდენობის კლასს სჯობს */

/* (0, 0, 1): :where() ნულს ითვლის, ადვილი გადასაწერია */
:where(#menu) a { color: gray; }`,
        more: {
            title: 'მემკვიდრეობა, @layer და „სპეციფიკურობის ომი“',
            points: [
                'სვეტები მარცხნიდან შედარდება: <code>(1,0,0)</code> > <code>(0,15,0)</code>. 15 კლასი ერთ ID-ს ვერ ჯობნის',
                'inline <code>style=""</code> ყველა სელექტორს სჯობს, <code>!important</code> კი მასაც',
                '<code>:is()</code>, <code>:not()</code>, <code>:has()</code> ყველაზე ძლიერი არგუმენტის სპეციფიკურობას იღებს, <code>:where()</code> ყოველთვის 0-ს',
                'მემკვიდრეობითია: <code>color</code>, <code>font-*</code>, <code>line-height</code>, <code>text-align</code>, <code>visibility</code>. არ არის: <code>margin</code>, <code>padding</code>, <code>border</code>, <code>background</code>',
                '<code>inherit</code>, <code>initial</code>, <code>unset</code>, <code>revert</code>: მემკვიდრეობის ხელით მართვა',
                '<code>@layer reset, base, components, utilities;</code>: ფენების რიგი სპეციფიკურობაზე ძლიერია. ბოლო ფენა იგებს',
                'ფენის გარეშე დაწერილი CSS ყველა ფენას სჯობს: ასე იცავ საკუთარ კოდს ბიბლიოთეკისგან',
                'რეალური პრობლემა: ბიბლიოთეკის <code>#app .btn.primary</code>-ს ჯობნი <code>!important</code>-ით, მერე სხვა ჯობნის შენ... ეს „სპეციფიკურობის ომია“',
                'DevTools → Styles: გადახაზული თვისება დამარცხებულია, Computed კი საბოლოო მნიშვნელობას და მის წყაროს აჩვენებს',
            ],
            code: `@layer reset, base, components;

@layer reset {
  * { margin: 0; }
}
@layer base {
  a { color: var(--brand); }
}
@layer components {
  /* (0,1,0), მაგრამ ფენა ბოლოა: იგებს base-ის ყველა წესს */
  .btn { color: white; }
}

.price { color: inherit; } /* მშობლის ფერი */`,
            tip: 'ID-ებს სტილისთვის ნუ გამოიყენებ: მხოლოდ ბმულებისა (#main) და label-ისთვის (for="email"). კლასები ერთნაირ სპეციფიკურობას ინარჩუნებს და CSS-ს პროგნოზირებადს ხდის.',
        },
        run(out) {
            demoCascade(out);
        },
    },
    {
        id: 'box',
        title: 'Box Model და ერთეულები',
        en: 'content · padding · border · margin · rem · em · vw',
        label: 'Box',
        short: 'Box',
        icon: 'box',
        summary: 'ყოველი ელემენტი ყუთია: <b>content</b> → <b>padding</b> → <b>border</b> → <b>margin</b>. ნაგულისხმევად <code>width</code> მხოლოდ შიგთავსს ეხება, ამიტომ padding ყუთს აფართოებს. <code>box-sizing: border-box</code> ამას ასწორებს. ერთეულები: <code>px</code> ფიქსირებულია, <code>rem</code> root-ის შრიფტს მიჰყვება, <code>em</code> მშობლისას, <code>%</code>, <code>vw</code>, <code>vh</code> კი კონტეინერს ან ეკრანს.',
        analogy: 'ჩარჩოში ჩასმული ნახატი კედელზე. ნახატი content-ია, თეთრი პასპარტუ padding, ხის ჩარჩო border, მანძილი მეზობელ ნახატამდე margin. content-box ამბობს „ნახატი 30 სმ-ია“, border-box კი „ჩარჩოიანად 30 სმ“, და ეს უფრო გამოსადეგია: კედელზე ხომ ჩარჩო იკავებს ადგილს.',
        keyPoints: [
            '*, *::before, *::after { box-sizing: border-box }',
            'ტექსტი და დაშორება rem-ში, საზღვარი px-ში',
            'ვერტიკალური margin-ები ერთმანეთს ფარავს',
        ],
        bridge: 'ვიცით, რომელი წესი იგებს. ახლა თვითონ ზომები: რატომ არის 200px-იანი ბარათი ეკრანზე 252px?',
        code: `*, *::before, *::after {
  box-sizing: border-box;
}

.card {
  width: 20rem;          /* 320px, თუ root 16px-ია */
  padding: 1rem;         /* შიგნით */
  border: 2px solid #0ea5e9;
  margin-block: 1.5rem;  /* ზემოთ და ქვემოთ */
}

.card h3 {
  font-size: 1.25em;     /* მშობლის შრიფტის 1.25 */
}`,
        more: {
            title: 'margin collapse, ლოგიკური თვისებები და DevTools',
            points: [
                'margin collapse: ორი ვერტიკალური margin (20px და 30px) ჯამდება არა 50px-ად, არამედ 30px-ად. flex/grid-ში არ ხდება',
                'შვილის margin-top შეიძლება მშობლიდან „გაჟონოს“: გამოსავალი <code>padding</code>, <code>display: flow-root</code> ან <code>gap</code>',
                'inline ელემენტს (<code>span</code>, <code>a</code>) width/height და ვერტიკალური margin არ ეხება. <code>inline-block</code> ან <code>block</code> გამოიყენე',
                'ლოგიკური თვისებები: <code>margin-inline</code>, <code>padding-block</code>, <code>inset</code>. მარჯვნიდან მარცხნივ ენებზეც მუშაობს',
                '<code>rem</code>: მომხმარებელი ბრაუზერში შრიფტს ზრდის → rem-ში დაწერილი ყველაფერი იზრდება, px-ში დაწერილი არა',
                '<code>ch</code>: ტექსტის სვეტი <code>max-width: 65ch</code> იკითხება ყველაზე კომფორტულად',
                '<code>overflow</code>: <code>hidden</code>, <code>auto</code>, <code>clip</code>. გრძელი სიტყვისთვის <code>overflow-wrap: anywhere</code>',
                '<code>aspect-ratio: 16 / 9</code>: ბლოკი სიმაღლეს თვითონ ითვლის',
                'DevTools → Computed → ყუთის დიაგრამა: margin ნარინჯისფერია, padding მწვანე, content ცისფერი',
            ],
            code: `/* შვილის margin მშობლიდან აღარ „ჟონავს“ */
.card { display: flow-root; }

/* სტატია: ოპტიმალური სიგრძის სტრიქონი */
.article { max-width: 65ch; margin-inline: auto; }

/* ვიდეო ყოველთვის 16:9 */
.video { width: 100%; aspect-ratio: 16 / 9; }

/* გრძელი ბმული ან სიტყვა ბარათიდან არ გადმოვა */
.card p { overflow-wrap: anywhere; }`,
            tip: 'ბრაუზერის zoom 200%-ზე გვერდი უნდა იკითხებოდეს (WCAG 1.4.4). ფიქსირებული height: 40px ტექსტიან ბლოკზე ამ დროს ტექსტს გადმოაფრქვევს. min-height ან padding აირჩიე.',
        },
        run(out) {
            demoBoxModel(out);
        },
    },
    {
        id: 'flex',
        title: 'Flexbox და Position',
        en: 'main/cross axis · static · relative · absolute · sticky',
        label: 'Flex',
        short: 'Flex',
        icon: 'split',
        summary: '<code>display: flex</code> შვილებს ერთ ხაზზე (1D) ალაგებს. <b>მთავარი ღერძი</b> (<code>flex-direction</code>) და <code>justify-content</code> მასზე, <b>გარდიგარდმო ღერძი</b> და <code>align-items</code> მის პერპენდიკულარულად. <code>flex: 1</code> დარჩენილ ადგილს იყოფს. <code>position</code> ელემენტს ნაკადიდან იღებს: absolute უახლოეს position-იან წინაპარს ეყრდნობა, sticky კი გადახვევისას ეკრანზე „ეწებება“.',
        analogy: 'წიგნების თარო. flex-direction თაროს მიმართულებაა, justify-content: წიგნები მარცხნივ, ცენტრში თუ თანაბრად დაშორებული. align-items: დაბალი და მაღალი წიგნები ქვემოთ თუ ზემოთ ასწორდება. position: absolute კი თაროზე მიწებებული სტიკერია: წიგნებს არ აწვება და ადგილს არ იკავებს.',
        keyPoints: [
            'justify → მთავარი ღერძი, align → გარდიგარდმო',
            'gap და არა margin შვილებს შორის',
            'absolute ეძებს position-იან მშობელს',
        ],
        bridge: 'ერთი ყუთის ზომა ვიცით. ახლა ბევრი ყუთი ერთად: მენიუ ერთ ხაზზე, ღილაკები და ბეიჯი ბარათის კუთხეში.',
        code: `.header {
  display: flex;
  justify-content: space-between; /* ლოგო მარცხნივ, მენიუ მარჯვნივ */
  align-items: center;             /* ვერტიკალურად ცენტრში */
  gap: 1rem;
  position: sticky;                /* გადახვევისას ზემოთ რჩება */
  top: 0;
  z-index: 10;
}

.card { position: relative; }
.badge {
  position: absolute;              /* .card-ის კუთხეში */
  top: 8px;
  right: 8px;
}`,
        more: {
            title: 'flex-grow, flex-shrink, flex-basis და positions-ის ხაფანგები',
            points: [
                '<code>flex: 1</code> = <code>flex-grow: 1; flex-shrink: 1; flex-basis: 0%</code>: ყველა თანაბრად ინაწილებს',
                '<code>flex-basis</code> საწყისი ზომაა, <code>grow</code> ზედმეტი ადგილის წილი, <code>shrink</code> კი ის, თუ რამდენით შეიძლება დაპატარავდეს',
                '<code>flex-wrap: wrap</code>: არ ეტევა? შემდეგ ხაზზე გადადის',
                '<code>align-self</code>: ერთი შვილი გამონაკლისად. <code>margin-left: auto</code> კი ერთ ელემენტს ბოლოში უბიძგებს',
                'ხაფანგი: flex-შვილი გრძელი ტექსტით კონტეინერიდან გადმოდის. მიზეზი <code>min-width: auto</code>-ა, გამოსავალი კი <code>min-width: 0</code>',
                '<code>relative</code>: ადგილი რჩება, ელემენტი იწევს. <code>absolute</code>: ადგილი ქრება. <code>fixed</code>: ეკრანზე მიმაგრებული',
                '<code>sticky</code> არ მუშაობს? რომელიმე წინაპარს <code>overflow: hidden</code> აქვს, ან <code>top</code> არ წერია',
                '<code>z-index</code> მხოლოდ position-იან (ან flex/grid შვილ) ელემენტზე მუშაობს და stacking context-ის შიგნით: <code>transform</code> და <code>opacity</code> ახალ კონტექსტს ქმნის',
                'ცენტრირება: <code>display: grid; place-items: center</code>, ან flex-ში <code>justify-content</code> და <code>align-items</code>',
            ],
            code: `/* ბარათების ღილაკები ყოველთვის ბოლოში */
.card { display: flex; flex-direction: column; }
.card button { margin-top: auto; }

/* გრძელი სათაური ...-ით, გადმოსვლის გარეშე */
.row > .title { flex: 1; min-width: 0; }
.title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* „ყველაფრის ცენტრში“ */
.hero { display: grid; place-items: center; min-height: 100dvh; }`,
            tip: 'z-index: 99999 თითქმის ყოველთვის ნიშნავს, რომ stacking context ვერ გაიგე. DevTools-ის Layers პანელი ფენებს 3D-ში გაჩვენებს.',
        },
        run(out) {
            demoFlex(out);
        },
    },
    {
        id: 'grid',
        title: 'CSS Grid და ცხრილები',
        en: 'fr · repeat() · minmax() · auto-fit · table',
        label: 'Grid',
        short: 'Grid',
        icon: 'blocks',
        summary: '<code>display: grid</code> ორ განზომილებაშია (2D): სვეტები და სტრიქონები ერთად. <code>fr</code> თავისუფალი ადგილის წილია, <code>repeat(auto-fit, minmax(200px, 1fr))</code> კი სვეტებს თვითონ ითვლის, media query-ის გარეშე. მონაცემისთვის კი (ფასები, განრიგი) ნამდვილი <code>&lt;table&gt;</code> გვჭირდება: <code>thead</code>, <code>th scope</code>, <code>caption</code>.',
        analogy: 'Flexbox მატარებელია: ვაგონები ერთ ხაზზე და ზომას თვითონ ირჩევენ. Grid ჭადრაკის დაფაა: ჯერ უჯრებს ხატავ, მერე ფიგურებს სვამ, ზოგი ფიგურა კი რამდენიმე უჯრას იკავებს. table კი ელექტრონული ცხრილია: სტრიქონს და სვეტს სახელი აქვს.',
        keyPoints: [
            'Flex: 1D, შიგთავსიდან. Grid: 2D, ნახაზიდან',
            'auto-fit + minmax = რესპონსივი უფასოდ',
            'table მონაცემისთვის, არასოდეს განლაგებისთვის',
        ],
        bridge: 'Flexbox ერთ ხაზს ალაგებს. ვიტრინას კი ბადე სჭირდება: ბარათები სტრიქონებად და სვეტებად, ზუსტად.',
        code: `.plants {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.page {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-areas:
    "head head"
    "side main"
    "foot foot";
}
.page > header { grid-area: head; }
.featured { grid-column: span 2; } /* ორ სვეტზე */`,
        more: {
            title: 'auto-fill vs auto-fit, subgrid და სემანტიკური ცხრილი',
            points: [
                '<code>auto-fill</code> ცარიელ სვეტებსაც ტოვებს, <code>auto-fit</code> არსებულ ელემენტებს აფართოებს',
                '<code>minmax(0, 1fr)</code>: გრძელი შიგთავსი სვეტს აღარ ფართოებს (იგივე ხაფანგი, რაც flex-ის min-width)',
                '<code>grid-column: 1 / -1</code>: პირველი ხაზიდან ბოლომდე, მთელ სიგანეზე',
                '<code>subgrid</code>: ბარათების სათაური, ტექსტი და ღილაკი მეზობელ ბარათებში ერთ ხაზზე ჯდება',
                '<code>place-items</code>, <code>justify-items</code>, <code>align-content</code>: უჯრების შიგნით გასწორება',
                'ისტორია: 2000-იანებში გვერდებს <code>&lt;table&gt;</code>-ით ალაგებდნენ. ეს ანტი-პატერნია: screen reader ყოველ უჯრას ცხრილად კითხულობს, ტელეფონზე კი ვერ გადაეწყობა',
                'ცხრილი: <code>&lt;caption&gt;</code> სათაურია, <code>&lt;th scope="col"&gt;</code> სვეტის, <code>scope="row"</code> სტრიქონის სათაური',
                'ვიწრო ეკრანზე ცხრილი კონტეინერში ჩასვი: <code>overflow-x: auto</code>, რომ მთელ გვერდს არ გაეჭიმოს',
            ],
            code: `<table>
  <caption>მცენარეების ფასები</caption>
  <thead>
    <tr><th scope="col">მცენარე</th><th scope="col">ფასი</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">მონსტერა</th><td>45 ₾</td></tr>
    <tr><th scope="row">ფიკუსი</th><td>30 ₾</td></tr>
  </tbody>
</table>

/* ბარათების შიგთავსი მეზობლებთან ერთ ხაზზე */
.card { display: grid; grid-row: span 3; grid-template-rows: subgrid; }`,
            tip: 'DevTools-ში grid კონტეინერის გვერდით „grid“ ბეიჯია: დააჭირე და ხაზები, ნომრები და არეების სახელები გვერდზევე დაიხატება.',
        },
        run(out) {
            demoGrid(out);
        },
    },
    {
        id: 'responsive',
        title: 'რესპონსიული დიზაინი',
        en: 'Mobile-first · Media · Container Queries · clamp()',
        label: 'რესპონსივი',
        short: 'Responsive',
        icon: 'monitor',
        summary: '<b>Mobile-first</b>: ჯერ ტელეფონის სტილი, მერე <code>@media (min-width: …)</code>-ით ვამატებთ. <code>clamp(min, ideal, max)</code> შრიფტს ეკრანს აყოლებს, <code>srcset</code> და <code>sizes</code> კი ბრაუზერს სწორი ზომის სურათს აარჩევინებს. 2026-ში კომპონენტები <b>container query</b>-ებით კონტეინერს უსმენენ და არა ეკრანს.',
        analogy: 'წყალი ჭურჭელში. ჭიქაში ჩაასხამ: ჭიქის ფორმას იღებს. ვედროში: ვედროსას. რესპონსიული გვერდი წყალია: ტელეფონში ერთ სვეტად მიედინება, დესკტოპზე სამად. container query კი წყლის წვეთია, რომელიც ჭიქას კი არა, საკუთარ ქილას უყურებს.',
        keyPoints: [
            'viewport meta, მერე min-width media query',
            'clamp() შრიფტისთვის, % და fr სიგანისთვის',
            'srcset + sizes: ტელეფონი 4K სურათს არ ტვირთავს',
        ],
        bridge: 'Grid და Flex ვიცით. მაგრამ ვიტრინას ხალხი უმეტესად ტელეფონით ხსნის. ერთი კოდი ყველა ეკრანზე უნდა იმუშაოს.',
        code: `/* mobile-first: ნაგულისხმევი = ტელეფონი */
.plants { display: grid; gap: 1rem; }

@media (min-width: 600px) {
  .plants { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 900px) {
  .plants { grid-template-columns: repeat(3, 1fr); }
}

h1 { font-size: clamp(1.5rem, 3vw + 1rem, 3rem); }

<img src="plant-960.webp"
     srcset="plant-480.webp 480w, plant-960.webp 960w, plant-1440.webp 1440w"
     sizes="(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw"
     alt="მონსტერა" width="960" height="640" loading="lazy">`,
        more: {
            title: 'container queries, dvh, picture და მოდერნული breakpoint-ები',
            points: [
                'breakpoint-ს შიგთავსი ირჩევს, არა iPhone-ის მოდელი: სადაც დიზაინი „ტყდება“, იქ ჩასვი',
                '<code>@container (min-width: 400px)</code>: ბარათი გვერდით სვეტშიც და მთავარ ნაწილშიც სწორად ლაგდება. მშობელს <code>container-type: inline-size</code> სჭირდება',
                '<code>100vh</code>-ის ბაგი ტელეფონზე: მისამართის ზოლი ეკრანს ფარავს. <code>100dvh</code> (dynamic), <code>svh</code>, <code>lvh</code> ამას ასწორებს',
                '<code>&lt;picture&gt;</code>: სხვადასხვა ფორმატი (<code>avif</code>, <code>webp</code>) და სხვა კადრი სხვა ეკრანისთვის (art direction)',
                '<code>loading="lazy"</code> ეკრანს მიღმა სურათებისთვის. პირველ, დიდ სურათს კი პირიქით <code>fetchpriority="high"</code> (LCP)',
                'input-ის შრიფტი 16px-ზე ნაკლებია? iPhone ფოკუსისას გვერდს აადიდებს',
                '<code>@media (hover: hover)</code>: hover ეფექტი მხოლოდ მაუსიან მოწყობილობებზე',
                'შეხების სამიზნე მინიმუმ 24×24 CSS px (WCAG 2.2), უკეთესია 44×44',
                'Core Web Vitals: LCP (ჩატვირთვა), CLS (ხტუნვა), INP (რეაქცია). Google ამით გვერდს რეიტინგში აფასებს',
            ],
            code: `.sidebar, .main { container-type: inline-size; }

.card { display: grid; gap: .75rem; }
@container (min-width: 420px) {
  .card { grid-template-columns: 160px 1fr; } /* სურათი გვერდით */
}

.hero { min-height: 100dvh; }

<picture>
  <source srcset="hero.avif" type="image/avif">
  <source srcset="hero.webp" type="image/webp">
  <img src="hero.jpg" alt="სანერგე" width="1600" height="900" fetchpriority="high">
</picture>`,
            tip: 'DevTools → Device Toolbar (Ctrl+Shift+M), მაგრამ ნამდვილ ტელეფონზეც გამოსცადე: შეხება, მისამართის ზოლი და ნელი 4G სიმულაციაში არ ჩანს. Network → „Slow 4G“ ცოტას მაინც გაჩვენებს.',
        },
        run(out) {
            demoResponsive(out);
        },
    },
    {
        id: 'motion',
        title: 'ტრანზიციები და ანიმაცია',
        en: 'transition · transform · @keyframes · performance',
        label: 'ანიმაცია',
        short: 'Motion',
        icon: 'sparkles',
        summary: '<code>transition</code> ორ მდგომარეობას შორის გადასვლაა (hover, ფოკუსი, კლასი). <code>transform</code> (translate, scale, rotate) ელემენტს მეზობლების შეწუხების გარეშე ამოძრავებს. <code>@keyframes</code> დამოუკიდებელი, მრავალსაფეხურიანი ანიმაციაა. სწრაფია მხოლოდ <b>transform</b> და <b>opacity</b>, ხოლო <code>prefers-reduced-motion</code> აუცილებლად უნდა გაითვალისწინო.',
        analogy: 'მულტფილმი. transition: ორი კადრი (დასაწყისი და ბოლო), შუალედს ბრაუზერი თვითონ ხატავს. keyframes: სცენარი რამდენიმე კადრით. width-ის ანიმაცია მთელი ფონის თავიდან დახატვაა ყოველ კადრზე, transform კი გამჭვირვალე ფირის გადაწევა: ფონს არავინ ეხება.',
        keyPoints: [
            'ანიმაცია transform-ით და opacity-ით',
            'transition: all არა, მხოლოდ საჭირო თვისება',
            'reduced-motion: მოძრაობა შეამცირე',
        ],
        bridge: 'განლაგება ყველა ეკრანზე მუშაობს. ახლა სიცოცხლე: ღილაკი რეაგირებს, ბარათი იწევს, ჩატვირთვისას skeleton ციმციმებს.',
        code: `.card {
  transition: transform .25s ease-out, box-shadow .25s ease-out;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 30px -12px rgb(0 0 0 / .3);
}

@keyframes pulse {
  from { opacity: .4; }
  to   { opacity: 1; }
}
.skeleton {
  animation: pulse 1s ease-in-out infinite alternate;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}`,
        more: {
            title: 'რენდერის მილსადენი, GPU და მოდერნული ანიმაცია',
            points: [
                'ყოველი კადრი: <b>Style → Layout → Paint → Composite</b>. 60fps-ზე ერთ კადრს 16ms აქვს',
                '<code>width</code>, <code>top</code>, <code>margin</code> → Layout (reflow): ყველაზე ძვირი. <code>color</code>, <code>background</code> → Paint. <code>transform</code>, <code>opacity</code> → მხოლოდ Composite, GPU-ზე',
                '<code>will-change: transform</code> ფენას წინასწარ ამზადებს. ყველაფერზე ნუ დაწერ: მეხსიერებას ჭამს',
                'timing: <code>ease-out</code> შემოსვლისთვის, <code>ease-in</code> გასვლისთვის, <code>cubic-bezier()</code> „ზამბარისთვის“',
                '<code>animation-fill-mode: forwards</code>: ბოლო კადრი რჩება. <code>both</code>: delay-ის დროს პირველიც',
                'ცალკე თვისებები: <code>translate</code>, <code>scale</code>, <code>rotate</code>. ერთმანეთს აღარ გადაწერენ',
                'View Transitions API: გვერდებს შორის გლუვი გადასვლა <code>@view-transition { navigation: auto; }</code>-ით',
                'scroll-driven: <code>animation-timeline: view()</code>. ელემენტი გადახვევისას ჩნდება, JS-ის გარეშე',
                'მოციმციმე ანიმაცია წამში 3-ჯერ მეტი ეპილეფსიის შეტევას იწვევს (WCAG 2.3.1)',
            ],
            code: `/* ჩნდება გადახვევისას, JS-ის გარეშე */
.card {
  animation: appear linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 30%;
}
@keyframes appear {
  from { opacity: 0; translate: 0 40px; }
}

/* გვერდებს შორის გადასვლა (MPA) */
@view-transition { navigation: auto; }`,
            tip: 'DevTools → Performance → ჩაწერე ანიმაცია. იისფერი ზოლები (Layout) ბევრია? რომელიღაც ანიმაცია layout-ის თვისებას ცვლის. Rendering → „Paint flashing“ გადახატულ არეებს მწვანედ აჩვენებს.',
        },
        run(out) {
            demoMotion(out);
        },
    },
    {
        id: 'forms',
        title: 'ფორმები და ხელმისაწვდომობა',
        en: 'label · input types · validation · ARIA · POUR',
        label: 'ფორმები',
        short: 'Forms',
        icon: 'clipboardList',
        summary: 'ფორმა მომხმარებელთან საუბარია. ყოველ ველს <code>&lt;label&gt;</code> სჭირდება, ჯგუფს <code>&lt;fieldset&gt;</code> და <code>&lt;legend&gt;</code>, ტიპს კი სწორი <code>type</code> (email, tel, date): ტელეფონზე სწორი კლავიატურაც ასე ჩნდება. ვალიდაცია: <code>required</code>, <code>min</code>, <code>pattern</code>. შეცდომა ხილული უნდა იყოს, ველთან <code>aria-describedby</code>-ით დაკავშირებული და <code>aria-invalid</code>-ით მონიშნული.',
        analogy: 'ბანკის ბლანკი. ყოველ უჯრას წარწერა აქვს (label), placeholder კი ფანქრით დაწერილი მინიშნებაა, რომელიც წერისას იშლება. თანამშრომელი შეცდომას წითლად მონიშნავს და გვერდით მიაწერს, რა არის არასწორი. უბრალოდ „არასწორია“ რომ დაეწერა, ვერაფერს გაიგებდი.',
        keyPoints: [
            'ყოველ input-ს label, placeholder არ არის label',
            'შეცდომა: ტექსტი + aria-invalid + describedby',
            'POUR: Perceivable · Operable · Understandable · Robust',
        ],
        bridge: 'ვიტრინა ლამაზია და ცოცხალი. ახლა ყველაზე მნიშვნელოვანი: მომხმარებელმა შეკვეთა უნდა გააფორმოს, მათ შორის კლავიატურით და screen reader-ით.',
        code: `<form>
  <label for="email">ელფოსტა</label>
  <input id="email" type="email" required autocomplete="email"
         aria-invalid="true" aria-describedby="email-error">
  <p id="email-error">ელფოსტას @ და დომენი აკლია.</p>

  <fieldset>
    <legend>მიწოდება</legend>
    <label><input type="radio" name="ship" value="courier"> კურიერი</label>
    <label><input type="radio" name="ship" value="pickup"> თვითგატანა</label>
  </fieldset>

  <button type="submit">შეკვეთა</button>
</form>`,
        more: {
            title: 'ფორმის მდგომარეობები, ARIA და WCAG',
            points: [
                'მდგომარეობები: Default · Focus · Valid · Invalid · Disabled · Submitting · Success · Failure. თითოეული დიზაინში უნდა არსებობდეს',
                '<code>:user-invalid</code>: შეცდომა მხოლოდ მას შემდეგ, რაც მომხმარებელი ველს შეეხო. <code>:invalid</code> ცარიელ ფორმასაც წითლად ხატავდა',
                '<code>autocomplete</code> (<code>email</code>, <code>tel</code>, <code>street-address</code>, <code>one-time-code</code>): ბრაუზერი ავსებს, მომხმარებელი წამებს ზოგავს',
                '<code>inputmode="numeric"</code>: ციფრების კლავიატურა ბარათის ნომრისთვის (ის რიცხვი არ არის: <code>type="text"</code>)',
                'ARIA-ს ოქროს წესი: მშობლიური ელემენტი ჯობს. <code>role="button"</code>-იან div-ს კლავიატურა მაინც ხელით მოუნდება',
                '<code>role="alert"</code> / <code>aria-live="polite"</code>: გაგზავნის შედეგი screen reader-მაც უნდა გამოაცხადოს',
                'ფერი არასოდეს უნდა იყოს ერთადერთი სიგნალი: წითელ ჩარჩოს ტექსტი და ხატულაც ახლავს (ფერისბრმა მომხმარებლები)',
                '<code>:focus-visible</code>: ფოკუსის ჩარჩო კლავიატურისთვის. <code>outline: none</code> ჩანაცვლების გარეშე დიდი შეცდომაა',
                'კონტრასტი: ჩვეულებრივი ტექსტი 4.5:1, დიდი 3:1. DevTools-ის color picker-ი ამას აჩვენებს',
            ],
            code: `input:user-invalid {
  border-color: var(--danger);
}
input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}

/* ტელეფონზე ციფრები, მაგრამ ნომერი ტექსტია */
<input type="text" inputmode="numeric" autocomplete="cc-number">

<!-- შედეგს screen reader-იც ამბობს -->
<p role="alert">შეკვეთა მიღებულია!</p>`,
            tip: 'სცადე ფორმის შევსება მხოლოდ კლავიატურით (Tab, Shift+Tab, Space, Enter, ისრები), მერე Windows-ზე NVDA-ით (უფასოა) ან Mac-ზე VoiceOver-ით (Cmd+F5). 5 წუთი საკმარისია, რომ ყველაზე დიდ ბაგებს მიაგნო.',
        },
        run(out) {
            demoForms(out);
        },
    },
    {
        id: 'tokens',
        title: 'CSS ცვლადები და დიზაინ-ტოკენები',
        en: 'Custom Properties · Tokens · Themes · SCSS · Tailwind',
        label: 'ტოკენები',
        short: 'Tokens',
        icon: 'braces',
        summary: '<code>--brand: #0284c7</code> CSS ცვლადია, <code>var(--brand)</code> კი მისი გამოყენება. ტოკენები ორ სართულად იწერება: <b>primitive</b> (რა ფერები გვაქვს: <code>--sky-600</code>) და <b>semantic</b> (სად: <code>--color-brand</code>, <code>--color-bg</code>). კომპონენტი მხოლოდ სემანტიკურს იყენებს, ამიტომ ნათელი და მუქი თემა რამდენიმე ცვლადის გადაწერაა.',
        analogy: 'რესტორნის მენიუ. მზარეული წერს არა „ნაჭერი №47“, არამედ „დღის თევზი“. დღეს ორაგულია, ხვალ კალმახი: მენიუ (კომპონენტი) არ იცვლება, იცვლება მხოლოდ ის, რაზეც ეს სახელი მიუთითებს. primitive სასაწყობო სიაა, semantic კი მენიუ.',
        keyPoints: [
            'primitive → semantic → component',
            'კომპონენტში ფერს პირდაპირ არ წერ',
            'თემა = სემანტიკური ტოკენების ახალი მნიშვნელობები',
        ],
        bridge: 'ვიტრინა მზადაა, მაგრამ ფერი 40 ადგილას წერია. ბრენდი ფერს ცვლის, მომხმარებელს კი მუქი თემა უნდა. ერთი წყარო გვჭირდება.',
        code: `:root {
  /* primitive */
  --sky-600: #0284c7;
  --slate-50: #f8fafc;
  --slate-900: #0f172a;
  --space-4: 1rem;

  /* semantic */
  color-scheme: light dark;
  --color-brand: var(--sky-600);
  --color-bg: light-dark(var(--slate-50), var(--slate-900));
  --color-text: light-dark(var(--slate-900), var(--slate-50));
}

.button {
  background: var(--color-brand);
  padding: var(--space-4);
}`,
        more: {
            title: 'თემები, SCSS, Tailwind და როდის რომელი',
            points: [
                'ტოკენების კატეგორიები: Color · Typography · Spacing · Radius · Shadow · Border · Motion (duration, easing)',
                '<code>light-dark(ნათელი, მუქი)</code> და <code>color-scheme</code>: სისტემის თემას თვითონ მიჰყვება, JS-ის გარეშე',
                'მომხმარებლის არჩევანი: <code>[data-theme="dark"]</code> ატრიბუტი <code>&lt;html&gt;</code>-ზე და იქ სემანტიკური ტოკენების ახალი მნიშვნელობები',
                '<code>color-mix(in oklch, var(--brand) 15%, white)</code>: ღია ვარიანტი ახალი ცვლადის გარეშე',
                'CSS ცვლადი ცოცხალია: JS-ით ან media query-ით იცვლება. SCSS-ის <code>$var</code> კი build-ისას ქრება',
                'SCSS-ში ჯერ კიდევ სასარგებლოა: <code>@mixin</code>, <code>@each</code> ტოკენების გენერაციისთვის, ფაილების დაყოფა. Nesting უკვე ჩვეულებრივ CSS-შიც არის',
                'Tailwind: utility-first. <code>class="p-4 rounded-xl bg-sky-600 hover:bg-sky-700 md:p-6"</code>. ტოკენები <code>@theme</code>-შია',
                'Tailwind-ის პრეფიქსები: <code>sm: md: lg: xl:</code> (min-width), <code>hover: focus: disabled: group-hover: dark:</code>',
                'როდის ჩვეულებრივი CSS: რთული ანიმაცია, მესამე მხარის HTML (CMS, markdown), ან როცა ერთი კლასის სია უკვე 20 utility-ს შეიცავს',
            ],
            code: `/* მომხმარებლის არჩევანი */
[data-theme="dark"] {
  --color-bg: var(--slate-900);
  --color-text: var(--slate-50);
}

/* Tailwind v4: ტოკენები CSS-შივე */
@import "tailwindcss";
@theme {
  --color-brand: #0284c7;
  --radius-card: 1rem;
}

<button class="bg-brand rounded-card px-4 py-2 hover:opacity-90
               focus-visible:outline-2 disabled:opacity-50 md:px-6">
  კალათაში
</button>`,
            tip: 'Figma-ს Variables და კოდის CSS ცვლადები ერთი და იგივე სახელით უნდა იწერებოდეს (--color-brand). მაშინ დიზაინერი და დეველოპერი ერთ ენაზე ლაპარაკობენ, ახალი თემა კი ერთი ფაილია.',
        },
        run(out) {
            demoTokens(out);
        },
    },
];
