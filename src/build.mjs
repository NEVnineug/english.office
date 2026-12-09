// Статична збірка сайту English Office: node src/build.mjs → docs/
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { icon } from './icons.mjs';
import {
  SITE, STATS, INDUSTRIES, REASONS, PROGRAMS, STEPS, FAQ, SEO_TEXT, VIDEO_ID,
} from './content.mjs';
import { esc, img, cta } from './lib.mjs';
import { BUILD, stats, clientsMarquee, testingBand, leadSection, layout } from './layout.mjs';
import { priceMatrix, loadPage, findBlock, TEACHERS, casesSection } from './sections.mjs';
import { innerPages } from './inner.mjs';
import { doodle } from './doodles.mjs';

const CORP_PRICE = findBlock(loadPage('corporate'), 'price').data;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'docs');

function faqBlock() {
  return FAQ.map((f, i) => `
  <details class="faq__item"${i === 0 ? ' open' : ''}>
    <summary class="faq__q"><span>${f.q}</span><span class="faq__icon">${icon('plus', 'icon icon--sm')}</span></summary>
    <div class="faq__a">${f.a}</div>
  </details>`).join('');
}

/* ------------------------------------------------------------------ index */
function indexPage() {
  const body = `
<div class="frame">
  <section class="sheet sheet--light hero" aria-labelledby="hero-title">
    <div class="container hero__grid">
      <div class="hero__content">
        <nav class="loc-tabs" aria-label="Де проходить навчання">
          <a class="loc-tabs__item" href="index.html" aria-current="page">Online</a>
          <a class="loc-tabs__item" href="poland.html">У Польщі</a>
          <a class="loc-tabs__item" href="europe.html">В Європі</a>
        </nav>
        <h1 class="display" id="hero-title">
          <span class="display__line">Корпоративна</span>
          <span class="display__line"><span class="display__accent">англійська<svg class="scribble" viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true"><path d="M4 18C70 8 160 5 230 9c48 3 100 7 166 4M30 24c80-6 190-8 300-4" /></svg></span> <span class="display__tail">онлайн</span></span>
        </h1>
        <p class="lead-text">Прокачаємо вашу команду англійською під бізнес-цілі. <strong>Беремо на себе організацію, контроль і результат.</strong></p>
        <div class="hero__actions">
          ${cta('Замовити консультацію', { source: 'hero', cls: 'btn--primary btn--lg' })}
          ${cta('Безкоштовне тестування', { title: 'Безкоштовне тестування співробітників', source: 'hero-secondary', cls: 'btn--ghost btn--lg', arrow: false })}
        </div>
        <div class="hero__trust">
          <img src="assets/img/cambridge-english.png" alt="Cambridge English Exam Preparation Centre" width="200" height="36">
          <p>Сертифікований центр Cambridge Assessment English з ${SITE.cambridgeSince} року</p>
        </div>
      </div>
      <div class="hero__aside">
        ${stats()}
        <button type="button" class="promo" data-lead="Забронювати знижку -20%" data-source="hero-promo" data-note="Акція: знижка -20% на перший місяць у новому році, до 31.12">
          <span class="promo__icon">${icon('gift')}</span>
          <span class="promo__text">
            <span class="promo__title">Знижка <span class="text-red">-20%</span> на перший місяць у 2027 році</span>
            <span class="promo__meta">Тільки до 31.12<span data-promo-days></span></span>
          </span>
          <span class="promo__arrow">${icon('arrow-right', 'icon icon--sm')}</span>
        </button>
      </div>
    </div>
    <div class="container">
      <div class="areas">
        <p class="areas__label">Ми навчаємо:</p>
        <ul class="areas__list" tabindex="0" aria-label="Галузі, для яких ми навчаємо">${INDUSTRIES.map((i) => `<li class="chip">${icon(i.icon, 'icon icon--sm')}${i.label}</li>`).join('')}</ul>
        <p class="areas__count"><strong>100+</strong> business areas</p>
      </div>
    </div>
  </section>

  ${clientsMarquee()}

  <div class="container">
    <figure class="mission reveal">
      <img class="mission__art mission__art--l" src="assets/img/illustration-envelope.png" alt="" width="136" height="124" loading="lazy">
      <blockquote class="mission__quote"><p>Ми допомагаємо українським компаніям ефективно спілкуватися англійською у&nbsp;всьому світі</p></blockquote>
      <img class="mission__art mission__art--r" src="assets/img/illustration-globe.png" alt="" width="132" height="92" loading="lazy">
    </figure>
  </div>

  <section class="reasons" aria-labelledby="reasons-title">
    <div class="container">
      <div class="section-head section-head--split">
        <h2 class="h2" id="reasons-title">Навіщо компаніям англійська?</h2>
        <p class="section-head__aside">Шість бізнес-ефектів, які отримує компанія, коли команда вільно працює англійською.</p>
      </div>
      <ol class="reasons__grid">
        ${REASONS.map((r, i) => `
        <li class="reason reveal" style="--d:${(i % 3) * 70}ms">
          <span class="reason__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h3 class="reason__title">${r.title}</h3>
          <p class="reason__text">${r.text}</p>
        </li>`).join('')}
      </ol>
      <div class="reasons__cta reveal">
        <p>Розкажіть, яку задачу бізнесу має вирішити англійська, — запропонуємо програму під неї.</p>
        ${cta('Обговорити цілі компанії', { title: 'Замовити консультацію', source: 'reasons', cls: 'btn--accent btn--lg' })}
      </div>
    </div>
  </section>
</div>

<section class="section learning" id="learning" aria-labelledby="learning-title">
  <div class="container">
    <div class="section-head section-head--split">
      <h2 class="h2" id="learning-title">Навчання, яке ми адаптуємо під вашу компанію</h2>
      <p class="section-head__aside">Програму, формат та інтенсивність підбираємо з урахуванням ваших завдань, термінів і рівня знань учасників.</p>
    </div>
    <div class="bento">
      <article class="tile tile--programs reveal">
        <p class="eyebrow">Програми</p>
        <h3 class="h3">Чого навчаємо</h3>
        <ol class="programs">
          ${PROGRAMS.map((p, i) => `<li class="program"><span class="program__num">${i + 1}</span><div><h4 class="program__title">${p.title}</h4><p>${p.text}</p></div></li>`).join('')}
        </ol>
        <div class="tile__art">${doodle('speech', { delay: 200 })}</div>
      </article>
      <article class="tile tile--format reveal" style="--d:80ms">
        <p class="eyebrow">Формат</p>
        <h3 class="h3">Як навчаємо</h3>
        <div class="format-grid">
          <div class="format-opt"><span class="format-opt__k">Склад</span><span class="format-opt__v">Індивідуально</span><span class="format-opt__or">або</span><span class="format-opt__v">Групи</span></div>
          <div class="format-opt"><span class="format-opt__k">Викладач</span><span class="format-opt__v">Локальний</span><span class="format-opt__or">або</span><span class="format-opt__v">Носій мови</span></div>
        </div>
      </article>
      <article class="tile tile--intensity reveal" style="--d:160ms">
        <p class="eyebrow">Інтенсивність</p>
        <h3 class="h3">Скільки занять на тиждень</h3>
        <div class="week">
          <div class="week__row"><span class="week__name">Інтенсив</span><span class="week__dots" aria-hidden="true"><i class="on"></i><i></i><i class="on"></i><i></i><i class="on"></i><i></i><i></i></span><span class="week__val">від 3 разів</span></div>
          <div class="week__row"><span class="week__name">Стандарт</span><span class="week__dots" aria-hidden="true"><i class="on"></i><i></i><i></i><i class="on"></i><i></i><i></i><i></i></span><span class="week__val">2 рази</span></div>
        </div>
      </article>
      <article class="tile tile--ink tile--employees reveal" style="--d:240ms">
        <p class="eyebrow eyebrow--light">Користь для працівників</p>
        <h3 class="h3">Що отримує кожен учасник</h3>
        <ul class="perks">
          <li><span class="perks__ic">${icon('target', 'icon icon--sm')}</span><div><h4>Робота з усіма English Skills</h4><p>Граматика, словниковий запас, Speaking skills, аудіювання та робота з текстами.</p></div></li>
          <li><span class="perks__ic">${icon('laptop', 'icon icon--sm')}</span><div><h4>Інтерактивні курси</h4><p>Лексика й граматика — на онлайн-платформі English Office.</p></div></li>
          <li><span class="perks__ic">${icon('telegram', 'icon icon--sm')}</span><div><h4>Telegram-канал</h4><p>Доступ до Telegram-каналу школи.</p></div></li>
        </ul>
      </article>
    </div>
  </div>
</section>

${testingBand()}

<section class="sheet sheet--surface steps" id="steps" aria-labelledby="steps-title">
  <div class="container">
    <div class="steps__head">
      <h2 class="h2" id="steps-title"><span class="text-red">Етапи</span> підготовки та запуску навчання</h2>
      <div class="steps__head-aside">
        <p>Від першої розмови до вимірюваного результату — шість кроків. Організацію беремо на себе.</p>
        ${cta('Почати з консультації', { title: 'Замовити консультацію', source: 'steps', cls: 'btn--primary' })}
      </div>
    </div>
    <ol class="steps__grid">
      ${STEPS.map((s, i) => `
      <li class="step reveal" style="--d:${(i % 3) * 80}ms">
        <span class="step__num">${i + 1}</span>
        <h3 class="step__title">${s.title}</h3>
        <p class="step__text">${s.text}</p>
        ${i % 3 !== 2 ? `<span class="step__arrow doodle doodle--${i < 3 ? 'arrow-dashed' : 'arrow-dashed'}" aria-hidden="true"></span>` : ''}
      </li>`).join('')}
    </ol>
    <span class="steps__loop doodle doodle--arrow-loop" aria-hidden="true"></span>
  </div>
</section>

<section class="section" id="pricing" aria-labelledby="pricing-title">
  <div class="container">${priceMatrix(CORP_PRICE, { id: 'pricing-title', title: 'Вартість навчання', lead: 'Ціна за урок знижується зі зростанням кількості студентів. Оберіть викладача, програму та формат — покажемо актуальні тарифи.', source: 'pricing' })}</div>
</section>

${casesSection(findBlock(loadPage('corporate'), 'cases'), { title: 'Наші кейси', id: 'cases-title', source: 'case' }).replace('<section class="sheet sheet--ink cases-tabs"', '<section class="sheet sheet--ink cases-tabs" id="cases"')}

<section class="section teachers" id="teachers" aria-labelledby="teachers-title">
  <div class="container">
    <div class="section-head section-head--split">
      <h2 class="h2" id="teachers-title">Наші викладачі <span class="h2__count">${TEACHERS.length}</span></h2>
      <p class="section-head__aside">Локальні викладачі та носії мови. Підберемо викладача під рівень, галузь і цілі вашої команди.</p>
    </div>
    <div class="teachers__grid">
      <article class="teacher reveal">
        <div class="teacher__photo">${img('teachers/kateryna.webp', 'Викладачка English Office Катерина', 436, 480)}</div>
        <div class="teacher__info">
          <h3 class="teacher__name">Катерина</h3>
          <dl class="teacher__facts">
            <div><dt>Освіта</dt><dd>Університет ім. Мечникова</dd></div>
            <div><dt>Викладає з</dt><dd>2023</dd></div>
          </dl>
          <a class="link-more" href="teachers.html#teacher-kateryna-eng-eo">Профіль викладача ${icon('arrow-right', 'icon icon--sm')}</a>
        </div>
      </article>
      <div class="teachers__side reveal" style="--d:100ms">
        <ul class="avatars" aria-label="Команда викладачів English Office">
          ${TEACHERS.filter((t) => t.slug !== 'teacher-kateryna-eng-eo').slice(0, 14).map((t) => `<li><a href="teachers.html#${esc(t.slug)}">${img(t.img, `${esc(t.name)}, викладач English Office`, 96, 76)}</a></li>`).join('')}
        </ul>
        <div class="method">
          <p class="eyebrow">Методика</p>
          <p class="method__text">Комунікативний підхід і методика таблиць, робота з лексикою та граматикою на нашій онлайн-платформі, регулярний моніторинг прогресу.</p>
          <div class="video" data-video="${VIDEO_ID}">
            <button type="button" class="video__btn" aria-label="Відтворити відео про методику таблиць">
              <img class="video__thumb" src="https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" onerror="this.remove()">
              <span class="video__play">${icon('play')}</span>
              <span class="video__caption">Відео: методика таблиць</span>
            </button>
          </div>
        </div>
        <div class="teachers__actions">
          ${cta('Обрати викладача', { title: 'Підібрати викладача', source: 'teachers', cls: 'btn--primary btn--lg' })}
          <a class="link-more" href="teachers.html">Усі ${TEACHERS.length} викладачів ${icon('arrow-right', 'icon icon--sm')}</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section--tight faq" id="faq" aria-labelledby="faq-title">
  <div class="container faq__grid">
    <div class="faq__side">
      <h2 class="h2" id="faq-title">Актуальні питання</h2>
      <div class="ask-card">
        <p class="ask-card__title">Не знайшли відповідь?</p>
        <p>Зателефонуйте або напишіть — розповімо про формати, ціни та старт навчання.</p>
        <a class="ask-card__link" href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')}${SITE.phone}</a>
        <a class="ask-card__link" href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')}${SITE.email}</a>
      </div>
    </div>
    <div class="faq__list">${faqBlock()}</div>
  </div>
</section>

${leadSection()}

<section class="section section--tight seo" aria-labelledby="seo-title">
  <div class="container">
    <div class="seo__card">
      <div class="seo__doodles" aria-hidden="true">
        ${['arrow', 'keyboard', 'mouse', 'boss-mug', 'stapler', 'offer', 'growth'].map((d) => `<span class="doodle doodle--office-${d}"></span>`).join('')}
      </div>
      <h2 class="seo__title" id="seo-title">Корпоративна англійська онлайн для співробітників</h2>
      <div class="seo__text" id="seo-text" data-collapsible>${SEO_TEXT}</div>
      <button type="button" class="seo__toggle" aria-expanded="false" aria-controls="seo-text" data-collapse-toggle><span>Читати ще</span>${icon('chevron-down', 'icon icon--sm')}</button>
    </div>
  </div>
</section>`;

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })),
  };
  const courseLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: 'Корпоративна англійська онлайн',
    description: 'Корпоративні онлайн-курси англійської для співробітників: загальна, бізнес-, розмовна англійська та спеціалізовані курси.',
    provider: { '@type': 'Organization', name: 'English Office', sameAs: SITE.url },
    offers: CORP_PRICE.teachers[0].programs[0].formats[0].cards.map((c) => ({ '@type': 'Offer', name: c.lessons, price: Number(c.price), priceCurrency: 'UAH', category: 'за урок' })),
  };
  return layout({
    path: 'index.html',
    title: 'Корпоративна англійська онлайн для компаній — English Office',
    description: 'Корпоративне навчання англійської онлайн для команд: тестування співробітників і пробне заняття безкоштовно, локальні викладачі та носії мови. Центр Cambridge English, 20+ років на ринку.',
    body,
    bodyClass: 'page-home',
    jsonld: [faqLd, courseLd],
  });
}

