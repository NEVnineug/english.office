// Каркас сторінок: шапка, підвал, форми, модалка, hero внутрішніх сторінок
import { sprite, icon } from './icons.mjs';
import { SITE, STATS, CLIENTS, NAV, FOOTER, FOOTER_GOALS } from './content.mjs';
import { GOAL_GROUPS } from './goals.mjs';
import { esc, img, cta, socialLinks } from './lib.mjs';

export const BUILD = Date.now().toString(36);

/* ------------------------------------------------------------------ header */
export function header(current) {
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
      </ul>
    <p class="mobile-menu__label">Студентам</p>
    <ul class="mobile-menu__list">${[['pricing.html', 'Вартість'], ['english-test.html', 'Тест з англійської'], ['contacts.html', 'Контакти']]
      .map(([href, label]) => `<li><a class="mobile-menu__link" href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul>
    <div class="mobile-menu__foot">
      ${cta('Запис на демо-урок', { source: 'mobile-menu', cls: 'btn--accent btn--block' })}
      <a class="mobile-menu__contact" href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')} ${SITE.phone}</a>
      <a class="mobile-menu__contact" href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')} ${SITE.email}</a>
    </div>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ footer */
export function footer() {
  return `
<footer class="site-footer">
  <div class="sheet sheet--surface site-footer__sheet">
    <div class="container">
      <div class="site-footer__grid">
        <div class="site-footer__brand">
          <a href="index.html" class="brand" aria-label="English Office — на головну"><img src="assets/img/logo-english-office.png" alt="English Office" width="104" height="41" loading="lazy"></a>
          <div class="site-footer__contacts">
            <p class="site-footer__title">Контакти</p>
            <ul class="contact-list">
              <li><a href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')}<span><small>Україна</small>${SITE.phone}</span></a></li>
              <li><a href="${SITE.phonePlHref}">${icon('phone', 'icon icon--sm')}<span><small>Польща</small>${SITE.phonePl}</span></a></li>
              <li><a href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')}${SITE.email}</a></li>
              ${SITE.social.telegram ? `<li><a href="${esc(SITE.social.telegram)}" target="_blank" rel="noopener">${icon('telegram', 'icon icon--sm')}Telegram</a></li>` : ''}
            </ul>
          </div>
          <div class="site-footer__meta">
            <p class="site-footer__hours">${icon('clock', 'icon icon--sm')}${esc(SITE.hours)}</p>
            <img class="site-footer__cambridge" src="assets/img/cambridge-english.png" alt="Cambridge English Exam Preparation Centre" width="190" height="34" loading="lazy">
          </div>
        </div>
        ${FOOTER.map((col) => `
        <nav class="site-footer__col" aria-label="${esc(col.title)}">
          <p class="site-footer__title">${col.title}</p>
          <ul>${col.links.map(([href, label]) => `<li><a href="${href}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${label}</a></li>`).join('')}</ul>
        </nav>`).join('')}
      </div>
      <nav class="site-footer__goals" aria-label="Напрями навчання">
        ${FOOTER_GOALS.map(([key, title]) => {
          const g = GOAL_GROUPS[key];
          return `
        <div class="site-footer__goal">
          <p class="site-footer__title"><a href="${g.parent}">${title}</a></p>
          <ul>${g.items.map((i) => `<li><a href="${i.slug}.html">${esc(i.label)}</a></li>`).join('')}</ul>
        </div>`;
        }).join('')}
      </nav>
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
export const field = (name, label, { type = 'text', required = false, auto = '', placeholder = '', mode = '' } = {}) => `
  <div class="field">
    <input class="field__input" id="${name}" name="${name.replace(/^[a-z]+-/, '')}" type="${type}" placeholder=" "${required ? ' required aria-required="true"' : ''}${auto ? ` autocomplete="${auto}"` : ''}${mode ? ` inputmode="${mode}"` : ''}${placeholder ? ` data-placeholder="${placeholder}"` : ''}>
    <label class="field__label" for="${name}">${label}${required ? ' <span aria-hidden="true">*</span>' : ''}</label>
    <p class="field__error" id="${name}-error" aria-live="polite"></p>
  </div>`;

export function leadForm(prefix, { submit = 'Записатися', source = '', title = 'Запис на демо-урок', fields = 'full', dark = false } = {}) {
  return `
<form class="lead-form${dark ? ' lead-form--dark' : ''}" data-lead-form novalidate>
  <input type="hidden" name="request" value="${esc(title)}">
  <input type="hidden" name="source" value="${esc(source)}">
  <input type="hidden" name="note" value="">
  <div class="hp" aria-hidden="true"><label>Не заповнюйте <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="lead-form__grid">
    ${field(`${prefix}-name`, 'Ім’я', { required: true, auto: 'name' })}
    ${field(`${prefix}-phone`, 'Телефон', { type: 'tel', required: true, auto: 'tel', mode: 'tel', placeholder: '+38 (0__) ___ __ __' })}
    ${fields !== 'short' ? field(`${prefix}-email`, 'E-mail', { type: 'email', auto: 'email', mode: 'email' }) : ''}
    ${fields === 'full' ? field(`${prefix}-city`, 'Місто', { auto: 'address-level2' }) : fields === 'short' ? field(`${prefix}-company`, 'Компанія', { auto: 'organization' }) : ''}
  </div>
  <div class="lead-form__foot">
    <button type="submit" class="btn ${dark ? 'btn--accent' : 'btn--primary'} btn--lg"><span>${submit}</span><span class="btn__icon">${icon('arrow-right')}</span></button>
    <p class="lead-form__legal"><span aria-hidden="true">*</span> — обов’язкові поля. Надсилаючи форму, ви погоджуєтеся на обробку персональних даних для зв’язку з вами.</p>
  </div>
  <p class="lead-form__status" role="status" aria-live="polite"></p>
</form>`;
}

export function modal(audience = 'b2b') {
  const b2b = audience === 'b2b';
  return `
<dialog class="modal" id="lead-modal" aria-labelledby="modal-title" data-modal>
  <div class="modal__panel">
    <button type="button" class="modal__close" data-modal-close aria-label="Закрити">${icon('close')}</button>
    <p class="eyebrow">${b2b ? 'English Office · корпоративна англійська' : 'English Office · онлайн-школа англійської'}</p>
    <h2 class="modal__title" id="modal-title">Запис на демо-урок</h2>
    <p class="modal__sub" data-modal-sub>Залиште контакти — менеджер зв’яжеться з вами, щоб узгодити деталі.</p>
    <ul class="modal__perks">
      ${b2b
        ? `<li>${icon('check', 'icon icon--sm')} Тестування співробітників — безкоштовно</li>
      <li>${icon('check', 'icon icon--sm')} Пробне заняття — безкоштовно</li>`
        : `<li>${icon('check', 'icon icon--sm')} Демо-урок — безкоштовно</li>
      <li>${icon('check', 'icon icon--sm')} Визначимо рівень і підберемо програму</li>`}
    </ul>
    ${leadForm('m', { submit: 'Надіслати заявку', source: 'modal', fields: b2b ? 'short' : 'b2c' })}
    <p class="modal__alt">Або зателефонуйте: <a href="${SITE.phoneHref}">${SITE.phone}</a></p>
  </div>
</dialog>`;
}

/* ------------------------------------------------------------------ shared blocks */
export function stats({ dark = false } = {}) {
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

export function clientsMarquee() {
  const list = (hidden) => `<ul class="marquee__list"${hidden ? ' aria-hidden="true"' : ''}>${CLIENTS.map(([f, name, w, h]) =>
    `<li><img src="assets/img/clients/${f}.png" alt="${hidden ? '' : esc(name)}" width="${w}" height="${h}" style="width:${Math.round(w / 1.15)}px" loading="lazy" decoding="async"></li>`).join('')}</ul>`;
  return `
<section class="clients" aria-label="Клієнти English Office">
  <div class="container clients__head">
    <p class="clients__label">Нам довіряють</p>
    <p class="clients__meta">${STATS[1].value} компаній на місяць навчаються з English Office</p>
  </div>
  <div class="marquee" data-marquee>
    <div class="marquee__track">${list(false)}${list(true)}</div>
  </div>
</section>`;
}

export const testingBand = (source = 'testing-band') => `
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

export const leadSection = ({ title = 'Замовити демо-урок', sub = 'Тестування співробітників та пробне заняття — безкоштовно. Залиште контакти, і ми узгодимо зручний час.', source = 'lead-section', id = 'lead' } = {}) => `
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
export function layout({ path, title, description, body, bodyClass = '', jsonld = [], audience = 'b2b', noindex = false }) {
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
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#030716">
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
${modal(audience)}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ inner pages */
export const pageHero = ({ crumb, eyebrow, title, lead, primary = 'Замовити консультацію', secondary = true, aside = '' }) => `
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
