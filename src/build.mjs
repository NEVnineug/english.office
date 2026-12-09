// Статична збірка сайту English Office: node src/build.mjs → docs/
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sprite, icon } from './icons.mjs';
import {
  SITE, STATS, INDUSTRIES, CLIENTS, REASONS, PROGRAMS, STEPS, PRICING, CASES, FAQ,
  NAV, FOOTER, SEO_TEXT, VIDEO_ID,
} from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'docs');
const BUILD = Date.now().toString(36);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => n.toLocaleString('uk-UA').replace(/ /g, ' ');
const img = (src, alt, w, h, extra = '') =>
  `<img src="assets/img/${src}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"${extra ? ' ' + extra : ''}>`;

// Кнопка, що відкриває модальну форму заявки з контекстом.
const cta = (label, { title = label, source = '', cls = 'btn--primary', note = '', arrow = true, extra = '' } = {}) =>
  `<button type="button" class="btn ${cls}" data-lead="${esc(title)}" data-source="${esc(source)}"${note ? ` data-note="${esc(note)}"` : ''}${extra ? ' ' + extra : ''}>
    <span>${label}</span>${arrow ? `<span class="btn__icon">${icon('arrow-right')}</span>` : ''}
  </button>`;

const socialLinks = (cls = 'socials') => {
  const items = Object.entries(SITE.social).filter(([, url]) => url);
  if (!items.length) return '';
  const names = { telegram: 'Telegram', youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', linkedin: 'LinkedIn' };
  return `<ul class="${cls}">${items
    .map(([k, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${names[k]}">${icon(k)}</a></li>`)
    .join('')}</ul>`;
};

/* ------------------------------------------------------------------ header */
function header(current) {
  const corpActive = NAV.corporate.some((l) => l.href === current);
  const link = (l, cls) => `<a class="${cls}" href="${l.href}"${l.href === current ? ' aria-current="page"' : ''}>${l.label}</a>`;
  return `
<a class="skip-link" href="#main">Перейти до змісту</a>
<header class="site-header" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="index.html" aria-label="English Office — на головну">
      <img src="assets/img/logo-english-office.png" alt="English Office" width="104" height="41">
    </a>
    <nav class="nav" aria-label="Основна навігація">
      <ul class="nav__list">
        <li class="nav__item nav__item--dd" data-dd>
          <button type="button" class="nav__link nav__trigger${corpActive ? ' is-active' : ''}" aria-expanded="false" aria-controls="dd-corp">
            Корпоративна англійська ${icon('chevron-down', 'icon icon--xs')}
          </button>
          <div class="dropdown" id="dd-corp">
            <ul>${NAV.corporate.map((l) => `<li>${link(l, 'dropdown__link')}</li>`).join('')}</ul>
          </div>
        </li>
        ${NAV.main.map((l) => `<li class="nav__item">${link(l, 'nav__link')}</li>`).join('')}
      </ul>
    </nav>
    <div class="site-header__actions">
      <a class="header-phone" href="${SITE.phoneHref}" aria-label="Зателефонувати: ${SITE.phone}">${icon('phone', 'icon icon--sm')}<span>${SITE.phone}</span></a>
      ${cta('Запис на демо-урок', { source: 'header', cls: 'btn--primary btn--sm header-cta', arrow: false })}
      <button type="button" class="burger" aria-label="Відкрити меню" aria-expanded="false" aria-controls="mobile-menu" data-burger>
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
  <div class="mobile-menu__inner">
    <p class="mobile-menu__label">Корпоративна англійська</p>
    <ul class="mobile-menu__list">${NAV.corporate.map((l) => `<li>${link(l, 'mobile-menu__link')}</li>`).join('')}</ul>
    <p class="mobile-menu__label">Курси</p>
    <ul class="mobile-menu__list">${NAV.main.map((l) => `<li>${link(l, 'mobile-menu__link')}</li>`).join('')}
      <li><a class="mobile-menu__link" href="contacts.html"${current === 'contacts.html' ? ' aria-current="page"' : ''}>Контакти</a></li></ul>
    <div class="mobile-menu__foot">
      ${cta('Запис на демо-урок', { source: 'mobile-menu', cls: 'btn--accent btn--block' })}
      <a class="mobile-menu__contact" href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')} ${SITE.phone}</a>
      <a class="mobile-menu__contact" href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')} ${SITE.email}</a>
    </div>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ footer */