function thanksPage() {
  const body = `
<div class="plain-hero">
  <section class="page-hero page-hero--center" aria-labelledby="page-title">
    <div class="container narrow">
      <span class="thanks__ic">${icon('check')}</span>
      <h1 class="h1" id="page-title">Дякуємо, заявку отримано!</h1>
      <p class="lead-text">Менеджер English Office зв’яжеться з вами, щоб узгодити деталі. Якщо питання термінове — зателефонуйте: <a class="nowrap" href="${SITE.phoneHref}">${SITE.phone}</a>.</p>
      <div class="hero__actions hero__actions--center">
        <a class="btn btn--primary btn--lg" href="index.html"><span>На головну</span><span class="btn__icon">${icon('arrow-right')}</span></a>
        <a class="btn btn--ghost btn--lg" href="index.html#pricing"><span>Переглянути тарифи</span></a>
      </div>
    </div>
  </section>
</div>`;
  return layout({ path: 'thanks.html', title: 'Дякуємо за заявку — English Office', description: 'Заявку отримано. Менеджер English Office зв’яжеться з вами.', body, bodyClass: 'page-thanks' })
    .replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"');
}

function notFoundPage() {
  const body = `
<div class="plain-hero">
  <section class="page-hero page-hero--center" aria-labelledby="page-title">
    <div class="container narrow">
      <p class="nf__code" aria-hidden="true">404</p>
      <h1 class="h1" id="page-title">Сторінку не знайдено</h1>
      <p class="lead-text">Можливо, її перенесли. Почніть з головної або залиште заявку — ми підкажемо.</p>
      <div class="hero__actions hero__actions--center">
        <a class="btn btn--primary btn--lg" href="index.html"><span>На головну</span><span class="btn__icon">${icon('arrow-right')}</span></a>
        ${cta('Залишити заявку', { source: '404', cls: 'btn--ghost btn--lg', arrow: false })}
      </div>
    </div>
  </section>
</div>`;
  return layout({ path: '404.html', title: 'Сторінку не знайдено — English Office', description: 'Сторінку не знайдено. Перейдіть на головну English Office або залиште заявку — ми підкажемо.', body })
    .replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"');
}

/* ------------------------------------------------------------------ write */
rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, 'assets', 'css'), { recursive: true });
mkdirSync(join(DIST, 'assets', 'js'), { recursive: true });
cpSync(join(ROOT, 'src', 'assets'), join(DIST, 'assets'), { recursive: true });
cpSync(join(ROOT, 'src', 'styles', 'main.css'), join(DIST, 'assets', 'css', 'main.css'));
cpSync(join(ROOT, 'src', 'scripts', 'main.js'), join(DIST, 'assets', 'js', 'main.js'));

const pages = {
  'index.html': indexPage(),
  ...innerPages(),
  'thanks.html': thanksPage(),
  '404.html': notFoundPage(),
};
for (const [name, html] of Object.entries(pages)) writeFileSync(join(DIST, name), html);

const indexable = Object.keys(pages).filter((p) => !['thanks.html', '404.html'].includes(p));
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url><loc>${SITE.url}/${p === 'index.html' ? '' : p}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(DIST, '.nojekyll'), '');
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
console.log(`Built ${Object.keys(pages).length} pages → docs/`);