function footer() {
  return `
<footer class="site-footer">
  <div class="sheet sheet--surface site-footer__sheet">
    <div class="container">
      <div class="site-footer__grid">
        <div class="site-footer__brand">
          <a href="index.html" class="brand" aria-label="English Office — на головну"><img src="assets/img/logo-english-office.png" alt="English Office" width="104" height="41" loading="lazy"></a>
          <p class="site-footer__title">Контакти</p>
          <ul class="contact-list">
            <li><a href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')}${SITE.email}</a></li>
            <li><a href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')}${SITE.phone}</a></li>
            ${SITE.social.telegram ? `<li><a href="${esc(SITE.social.telegram)}" target="_blank" rel="noopener">${icon('telegram', 'icon icon--sm')}Telegram</a></li>` : ''}
          </ul>
          <img class="site-footer__cambridge" src="assets/img/cambridge-english.png" alt="Cambridge English Exam Preparation Centre" width="190" height="34" loading="lazy">
        </div>
        ${FOOTER.map((col) => `
        <nav class="site-footer__col" aria-label="${esc(col.title)}">
          <p class="site-footer__title">${col.title}</p>
          <ul>${col.links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
        </nav>`).join('')}
      </div>
      <div class="site-footer__bottom">
        <div class="payments" aria-label="Приймаємо до оплати">
          <img src="assets/img/visa.png" alt="Visa" width="52" height="17" loading="lazy">
          <img src="assets/img/mastercard.png" alt="Mastercard" width="98" height="19" loading="lazy">
        </div>
        <p class="site-footer__copy">© ${SITE.founded}–${new Date().getFullYear()} English Office. Всі права захищені</p>
        ${socialLinks('socials')}
      </div>
    </div>
  </div>
</footer>
<nav class="mobile-bar" aria-label="Швидкий зв’язок" data-mobile-bar>
  <a class="mobile-bar__call" href="${SITE.phoneHref}" aria-label="Зателефонувати ${SITE.phone}">${icon('phone')}</a>
  ${cta('Безкоштовний демо-урок', { title: 'Запис на демо-урок', source: 'mobile-bar', cls: 'btn--primary btn--block' })}
</nav>`;
}

/* ------------------------------------------------------------------ forms */
const field = (name, label, { type = 'text', required = false, auto = '', placeholder = '', mode = '' } = {}) => `
  <div class="field">
    <input class="field__input" id="${name}" name="${name.replace(/^[a-z]+-/, '')}" type="${type}" placeholder=" "${required ? ' required aria-required="true"' : ''}${auto ? ` autocomplete="${auto}"` : ''}${mode ? ` inputmode="${mode}"` : ''}${placeholder ? ` data-placeholder="${placeholder}"` : ''}>
    <label class="field__label" for="${name}">${label}${required ? ' <span aria-hidden="true">*</span>' : ''}</label>
    <p class="field__error" id="${name}-error" aria-live="polite"></p>
  </div>`;

function leadForm(prefix, { submit = 'Записатися', source = '', title = 'Запис на демо-урок', fields = 'full', dark = false } = {}) {
  return `
<form class="lead-form${dark ? ' lead-form--dark' : ''}" data-lead-form novalidate>
  <input type="hidden" name="request" value="${esc(title)}">
  <input type="hidden" name="source" value="${esc(source)}">
  <input type="hidden" name="note" value="">
  <div class="hp" aria-hidden="true"><label>Не заповнюйте <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="lead-form__grid">
    ${field(`${prefix}-name`, 'Ім’я', { required: true, auto: 'name' })}
    ${field(`${prefix}-phone`, 'Телефон', { type: 'tel', required: true, auto: 'tel', mode: 'tel', placeholder: '+38 (0__) ___ __ __' })}
    ${fields === 'full' ? field(`${prefix}-email`, 'E-mail', { type: 'email', auto: 'email', mode: 'email' }) : ''}
    ${fields === 'full' ? field(`${prefix}-city`, 'Місто', { auto: 'address-level2' }) : field(`${prefix}-company`, 'Компанія', { auto: 'organization' })}
  </div>
  <div class="lead-form__foot">
    <button type="submit" class="btn ${dark ? 'btn--accent' : 'btn--primary'} btn--lg"><span>${submit}</span><span class="btn__icon">${icon('arrow-right')}</span></button>
    <p class="lead-form__legal"><span aria-hidden="true">*</span> — обов’язкові поля. Надсилаючи форму, ви погоджуєтеся на обробку персональних даних для зв’язку з вами.</p>
  </div>
  <p class="lead-form__status" role="status" aria-live="polite"></p>
</form>`;
}

function modal() {
  return `
<dialog class="modal" id="lead-modal" aria-labelledby="modal-title" data-modal>
  <div class="modal__panel">
    <button type="button" class="modal__close" data-modal-close aria-label="Закрити">${icon('close')}</button>
    <p class="eyebrow">English Office · корпоративна англійська</p>
    <h2 class="modal__title" id="modal-title">Запис на демо-урок</h2>
    <p class="modal__sub" data-modal-sub>Залиште контакти — менеджер зв’яжеться з вами, щоб узгодити деталі.</p>
    <ul class="modal__perks">
      <li>${icon('check', 'icon icon--sm')} Тестування співробітників — безкоштовно</li>
      <li>${icon('check', 'icon icon--sm')} Пробне заняття — безкоштовно</li>
    </ul>
    ${leadForm('m', { submit: 'Надіслати заявку', source: 'modal', fields: 'short' })}
    <p class="modal__alt">Або зателефонуйте: <a href="${SITE.phoneHref}">${SITE.phone}</a></p>
  </div>
</dialog>`;
}

/* ------------------------------------------------------------------ shared blocks */
function stats({ dark = false } = {}) {
  return `
<ul class="stats${dark ? ' stats--dark' : ''}" data-stats>
  ${STATS.map((s, i) => `
  <li class="stat stat--${i + 1}">
    <p class="stat__value"><span data-count="${s.value}">${s.value}</span>${s.suffix}</p>
    <div class="stat__bar">
      <p class="stat__label">${s.label}</p>
      ${icon(s.icon, 'icon stat__icon')}
    </div>
  </li>`).join('')}
</ul>`;
}

function clientsMarquee() {
  const list = (hidden) => `<ul class="marquee__list"${hidden ? ' aria-hidden="true"' : ''}>${CLIENTS.map(([f, name, w, h]) =>
    `<li><img src="assets/img/clients/${f}.png" alt="${hidden ? '' : esc(name)}" width="${w}" height="${h}" style="width:${Math.round(w / 1.15)}px" loading="lazy" decoding="async"></li>`).join('')}</ul>`;
  return `
<section class="clients" aria-label="Нам довіряють">
  <div class="container clients__head">
    <p class="clients__label">Нам довіряють</p>
    <p class="clients__meta">${STATS[1].value} компаній на місяць навчаються з English Office</p>
  </div>
  <div class="marquee" data-marquee>
    <div class="marquee__track">${list(false)}${list(true)}</div>
  </div>
</section>`;
}

function pricingBlock({ heading = 'h2' } = {}) {
  const radios = (name, opts, label) => `
  <fieldset class="seg" data-pricing-input>
    <legend class="visually-hidden">${label}</legend>
    ${opts.map(([v, l, checked]) => `<label class="seg__opt"><input type="radio" name="${name}" value="${v}"${checked ? ' checked' : ''}><span>${l}</span></label>`).join('')}
  </fieldset>`;
  const cards = PRICING.tiers.map((t) => {
    const save = (PRICING.basePrice - t.price) * PRICING.lessons;
    const pct = Math.round((1 - t.price / PRICING.basePrice) * 100);
    return `
    <article class="price-card${t.popular ? ' price-card--popular' : ''}">
      <div class="price-card__tags">
        ${t.popular ? `<span class="tag tag--red">${icon('star', 'icon icon--xs')} Популярний</span>` : ''}
        ${pct ? `<span class="tag">−${pct}%</span>` : `<span class="tag tag--muted">Базова ціна</span>`}
        ${t.bonus ? `<span class="tag" title="Бонус">${icon('gift', 'icon icon--xs')} Бонус</span>` : ''}
      </div>
      <h3 class="price-card__name">${t.name}</h3>
      <p class="price-card__price"><strong>${t.price}</strong> грн / урок ${pct ? `<s aria-label="Без знижки ${PRICING.basePrice} гривень">${PRICING.basePrice} грн</s>` : ''}</p>
      <ul class="price-card__list">
        <li>${icon('users', 'icon icon--sm')} ${t.students}</li>
        <li>${icon('calendar', 'icon icon--sm')} ${PRICING.lessons} індивідуальних занять</li>
      </ul>
      <dl class="price-card__sum">
        <div><dt>Вартість пакету</dt><dd>${money(t.price * PRICING.lessons)} грн</dd></div>
        <div><dt>Ваша економія</dt><dd>${save ? `${money(save)} грн` : '—'}</dd></div>
      </dl>
      ${cta('Обрати', { title: `Тариф ${t.name}`, source: 'pricing', note: `Тариф ${t.name}: ${t.price} грн/урок, ${t.students}`, cls: t.popular ? 'btn--accent btn--block' : 'btn--primary btn--block', extra: `data-plan="${t.name}"` })}
      ${t.bonus ? `<p class="price-card__bonus">${icon('gift', 'icon icon--sm')}<span><b>${t.bonus.split(' до ')[0]}</b> до ${t.bonus.split(' до ').slice(1).join(' до ')}!</span></p>` : ''}
    </article>`;
  }).join('');
  return `
<div class="pricing" data-pricing>
  <div class="pricing__head">
    <${heading} class="h2" id="pricing-title">Вартість навчання</${heading}>
    <p class="pricing__lead">Ціна за урок знижується зі зростанням кількості студентів. Оберіть параметри — покажемо тарифи або розрахуємо вартість під вашу команду.</p>
  </div>
  <div class="pricing__controls">
    ${radios('teacher', [['local', 'Локальний викладач', true], ['native', 'Носій мови']], 'Викладач')}
    ${radios('format', [['ind50', 'Індивідуально · 50 хв', true], ['g60', 'Група · 60 хв'], ['g90', 'Група · 90 хв']], 'Формат занять')}
    ${radios('program', [['general', 'General', true], ['business', 'Business']], 'Програма')}
  </div>
  <div class="pricing__cards" data-pricing-cards>${cards}</div>
  <div class="pricing__custom" data-pricing-custom hidden>
    <div class="pricing__custom-text">
      <p class="eyebrow">Індивідуальний розрахунок</p>
      <h3 class="h3">Вартість для параметрів «<span data-pricing-summary></span>» розрахуємо під вашу команду</h3>
      <p>Ціна залежить від кількості студентів, формату й інтенсивності. Залиште заявку — менеджер підготує пропозицію.</p>
    </div>
    ${cta('Отримати розрахунок', { title: 'Розрахунок вартості', source: 'pricing-custom', cls: 'btn--accent btn--lg', extra: 'data-pricing-cta' })}
  </div>
  <p class="pricing__note" data-pricing-note>Ціни — за 1 урок у пакеті з ${PRICING.lessons} занять: локальний викладач · індивідуально (50 хв) · General.</p>
</div>`;
}

function faqBlock() {
  return FAQ.map((f, i) => `
  <details class="faq__item"${i === 0 ? ' open' : ''}>
    <summary class="faq__q"><span>${f.q}</span><span class="faq__icon">${icon('plus', 'icon icon--sm')}</span></summary>
    <div class="faq__a">${f.a}</div>
  </details>`).join('');
}

const testingBand = (source = 'testing-band') => `
<section class="container section-sm" aria-labelledby="testing-title">
  <div class="testing-band reveal">
    <div class="testing-band__text">
      <h2 class="testing-band__title" id="testing-title"><span class="text-red">Тестування співробітників</span> та пробне заняття — безкоштовно</h2>
      <p>Визначимо рівень кожного учасника й покажемо, як проходять заняття, ще до старту навчання.</p>
    </div>
    <div class="testing-band__art" aria-hidden="true"><span class="doodle doodle--testing"></span></div>
    ${cta('Пройти тестування', { title: 'Безкоштовне тестування співробітників', source, cls: 'btn--primary btn--lg' })}
  </div>
</section>`;

const leadSection = ({ title = 'Замовити демо-урок', sub = 'Тестування співробітників та пробне заняття — безкоштовно. Залиште контакти, і ми узгодимо зручний час.', source = 'lead-section', id = 'lead' } = {}) => `
<section class="sheet sheet--ink lead" id="${id}" aria-labelledby="${id}-title">
  <div class="container lead__grid">
    <div class="lead__content reveal">
      <p class="eyebrow eyebrow--light">Перший крок</p>
      <h2 class="h2" id="${id}-title">${title}</h2>
      <p class="lead__sub">${sub}</p>
      ${leadForm(id, { source, title, dark: true })}
      <div class="lead__alt">
        <span>Зручніше поговорити?</span>
        <a href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')}${SITE.phone}</a>
        <a href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')}${SITE.email}</a>
      </div>
    </div>
    <div class="lead__collage reveal" aria-hidden="true">
      ${img('photos/study-1.webp', '', 480, 720, 'class="lead__ph lead__ph--1"')}
      ${img('photos/study-2.webp', '', 479, 319, 'class="lead__ph lead__ph--2"')}
      ${img('photos/study-3.webp', '', 480, 320, 'class="lead__ph lead__ph--3"')}
      ${img('photos/study-4.webp', '', 269, 478, 'class="lead__ph lead__ph--4"')}
    </div>
  </div>
</section>`;

/* ------------------------------------------------------------------ layout */
function layout({ path, title, description, body, bodyClass = '', jsonld = [] }) {
  const url = `${SITE.url}/${path === 'index.html' ? '' : path}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'English Office',
      url: SITE.url,
      logo: `${SITE.url}/assets/img/logo-english-office.png`,
      email: SITE.email,
      telephone: SITE.phone.replace(/[^\d+]/g, ''),
      foundingDate: String(SITE.founded),
      description: 'Мовний центр, сертифікований Cambridge Assessment English. Корпоративна англійська для компаній онлайн, у Польщі та в Європі.',
    },
    ...jsonld,
  ];
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#030716">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="English Office">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.url}/assets/img/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/montserrat-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/main.css?v=${BUILD}">
<script>document.documentElement.classList.add('js');window.EO_CONFIG=${JSON.stringify({ formEndpoint: SITE.formEndpoint })};</script>
<script src="assets/js/main.js?v=${BUILD}" defer></script>
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body class="${bodyClass}">
${sprite()}
${header(path)}
<main id="main">
${body}
</main>
${footer()}
${modal()}
</body>
</html>
`;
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
        <button type="button" class="promo" data-lead="Speaking Clubs у подарунок" data-source="hero-promo" data-note="Акція: Speaking Clubs з носієм мови в подарунок до 31.12">
          <span class="promo__icon">${icon('gift')}</span>
          <span class="promo__text">
            <span class="promo__title">Даруємо <span class="text-red">Speaking Clubs</span> з носієм мови</span>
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
  <div class="container">${pricingBlock()}</div>
</section>

<section class="sheet sheet--ink cases" id="cases" aria-labelledby="cases-title">
  <div class="container">
    <div class="section-head section-head--split">
      <h2 class="h2" id="cases-title">Наші кейси</h2>
      <div class="cases__nav">
        <button type="button" class="round-btn" data-scroll="cases" data-dir="-1" aria-label="Попередній кейс">${icon('arrow-left', 'icon icon--sm')}</button>
        <button type="button" class="round-btn" data-scroll="cases" data-dir="1" aria-label="Наступний кейс">${icon('arrow-right', 'icon icon--sm')}</button>
      </div>
    </div>
    <ul class="cases__track" data-scroll-track="cases">
      ${CASES.map((c, i) => `
      <li class="case reveal" style="--d:${i * 80}ms">
        <div class="case__media">${img(`cases/${c.slug}.webp`, '', 480, 320)}</div>
        <div class="case__body">
          <p class="case__tag">Корпоративна англійська</p>
          <h3 class="case__title">${c.company}</h3>
          ${cta('Хочу так само', { title: 'Обговорити навчання для команди', source: `case-${c.slug}`, note: `Цікавить кейс ${c.company}`, cls: 'btn--outline-light btn--block' })}
        </div>
      </li>`).join('')}
      <li class="case case--cta reveal" style="--d:240ms">
        <div class="case__body">
          <p class="case__big">${STATS[1].value}</p>
          <p class="case__tag">компаній на місяць</p>
          <h3 class="case__title">Ваша команда може стати наступним кейсом</h3>
          ${cta('Замовити консультацію', { source: 'cases-cta', cls: 'btn--accent btn--block' })}
        </div>
      </li>
    </ul>
  </div>
</section>

<section class="section teachers" id="teachers" aria-labelledby="teachers-title">
  <div class="container">
    <div class="section-head section-head--split">
      <h2 class="h2" id="teachers-title">Наші викладачі <span class="h2__count">15</span></h2>
      <p class="section-head__aside">Локальні викладачі та носії мови. Підберемо викладача під рівень, галузь і цілі вашої команди.</p>
    </div>
    <div class="teachers__grid">
      <article class="teacher reveal">
        <div class="teacher__photo">${img('teachers/kateryna.webp', 'Викладачка English Office Катерина', 436, 480)}</div>
        <div class="teacher__info">
          <h3 class="teacher__name">Катерина</h3>
          <dl class="teacher__facts">
            <div><dt>Освіта</dt><dd>Університет ім. Мечникова</dd></div>
            <div><dt>Викладає з</dt><dd>2023 року</dd></div>
          </dl>
        </div>
      </article>
      <div class="teachers__side reveal" style="--d:100ms">
        <ul class="avatars" aria-label="Команда викладачів English Office">
          ${Array.from({ length: 15 }, (_, i) => `<li>${img(`teachers/t${String(i + 1).padStart(2, '0')}.webp`, `Викладач English Office ${i + 1}`, 96, 96)}</li>`).join('')}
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
        ${cta('Обрати викладача', { title: 'Підібрати викладача', source: 'teachers', cls: 'btn--primary btn--lg' })}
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
    offers: PRICING.tiers.map((t) => ({ '@type': 'Offer', name: t.name, price: t.price, priceCurrency: 'UAH', category: 'за урок' })),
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

/* ------------------------------------------------------------------ inner pages */
const pageHero = ({ crumb, eyebrow, title, lead, primary = 'Замовити консультацію', secondary = true, aside = '' }) => `
<div class="frame frame--inner">
  <section class="sheet sheet--light page-hero" aria-labelledby="page-title">
    <div class="container page-hero__grid">
      <div>
        <nav class="crumbs" aria-label="Хлібні крихти"><a href="index.html">English Office</a><span aria-hidden="true">/</span><span aria-current="page">${crumb}</span></nav>
        ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
        <h1 class="h1" id="page-title">${title}</h1>
        <p class="lead-text">${lead}</p>
        <div class="hero__actions">
          ${cta(primary, { title: primary, source: `page-${crumb}`, cls: 'btn--primary btn--lg' })}
          ${secondary ? `<a class="btn btn--ghost btn--lg" href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')}<span>${SITE.phone}</span></a>` : ''}
        </div>
      </div>
      <div class="page-hero__aside">${aside || stats()}</div>
    </div>
  </section>
  ${clientsMarquee()}
</div>`;

const nextSteps = () => `
<section class="section" aria-labelledby="next-title">
  <div class="container">
    <div class="section-head section-head--split">
      <h2 class="h2" id="next-title">Як почати</h2>
      <p class="section-head__aside">Тестування співробітників та пробне заняття — безкоштовно.</p>
    </div>
    <ol class="mini-steps">
      ${STEPS.slice(0, 3).map((s, i) => `<li class="step reveal" style="--d:${i * 80}ms"><span class="step__num">${i + 1}</span><h3 class="step__title">${s.title}</h3><p class="step__text">${s.text}</p></li>`).join('')}
    </ol>
  </div>
</section>`;

const related = (current) => {
  const all = [...NAV.corporate.slice(0, 1), ...NAV.corporate.slice(3), ...NAV.main].filter((l) => l.href !== current);
  return `
<section class="section section--tight" aria-labelledby="rel-title">
  <div class="container">
    <h2 class="h3" id="rel-title">Інші напрями English Office</h2>
    <ul class="related">${all.map((l) => `<li><a class="related__link" href="${l.href}"><span>${l.label}</span>${icon('arrow-up-right', 'icon icon--sm')}</a></li>`).join('')}</ul>
  </div>
</section>`;
};

// Сторінки, для яких у макеті немає детального контенту: цільові сторінки з формою заявки.
// Блок <!-- CONTENT --> — місце для перенесення тексту з чинного сайту.
const GENERIC = [
  ['poland.html', 'У Польщі', 'Корпоративна англійська', 'Корпоративна англійська у Польщі', 'Навчання англійської для команд вашої компанії у Польщі. Програму, формат і викладача підберемо під цілі бізнесу.', true],
  ['europe.html', 'В Європі', 'Корпоративна англійська', 'Корпоративна англійська в Європі', 'Навчання англійської для команд вашої компанії в Європі. Програму, формат і викладача підберемо під цілі бізнесу.', true],
  ['trainings.html', 'Корпоративні тренінги', 'Для компаній', 'Корпоративні тренінги', 'Тренінги англійською для команд — під задачі бізнесу та галузь вашої компанії.', true],
  ['speaking.html', 'Speaking-курс', 'Інтенсив', 'Інтенсивний speaking-курс', 'Розмовна англійська з акцентом на практичне спілкування — з локальним викладачем чи носієм мови.', true],
  ['exams.html', 'Іспити', 'Cambridge English Exam Preparation Centre', 'Підготовка до іспитів', 'English Office — сертифікований центр Cambridge Assessment English з 2016 року. Допоможемо підготуватися до іспиту з англійської.', false],
  ['business.html', 'Бізнес курс', 'Курси', 'Бізнес курс англійської', 'Бізнес-англійська: ділове листування, переговори, офіційне спілкування.', false],
  ['general.html', 'Загальний курс', 'Курси', 'Загальний курс англійської', 'Загальна англійська: граматика та розвиток розмовних навичок.', false],
  ['kids.html', 'Для школярів', 'Курси', 'Англійська для школярів', 'Курси англійської для школярів у центрі, сертифікованому Cambridge Assessment English.', false],
  ['platform.html', 'Online платформа', 'Студентам', 'Online платформа', 'Онлайн-платформа English Office: робота з лексикою та граматикою в межах навчання.', false],
  ['english-test.html', 'Тест з англійської', 'Студентам', 'Тест з англійської', 'Дізнайтеся свій рівень англійської за шкалою від A1 до C2.', false],
  ['payment.html', 'Оплатити online', 'Студентам', 'Оплатити навчання online', 'Оплата навчання карткою Visa або Mastercard.', false],
  ['terms.html', 'Умови надання послуг', 'Студентам', 'Умови надання послуг', 'Умови надання освітніх послуг English Office.', false],
  ['gift.html', 'Подаруй англійську', 'English Office', 'Подаруй англійську', 'Подаруйте близьким навчання англійською в English Office.', false],
  ['blog.html', 'Блог', 'English Office', 'Блог English Office', 'Статті та поради про вивчення англійської від команди English Office.', false],
];

function genericPage([path, crumb, eyebrow, title, lead, corporate]) {
  const body = `
${pageHero({ crumb, eyebrow, title, lead })}
<!-- CONTENT: перенесіть сюди детальний опис сторінки «${title}» з чинного сайту -->
${corporate ? nextSteps() : ''}
${leadSection({ title: 'Залишити заявку', sub: 'Залиште контакти — менеджер зв’яжеться з вами, відповість на питання та підбере формат навчання.', source: `page-${path}` })}
${related(path)}`;
  return layout({ path, title: `${title} — English Office`, description: `${lead} English Office — центр Cambridge English, 20+ років на ринку.`, body });
}

function testingPage() {
  const path = 'testing.html';
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const aside = `
  <div class="levels-card">
    <span class="doodle doodle--testing levels-card__art" aria-hidden="true"></span>
    <p class="levels-card__label">Шкала рівнів</p>
    <ol class="levels">${levels.map((l) => `<li>${l}</li>`).join('')}</ol>
  </div>`;
  const body = `
${pageHero({ crumb: 'Тестування співробітників', eyebrow: 'Безкоштовно', title: 'Тестування співробітників', lead: 'Тестування співробітників та пробне заняття — безкоштовно. Визначаємо рівень англійської кожного учасника, щоб підібрати програму з урахуванням ваших завдань і термінів.', primary: 'Пройти тестування', aside })}
<!-- CONTENT: інструменти тестування (у макеті: «Визначаємо рівень англійської за допомогою таких інструментів, як: …») -->
${nextSteps()}
${leadSection({ title: 'Записати команду на тестування', source: 'page-testing', id: 'lead' })}
${related(path)}`;
  return layout({ path, title: 'Безкоштовне тестування співробітників з англійської — English Office', description: 'Безкоштовне тестування рівня англійської для співробітників і пробне заняття. Підберемо програму корпоративного навчання під цілі компанії.', body });
}

function pricingPage() {
  const body = `
${pageHero({ crumb: 'Вартість', eyebrow: 'Студентам', title: 'Вартість навчання', lead: 'Ціна за урок залежить від формату, викладача та кількості студентів. Для компаній від 10 студентів — знижка.', primary: 'Отримати розрахунок' })}
<section class="section" aria-label="Тарифи"><div class="container">${pricingBlock({ heading: 'h2' })}</div></section>
<section class="section section--tight faq" aria-labelledby="faq-title"><div class="container faq__grid"><div class="faq__side"><h2 class="h2" id="faq-title">Актуальні питання</h2></div><div class="faq__list">${faqBlock()}</div></div></section>
${leadSection({ source: 'page-pricing' })}`;
  return layout({ path: 'pricing.html', title: 'Вартість корпоративної англійської — English Office', description: 'Вартість корпоративного навчання англійської: від 519 грн за урок у пакеті з 8 занять. Безкоштовне тестування та пробне заняття.', body });
}

function contactsPage() {
  const aside = `
  <ul class="contact-cards">
    <li><a class="contact-card" href="${SITE.phoneHref}"><span class="contact-card__ic">${icon('phone')}</span><span><span class="contact-card__k">Телефон</span><span class="contact-card__v">${SITE.phone}</span></span></a></li>
    <li><a class="contact-card" href="mailto:${SITE.email}"><span class="contact-card__ic">${icon('mail')}</span><span><span class="contact-card__k">E-mail</span><span class="contact-card__v">${SITE.email}</span></span></a></li>
    ${SITE.social.telegram ? `<li><a class="contact-card" href="${esc(SITE.social.telegram)}" target="_blank" rel="noopener"><span class="contact-card__ic">${icon('telegram')}</span><span><span class="contact-card__k">Telegram</span><span class="contact-card__v">Написати</span></span></a></li>` : ''}
  </ul>`;
  const body = `
${pageHero({ crumb: 'Контакти', eyebrow: 'English Office', title: 'Наші контакти', lead: 'Зателефонуйте, напишіть або залиште заявку — розповімо про формати, ціни та старт навчання.', primary: 'Залишити заявку', secondary: false, aside })}
${leadSection({ title: 'Залишити заявку', source: 'page-contacts' })}
${related('contacts.html')}`;
  return layout({ path: 'contacts.html', title: 'Контакти — English Office', description: `Контакти English Office: ${SITE.phone}, ${SITE.email}. Корпоративна англійська онлайн, у Польщі та в Європі.`, body });
}

function aboutPage() {
  const body = `
${pageHero({ crumb: 'Про нас', eyebrow: `З ${SITE.founded} року`, title: 'Про English Office', lead: `Сертифікований мовний центр Cambridge Assessment English з ${SITE.cambridgeSince} року. Допомагаємо українським компаніям ефективно спілкуватися англійською у всьому світі.` })}
<section class="section" aria-labelledby="about-facts">
  <div class="container">
    <h2 class="h2" id="about-facts">Коротко про нас</h2>
    <ul class="facts">
      <li class="fact reveal"><span class="fact__v">${SITE.founded}</span><span class="fact__k">рік, з якого ми працюємо</span></li>
      <li class="fact reveal"><span class="fact__v">${SITE.cambridgeSince}</span><span class="fact__k">сертифікація Cambridge Assessment English</span></li>
      <li class="fact reveal"><span class="fact__v">1k</span><span class="fact__k">студентів на місяць</span></li>
      <li class="fact reveal"><span class="fact__v">15</span><span class="fact__k">викладачів — локальні та носії мови</span></li>
    </ul>
    <div class="about-text">${SEO_TEXT.split('<h3>')[0]}</div>
  </div>
</section>
${leadSection({ source: 'page-about' })}`;
  return layout({ path: 'about.html', title: 'Про English Office — мовний центр Cambridge English', description: 'English Office — сертифікований мовний центр Cambridge Assessment English з 2016 року, понад 20 років на ринку. Корпоративна англійська для компаній.', body });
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
  const links = [
    ['index.html', 'Корпоративна англійська', 'building'],
    ['testing.html', 'Тестування співробітників', 'target'],
    ['business.html', 'Бізнес курс', 'coins'],
    ['general.html', 'Загальний курс', 'users'],
    ['exams.html', 'Іспити', 'star'],
    ['kids.html', 'Для школярів', 'sparkle'],
    ['english-test.html', 'Тест з англійської', 'check'],
    ['contacts.html', 'Контакти', 'pin'],
  ];
  const body = `
<style>
.eo404{position:relative;overflow:hidden;padding-block:clamp(28px,5vw,72px) clamp(56px,7vw,104px)}
.eo404__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,5vw,80px);align-items:center}
.eo404 .h1 em{font-style:normal;color:var(--red-strong)}
.eo404 .lead-text{max-width:44ch;margin-top:20px}
.eo404 .hero__actions{margin-top:28px}
.eo404__label{margin:36px 0 12px;font-size:var(--fs-xs);font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.eo404__links{display:flex;flex-wrap:wrap;gap:8px}
.eo404__phone{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:28px;color:var(--muted);font-size:var(--fs-sm)}
.eo404__phone .icon{width:18px;height:18px;color:var(--red-strong)}
.eo404__phone a{color:var(--ink);font-weight:600;font-size:1rem}
.eo404__phone a:hover{color:var(--red-strong)}
.eo404__art{position:relative;width:100%;max-width:580px;justify-self:center;padding-bottom:40px}
.eo404__art svg{width:100%;height:auto;overflow:visible}
.eo404__sheet{transform-origin:240px 220px;transform:rotate(-3deg)}
.eo404__strike,.eo404__ul{stroke-dasharray:120;stroke-dashoffset:120;animation:eo404Draw 7s var(--ease) infinite}
.eo404__ul{stroke-dasharray:170;stroke-dashoffset:170;animation-delay:.9s}
.eo404__fix,.eo404__answer{opacity:0;animation:eo404Show 7s var(--ease) infinite}
.eo404__fix{animation-delay:.5s}
.eo404__answer{animation-delay:1.4s}
.eo404__mark{transform-origin:392px 82px;animation:eo404Stamp 7s var(--ease-out) infinite;animation-delay:2s}
.eo404__pen{transform-origin:470px 330px;animation:eo404Pen 3.2s ease-in-out infinite}
.eo404__card{position:absolute;right:0;bottom:0;width:min(290px,64%);background:var(--ink);color:#fff;border-radius:var(--r-md);padding:18px 20px;box-shadow:var(--shadow-lg);font-size:.86rem;line-height:1.5;animation:eo404Float 6s ease-in-out infinite}
.eo404__card b{font-size:1.25rem;font-weight:700;letter-spacing:-.02em}
.eo404__card i{color:var(--muted-dark);font-style:normal;margin-left:6px}
.eo404__card ol{margin:8px 0 0;padding-left:18px;color:#dfe1e8;list-style:decimal}
.eo404__card li::marker{color:var(--red)}
.eo404__card p{margin:8px 0 0;color:var(--muted-dark)}
.eo404__card p em{color:#fff}
.eo404__card .tag{float:right;height:24px;background:var(--red);border:0;color:var(--ink)}
.eo404__doodle{position:absolute;left:-6px;top:-24px;width:64px;color:var(--line-strong);transform:rotate(-12deg)}
@keyframes eo404Draw{0%,6%{stroke-dashoffset:var(--len,120)}18%,90%{stroke-dashoffset:0}100%{stroke-dashoffset:0}}
@keyframes eo404Show{0%,8%{opacity:0}16%,92%{opacity:1}100%{opacity:0}}
@keyframes eo404Stamp{0%,4%{transform:scale(1.25);opacity:0}10%,92%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:0}}
@keyframes eo404Pen{0%,100%{transform:rotate(0)}50%{transform:rotate(-6deg) translate(-6px,4px)}}
@keyframes eo404Float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@media (max-width:900px){
  .eo404__grid{grid-template-columns:1fr}
  .eo404__art{order:-1;max-width:460px}
}
@media (max-width:520px){
  .eo404__card{position:relative;width:auto;margin:-28px 12px 0;animation:none}
  .eo404__art{padding-bottom:0}
  .eo404__doodle{display:none}
}
@media (prefers-reduced-motion:reduce){
  .eo404 *{animation:none!important}
  .eo404__strike,.eo404__ul{stroke-dashoffset:0}
  .eo404__fix,.eo404__answer{opacity:1}
}
</style>
<section class="eo404" aria-labelledby="page-title">
  <div class="container eo404__grid">
    <div class="eo404__text">
      <p class="eyebrow">Помилка 404</p>
      <h1 class="h1" id="page-title">Сторінку не знайдено. <em>Lost in translation?</em></h1>
      <p class="lead-text">Схоже, посилання застаріло або в адресі закралася помилка — таке трапляється навіть із носіями мови. Поверніться на головну або оберіть потрібний курс.</p>
      <div class="hero__actions">
        <a class="btn btn--primary btn--lg" href="index.html"><span>На головну</span><span class="btn__icon">${icon('arrow-right')}</span></a>
        ${cta('Залишити заявку', { source: '404', cls: 'btn--ghost btn--lg', arrow: false })}
      </div>
      <p class="eo404__label">Популярні розділи</p>
      <nav class="eo404__links" aria-label="Популярні розділи">
        ${links.map(([href, label, ic]) => `<a class="chip" href="${href}">${icon(ic)}${label}</a>`).join('\n        ')}
      </nav>
      <p class="eo404__phone">${icon('phone')}<span>Підкажемо телефоном:</span><a href="${SITE.phoneHref}">${SITE.phone}</a></p>
    </div>
    <div class="eo404__art" aria-hidden="true">
      <span class="doodle doodle--arrow-loop eo404__doodle"></span>
      <svg viewBox="0 0 520 420" focusable="false">
        <g class="eo404__sheet">
          <rect x="46" y="38" width="400" height="350" rx="20" fill="#eceeef"/>
          <rect x="36" y="26" width="400" height="350" rx="20" fill="#fff" stroke="#e1e3e6" stroke-width="1.5"/>
          <g fill="#f4f5f5" stroke="#cfd2d7"><circle cx="96" cy="26" r="7"/><circle cx="156" cy="26" r="7"/><circle cx="216" cy="26" r="7"/><circle cx="276" cy="26" r="7"/><circle cx="336" cy="26" r="7"/></g>
          <path d="M36 120H436M36 160H436M36 200H436M36 240H436M36 280H436M36 320H436" stroke="#e1e3e6" stroke-width="1.2"/>
          <path d="M86 26V376" stroke="#ff5151" stroke-opacity=".45" stroke-width="1.5"/>
          <text x="104" y="78" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="22" fill="#030716" letter-spacing="-.5">Exercise 404</text>
          <text x="104" y="102" font-family="Montserrat, Arial, sans-serif" font-weight="500" font-size="12.5" fill="#5b6070" letter-spacing=".6">FILL IN THE GAP</text>
          <text x="104" y="153" font-family="Montserrat, Arial, sans-serif" font-weight="500" font-size="16" fill="#030716">1. The page you’re looking for</text>
          <path d="M104 196H244" stroke="#a9adbc" stroke-width="1.5" stroke-dasharray="4 4"/>
          <text x="252" y="193" font-family="Montserrat, Arial, sans-serif" font-weight="500" font-size="16" fill="#030716">(not / exist).</text>
          <text class="eo404__answer" x="108" y="188" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-style="italic" font-size="17" fill="#c92a2a">doesn’t exist</text>
          <text x="104" y="273" font-family="Montserrat, Arial, sans-serif" font-weight="500" font-size="16" fill="#030716">2. The page <tspan dx="2">are</tspan> not found.</text>
          <path class="eo404__strike" d="M196 268H228" stroke="#c92a2a" stroke-width="2.6" stroke-linecap="round" style="--len:120"/>
          <text class="eo404__fix" x="203" y="246" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-style="italic" font-size="17" fill="#c92a2a">is</text>
          <path class="eo404__ul" d="M104 334c40-6 90-6 150-2s80 2 110-3" fill="none" stroke="#ff5151" stroke-width="2.4" stroke-linecap="round" style="--len:170"/>
          <text x="104" y="313" font-family="Montserrat, Arial, sans-serif" font-weight="600" font-size="13" fill="#5b6070">Teacher’s note: <tspan fill="#c92a2a">go back to the homepage</tspan></text>
          <g class="eo404__mark">
            <path d="M392 46c22 0 38 15 37 36-1 22-19 36-40 35-21-1-35-16-34-36 1-19 16-33 38-33 9 0 16 3 21 7" fill="none" stroke="#ff5151" stroke-width="3" stroke-linecap="round"/>
            <text x="392" y="90" text-anchor="middle" transform="rotate(-10 392 82)" font-family="Montserrat, Arial, sans-serif" font-weight="800" font-size="24" fill="#ff5151" letter-spacing="-1">404</text>
          </g>
        </g>
        <g class="eo404__pen">
          <g transform="rotate(38 470 330)">
            <rect x="458" y="178" width="24" height="150" rx="11" fill="#030716"/>
            <rect x="458" y="178" width="24" height="44" rx="11" fill="#ff5151"/>
            <rect x="480" y="196" width="5" height="54" rx="2.5" fill="#1b1f2d"/>
            <path d="M460 326h20l-10 26Z" fill="#cfd2d7"/>
            <path d="M467 344h6l-3 9Z" fill="#c92a2a"/>
            <path d="M464 190v120" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>
          </g>
        </g>
      </svg>
      <div class="eo404__card">
        <span class="tag">adj.</span>
        <b>lost</b><i>/lɒst/</i>
        <ol>
          <li>unable to find the way</li>
          <li>(of a web page) not found — <strong>404</strong></li>
        </ol>
        <p>e.g. <em>“Don’t worry, the link got lost.”</em></p>
      </div>
    </div>
  </div>
</section>`;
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
  'testing.html': testingPage(),
  'pricing.html': pricingPage(),
  'contacts.html': contactsPage(),
  'about.html': aboutPage(),
  'thanks.html': thanksPage(),
  '404.html': notFoundPage(),
};
for (const g of GENERIC) pages[g[0]] = genericPage(g);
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
