// Внутрішні сторінки. Тексти, ціни, FAQ, кейси — з чинного сайту englishoffice.ua (src/data/pages/*.json).
import { icon } from './icons.mjs';
import { SITE, NAV } from './content.mjs';
import { esc, img, cta, clean, stripTags, socialLinks } from './lib.mjs';
import { clientsMarquee, leadSection, layout, related } from './layout.mjs';
import {
  loadPage, findBlock, TEACHERS, TEACHER_ADV, rich, nextId,
  priceMatrix, minPrice, groupsSection, groupPrice, whyBand, goalsSection, featureTabs, stepsSection, checksSection, featuresSection,
  numbersSection, teachersSection, teacherProfile, casesSection, videosSection, examTypesSection,
  faqSection, faqLd, longText, tabsUi, programSection, teacherFilters, teacherEmpty, teacherCard, teacherDialog,
} from './sections.mjs';
import { doodle } from './doodles.mjs';
import { GOAL_GROUPS, GOAL_PAGES } from './goals.mjs';

/* ------------------------------------------------------------------ helpers */
const firstSentence = (html) => {
  const t = stripTags(html);
  const m = t.match(/^(.{40,260}?[.!?])(\s|$)/);
  return m ? m[1] : t.slice(0, 220);
};

// SEO-опис зі сторінки-джерела: без емодзі, не довше 200 символів.
export const seoDescription = (d) => {
  let t = clean(String(d || '').replace(/[⭐⚡❗✅☑⏩➤?]/g, ' · ')).replace(/(\s·\s*)+/g, ' · ').replace(/^ · | · $/g, '');
  if (t.length <= 200) return t;
  const cut = t.slice(0, 200);
  return cut.slice(0, Math.max(cut.lastIndexOf(' · '), cut.lastIndexOf('. '), 120)).replace(/[ ·.,]+$/, '') + '.';
};
export const seoTitle = (t) => {
  const full = clean(t).replace(/\s*\|\s*/g, ' — ').replace(/Школа англійської мови EnglishOffice|EnglishOffice$/i, 'English Office');
  if (full.length <= 70) return full;
  // Довгі SEO-заголовки з CMS (дубльовані ключі через « - », «, ») скорочуємо до першої фрази.
  let head = full.replace(/\s+—\s+(школа\s+|онлайн\s+)?English Office$/i, '').split(/\s+-\s+|,\s+|\s+—\s+/)[0].trim();
  head = head.replace(/ для дорослих та дітей у Дніпрі та онлайн$/, '');
  const out = `${head} — English Office`;
  return out.length <= 70 ? out : head.slice(0, 70);
};

// Розбиваємо блоки сторінки на секції: заголовок h2 + наступний блок.
function sectionsOf(page) {
  const out = [];
  let h = null;
  let sub = null;
  for (const b of page.blocks) {
    if (b.type === 'h') { h = b; sub = null; continue; }
    if (b.type === 'sub') { sub = b.text; continue; }
    out.push({ ...b, title: h ? h.text : null, level: h ? h.level : null, sub });
    h = null; sub = null;
  }
  return out;
}

export const crumbsLd = (path, name, parent = null) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'English Office', item: `${SITE.url}/` },
    ...(parent ? [{ '@type': 'ListItem', position: 2, name: parent.label, item: `${SITE.url}/${parent.href}` }] : []),
    { '@type': 'ListItem', position: parent ? 3 : 2, name, item: `${SITE.url}/${path}` },
  ],
});

/* ------------------------------------------------------------------ hero */
export function heroInner({ crumb, eyebrow = '', title, lead = '', chips = [], chipsLabel = '', promo = null, price = null, priceHref = '', primary = 'Запис на демо-урок', primaryTitle = 'Запис на демо-урок', source, aside = '', secondary = 'phone', art = '', parent = null }) {
  const long = stripTags(title).length > 46;
  const promoBtn = promo && promo.desc ? `
      <button type="button" class="promo" data-lead="${esc(primaryTitle)}" data-source="${esc(source)}-promo" data-note="Акція: ${esc(clean(promo.title))} — ${esc(clean(promo.desc))}">
        <span class="promo__icon">${icon('gift')}</span>
        <span class="promo__text">
          <span class="promo__title">${esc(clean(promo.desc))}</span>
          <span class="promo__meta">${esc(clean(promo.title))} · ${esc(clean(promo.until || ''))}<span data-promo-days></span></span>
        </span>
        <span class="promo__arrow">${icon('arrow-right', 'icon icon--sm')}</span>
      </button>` : '';
  const priceCard = price ? `
      <a class="hero-price" href="${priceHref}">
        ${art ? doodle(art, { cls: 'hero-price__art', delay: 350 }) : ''}
        <span class="hero-price__k">Вартість навчання</span>
        <span class="hero-price__v">від <strong>${price.v}</strong> ${esc(price.cur)} / урок</span>
        <span class="hero-price__link">Переглянути тарифи ${icon('arrow-right', 'icon icon--sm')}</span>
      </a>` : '';
  return `
<div class="frame frame--inner">
  <section class="sheet sheet--light page-hero" aria-labelledby="page-title">
    <div class="container page-hero__grid">
      <div class="page-hero__main">
        <nav class="crumbs" aria-label="Хлібні крихти"><a href="index.html">English Office</a><span aria-hidden="true">/</span>${parent ? `<a href="${esc(parent.href)}">${esc(parent.label)}</a><span aria-hidden="true">/</span>` : ''}<span aria-current="page">${esc(crumb)}</span></nav>
        ${eyebrow ? `<p class="eyebrow">${esc(clean(eyebrow))}</p>` : ''}
        <h1 class="h1${long ? ' h1--long' : ''}" id="page-title">${esc(clean(title))}</h1>
        ${lead ? `<p class="lead-text">${lead}</p>` : ''}
        <div class="hero__actions">
          ${cta(primary, { title: primaryTitle, source: `${source}-hero`, cls: 'btn--primary btn--lg' })}
          ${secondary === 'phone' ? `<a class="btn btn--ghost btn--lg" href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')}<span>${SITE.phone}</span></a>` : secondary}
        </div>
        ${chips.length ? `
        <div class="hero-chips">
          ${chipsLabel ? `<p class="hero-chips__label">${chipsLabel}</p>` : ''}
          <ul class="hero-chips__list">${chips.map((c) => `<li><a class="chip chip--link" href="${esc(c.href)}"${/^https?:/.test(c.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(clean(c.text))}${/^https?:/.test(c.href) ? icon('arrow-up-right', 'icon icon--xs') : ''}</a></li>`).join('')}</ul>
        </div>` : ''}
      </div>
      <div class="page-hero__aside">
        ${aside || `
        <div class="hero-stack">
          ${priceCard}
          ${promoBtn}
          <div class="hero-badge">
            <img src="assets/img/cambridge-english.png" alt="Cambridge English Exam Preparation Centre" width="200" height="36">
            <p>Сертифікований центр Cambridge Assessment English з ${SITE.cambridgeSince} року</p>
          </div>
        </div>`}
      </div>
    </div>
  </section>
  ${clientsMarquee()}
</div>`;
}

/* ------------------------------------------------------------------ «Про курс»: унікальний вступ сторінки напряму */
function introSection(html, { art, title = 'Про курс', source }) {
  const h = rich(html);
  const parts = h.split(/(?=<p>|<ul>|<ol>|<h3>)/).map((x) => x.trim()).filter((x) => stripTags(x).trim());
  if (!parts.length) return '';
  const [first, ...rest] = parts;
  const restHtml = rest.join('');
  const long = stripTags(restHtml).length > 700;
  const id = nextId('intro');
  return `
<section class="section intro-sec" aria-labelledby="${id}">
  <div class="container intro">
    <div class="intro__side">
      <p class="eyebrow">${esc(title)}</p>
      <h2 class="h2 intro__title" id="${id}">Що ви отримаєте</h2>
      ${art ? doodle(art, { cls: 'intro__art', delay: 150 }) : ''}
      ${cta('Запис на демо-урок', { source: `${source}-intro`, cls: 'btn--primary' })}
    </div>
    <div class="intro__main">
      <div class="intro__lead">${first.replace(/^<p>|<\/p>$/g, '')}</div>
      ${restHtml ? `<div class="intro__more prose"${long ? ` id="${id}-more" data-collapsible` : ''}>${restHtml}</div>
      ${long ? `<button type="button" class="seo__toggle intro__toggle" aria-expanded="false" aria-controls="${id}-more" data-collapse-toggle><span>Читати ще</span>${icon('chevron-down', 'icon icon--sm')}</button>` : ''}` : ''}
    </div>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ generic course / corporate page */
const STEP_RE = /почати|старту|записатися|купити|розпочати|записатись/i;

function composePage(name, cfg) {
  const page = loadPage(name);
  const all = sectionsOf(page);
  const h1 = page.blocks.find((b) => b.type === 'h' && b.level === 1) || page.blocks.find((b) => b.type === 'h');
  const subIdx = page.blocks.indexOf(h1) + 1;
  const eyebrow = page.blocks[subIdx]?.type === 'sub' ? page.blocks[subIdx].text : (cfg.eyebrow || '');
  const ads = findBlock(page, 'ads');
  const priceB = findBlock(page, 'price');
  const linkTabs = all.find((s) => s.type === 'tabs' && s.links.length && !s.panes.length);
  const texts = [];
  const firstText = all.find((s) => s.type === 'text');
  const priceId = `${cfg.source}-pricing`;
  const lead = cfg.lead || (cfg.leadFrom === 'intro' && firstText ? esc(firstSentence(firstText.html)) : esc(clean(ads?.title || '')));
  const isB2B = cfg.audience === 'b2b';
  const groupRows = cfg.rows === 'groups' ? all.filter((s) => s.type === 'row' && groupPrice(s.html)) : [];
  const gMin = groupRows.map((r) => groupPrice(r.html)).sort((a, b) => a.n - b.n)[0];
  const heroPrice = priceB ? minPrice(priceB.data) : gMin ? { v: gMin.v, cur: gMin.cur } : null;
  const heroPriceHref = priceB ? `#${priceId}` : `#${cfg.source}-groups`;

  const body = [];
  body.push(heroInner({
    crumb: cfg.crumb, eyebrow, title: h1.text, lead,
    chips: linkTabs && !cfg.noChips ? linkTabs.links : [], chipsLabel: cfg.chipsLabel || '', parent: cfg.parent || null,
    promo: ads, price: heroPrice, priceHref: heroPriceHref, art: cfg.art,
    primary: cfg.primary || 'Запис на демо-урок', primaryTitle: cfg.primaryTitle || 'Запис на демо-урок', source: cfg.source,
  }));
  if (cfg.switcher) body.push(cfg.switcher);
  const introText = cfg.intro ? all.find((x) => x.type === 'text' && !x.title && stripTags(x.html).length > 300) : null;
  if (introText) body.push(introSection(introText.html, { art: cfg.art, source: cfg.source }));

  let faqItems = null;
  for (const s of all) {
    if (s === linkTabs || s.type === 'ads') continue;
    const title = s.title ? esc(clean(s.title + (s.sub && s.title.endsWith(',') ? ' ' + s.sub : ''))) : '';
    switch (s.type) {
      case 'text':
        if (s === introText) break;
        texts.push({ title: s.title, html: s.html });
        break;
      case 'row':
        if (cfg.rows === 'program') body.push({ program: s });
        else if (cfg.rows === 'groups' && groupPrice(s.html)) body.push({ grp: s });
        else texts.push({ title: s.title, html: s.html });
        break;
      case 'why':
        body.push(whyBand(s.items, { title: title || 'Чому English Office' }));
        break;
      case 'aim':
        body.push(goalsSection(s, { source: cfg.source }));
        break;
      case 'tabs':
        if (s.panes.length) body.push(featureTabs(s, { title: esc(clean(s.heading || s.title || '')) }));
        else if (s.links.length) body.push(linksSection(s, title));
        break;
      case 'list': {
        const titled = s.items.some((i) => i.title);
        const withText = s.items.some((i) => stripTags(i.html));
        if (!titled && STEP_RE.test(s.title || '')) body.push(stepsSection(s.items, { title, source: `${cfg.source}-steps`, button: isB2B ? 'Залишити заявку' : 'Записатися на демо-урок' }));
        else if (titled && withText) body.push(featuresSection(s.items, { title }));
        else body.push(checksSection(s.items, { title }));
        break;
      }
      case 'price':
        body.push(`
<section class="section pricing-sec" id="${priceId}" aria-labelledby="${priceId}-title">
  <div class="container">${priceMatrix(s.data, { id: `${priceId}-title`, title: esc(clean(s.data.title || 'Вартість навчання')), lead: cfg.priceLead || 'Оберіть викладача, програму та формат занять — ціни оновлюються миттєво. Більший пакет — нижча ціна за урок.', source: `${cfg.source}-pricing`, context: cfg.crumb })}</div>
</section>`);
        break;
      case 'stats':
        body.push(numbersSection(s.items, { title: title || 'Нам довіряють' }));
        break;
      case 'videos':
        body.push(videosSection(s));
        break;
      case 'cases':
        body.push(casesSection(s, { title: title || 'Компанії, які вчать англійську з нами', source: `${cfg.source}-case` }));
        break;
      case 'teachers':
        body.push(teachersSection(s.slugs, { source: `${cfg.source}-teachers` }));
        break;
      case 'exam_types':
        body.push(examTypesSection(s));
        break;
      case 'faq':
        faqItems = s.items;
        body.push(faqSection(s.items, { title: title || 'Актуальні питання' }));
        break;
      default:
        if (s.html) texts.push({ title: s.title, html: s.html });
    }
  }

  // Програма speaking-курсу (рядки з темами та лексикою) — картки поруч.
  const rendered = [];
  let programRows = [];
  const flushProgram = () => {
    if (!programRows.length) return;
    const t = programRows[0].title ? esc(clean(programRows[0].title)) : 'Програма курсу';
    rendered.push(programSection(programRows, { title: t.replace(/\s+включає$/, ''), source: `${cfg.source}-program` }));
    programRows = [];
  };
  let grpDone = false;
  for (const part of body) {
    if (part && part.program) { programRows.push(part.program); continue; }
    if (part && part.grp) {
      if (!grpDone) rendered.push(groupsSection(groupRows, { anchor: `${cfg.source}-groups`, source: `${cfg.source}-groups` }));
      grpDone = true;
      continue;
    }
    flushProgram();
    rendered.push(part);
  }
  flushProgram();

  const leadSub = isB2B
    ? 'Тестування співробітників та пробне заняття — безкоштовно. Залиште контакти, і ми узгодимо зручний час.'
    : 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.';
  const html = `
${rendered.join('\n')}
${leadSection({ title: cfg.leadTitle || (isB2B ? 'Замовити демо-урок для команди' : 'Запис на безкоштовний демо-урок'), sub: leadSub, source: `${cfg.source}-lead`, id: 'lead' })}
${longText(texts, { title: esc(clean(cfg.seoTitle || `Докладно: ${h1.text}`)) })}
${related(cfg.path)}`;

  const jsonld = [crumbsLd(cfg.path, cfg.crumb, cfg.parent)];
  if (faqItems) jsonld.push(faqLd(faqItems));
  if (priceB) {
    const mp = minPrice(priceB.data);
    jsonld.push({
      '@context': 'https://schema.org', '@type': 'Course', name: clean(h1.text),
      description: seoDescription(page.description),
      provider: { '@type': 'Organization', name: 'English Office', sameAs: SITE.url },
      offers: { '@type': 'AggregateOffer', lowPrice: mp.v, priceCurrency: { 'грн': 'UAH', 'zł': 'PLN', '€': 'EUR', '$': 'USD' }[mp.cur] || 'UAH', offerCount: 3 },
    });
  }
  return layout({ path: cfg.path, title: seoTitle(page.title), description: seoDescription(page.description), body: html, jsonld, audience: cfg.audience || 'b2c' });
}

function linksSection(s, title) {
  return `
<section class="section section--tight" aria-label="${esc(title || 'Інші напрями')}">
  <div class="container">
    <ul class="related">${s.links.map((l) => `<li><a class="related__link" href="${esc(l.href)}"${/^https?:/.test(l.href) ? ' target="_blank" rel="noopener"' : ''}><span>${esc(clean(l.text))}</span>${icon('arrow-up-right', 'icon icon--sm')}</a></li>`).join('')}</ul>
  </div>
</section>`;
}

const COURSES = {
  'poland.html': { name: 'poland', art: 'briefcase', crumb: 'Корпоративна англійська у Польщі', chipsLabel: 'Також для компаній', source: 'poland', audience: 'b2b', leadFrom: 'intro', primary: 'Замовити консультацію', primaryTitle: 'Замовити консультацію' },
  'europe.html': { name: 'europe', art: 'briefcase', crumb: 'Корпоративна англійська в Європі', chipsLabel: 'Також для компаній', source: 'europe', audience: 'b2b', leadFrom: 'intro', primary: 'Замовити консультацію', primaryTitle: 'Замовити консультацію' },
  'general.html': { name: 'general', art: 'notebook', crumb: 'Загальний курс', chipsLabel: 'Програми за рівнем', source: 'general' },
  'business.html': { name: 'business', art: 'briefcase', crumb: 'Бізнес курс', chipsLabel: 'Програми', source: 'business' },
  'exams.html': { name: 'exams', art: 'cap', crumb: 'Іспити', chipsLabel: 'Підготовка до іспитів', source: 'exams' },
  'kids.html': { name: 'kids', art: 'backpack', crumb: 'Для школярів', chipsLabel: 'Програми', source: 'kids' },
  'speaking.html': { name: 'speaking', art: 'speech', crumb: 'Speaking-курс', source: 'speaking', rows: 'program' },
  'study-poland.html': { name: 'study-poland', art: 'globe', crumb: 'Навчання у Польщі', chipsLabel: 'Програми', source: 'study-poland' },
  'study-europe.html': { name: 'study-europe', art: 'globe', crumb: 'Навчання у Європі', chipsLabel: 'Програми', source: 'study-europe' },
  'gift.html': { name: 'gift', art: 'gift', crumb: 'Подаруй англійську', source: 'gift', primary: 'Замовити сертифікат', primaryTitle: 'Подарунковий сертифікат', leadTitle: 'Замовити подарунковий сертифікат' },
};

/* ------------------------------------------------------------------ packages (testing, trainings) */
const PACKAGE_IMG = {
  'Тестування Basic': 'illustrations/testing-basic.webp',
  'Тестування Basic+': 'illustrations/testing-basic-plus.webp',
  'Тестування Full Package': 'illustrations/testing-full.webp',
  'Business English Writing Workshop': 'illustrations/training-writing.webp',
  'Negotiation Skills Workshop': 'illustrations/training-negotiation.webp',
  'Presentation Skills Workshop': 'illustrations/training-presentation.webp',
};

function packagesSection(rows, { id, title, sub, source, request }) {
  const card = (r, i) => {
    const paras = rich(r.html).split(/(?=<p>)|(?=<ul>)/);
    const priceParts = paras.filter((p) => /Вартість/.test(p));
    const rest = paras.filter((p) => !/Вартість/.test(p)).join('');
    const price = stripTags(priceParts[0] || '').replace(/^Вартість:?\s*/, '');
    const extra = priceParts.slice(1).map(stripTags);
    const src = PACKAGE_IMG[r.title];
    return `
    <article class="pkg reveal${i === 1 ? ' pkg--accent' : ''}" style="--d:${i * 80}ms">
      ${src ? `<div class="pkg__media">${img(src, '', 560, 412)}</div>` : ''}
      <div class="pkg__body">
        <h3 class="pkg__title">${esc(clean(r.title))}</h3>
        <div class="pkg__text prose">${rest}</div>
        <div class="pkg__foot">
          ${price ? `<p class="pkg__price"><span>Вартість</span><strong>${esc(price)}</strong></p>` : ''}
          ${extra.map((e) => `<p class="pkg__note">${esc(e)}</p>`).join('')}
          ${cta('Залишити заявку', { title: request, source, note: `Пакет: ${clean(r.title)}`, cls: i === 1 ? 'btn--accent btn--block' : 'btn--primary btn--block' })}
        </div>
      </div>
    </article>`;
  };
  return `
<section class="section packages" aria-labelledby="${id}">
  <div class="container">
    ${title ? `<div class="section-head section-head--split"><h2 class="h2" id="${id}">${title}</h2>${sub ? `<p class="section-head__aside">${sub}</p>` : ''}</div>` : ''}
    <div class="pkg__grid">${rows.map(card).join('')}</div>
  </div>
</section>`;
}

function packagesPage(name, cfg) {
  const page = loadPage(name);
  const all = sectionsOf(page);
  const h1 = page.blocks[0];
  const sub = page.blocks[1]?.type === 'sub' ? page.blocks[1].text : '';
  const rows = all.filter((s) => s.type === 'row');
  const rest = all.filter((s) => s.type !== 'row');
  const texts = [];
  const parts = [];
  let faqItems = null;
  for (const s of rest) {
    const title = s.title ? esc(clean(s.title)) : '';
    if (s.type === 'tabs' && s.links.length) { if (!cfg.switcher) parts.push(linksSection(s, 'Інші країни')); }
    else if (s.type === 'list') {
      if (!s.items.some((i) => i.title)) parts.push(stepsSection(s.items, { title, source: `${cfg.source}-steps` }));
      else parts.push(featuresSection(s.items, { title }));
    } else if (s.type === 'text') texts.push({ title: s.title, html: s.html });
    else if (s.type === 'stats') parts.push(numbersSection(s.items, { title: title || 'Нам довіряють' }));
    else if (s.type === 'cases') parts.push(casesSection(s, { title: title || 'Компанії, які вчать англійську з нами', source: `${cfg.source}-case` }));
    else if (s.type === 'teachers') parts.push(teachersSection(s.slugs, { source: `${cfg.source}-teachers` }));
    else if (s.type === 'faq') { faqItems = s.items; parts.push(faqSection(s.items, { title: title || 'Актуальні питання' })); }
  }
  const priceM = rows.map((r) => stripTags(r.html).match(/(\d[\d\s]*)\s*(грн|zł|€)/)).filter(Boolean);
  const priceVals = priceM.map((m) => Number(m[1].replace(/\s/g, ''))).filter(Boolean);
  const priceCur = priceM[0] ? priceM[0][2] : 'грн';
  const pkId = `${cfg.source}-packages`;
  const aside = `
  <div class="hero-stack">
    <a class="hero-price" href="#${pkId}">
      ${cfg.art ? doodle(cfg.art, { cls: 'hero-price__art', delay: 350 }) : ''}
      <span class="hero-price__k">${cfg.priceK}</span>
      <span class="hero-price__v">${cfg.priceV(priceVals, priceCur)}</span>
      <span class="hero-price__link">Порівняти формати ${icon('arrow-right', 'icon icon--sm')}</span>
    </a>
    <div class="hero-badge">
      <img src="assets/img/cambridge-english.png" alt="Cambridge English Exam Preparation Centre" width="200" height="36">
      <p>Сертифікований центр Cambridge Assessment English з ${SITE.cambridgeSince} року</p>
    </div>
  </div>`;
  const html = `
${heroInner({ crumb: cfg.crumb, eyebrow: 'Для компаній', title: h1.text, lead: esc(clean(sub)), primary: 'Залишити заявку', primaryTitle: cfg.request, source: cfg.source, aside, parent: cfg.parent || null })}
${cfg.switcher || ''}
${packagesSection(rows, { id: `${pkId}-title`, title: cfg.packagesTitle, sub: cfg.packagesSub, source: `${cfg.source}-package`, request: cfg.request }).replace('<section class="section packages"', `<section class="section packages" id="${pkId}"`)}
${parts.join('\n')}
${leadSection({ title: cfg.leadTitle, sub: cfg.leadSub, source: `${cfg.source}-lead`, id: 'lead' })}
${longText(texts, { title: esc(clean(`Докладно: ${h1.text}`)) })}
${related(cfg.path)}`;
  const jsonld = [crumbsLd(cfg.path, cfg.crumb, cfg.parent)];
  if (faqItems) jsonld.push(faqLd(faqItems));
  return layout({ path: cfg.path, title: seoTitle(page.title), description: seoDescription(page.description), body: html, jsonld, audience: 'b2b' });
}

/* ------------------------------------------------------------------ pricing */
function pricingPage() {
  const page = loadPage('pricing');
  const row = page.blocks.find((b) => b.type === 'row');
  const tabsB = page.blocks.find((b) => b.type === 'tabs');
  const blocks = page.blocks.filter((b) => b.type === 'collapse' && b.price);
  const rowHtml = rich(row.html);
  const lead = stripTags((rowHtml.match(/<h3>.*?<\/h3>|<p>.*?<\/p>|<strong>.*?<\/strong>/) || [''])[0]);
  const benefits = (rowHtml.match(/<li>.*?<\/li>/g) || []).map((li) => li.replace(/<\/?li>/g, ''));
  const tabs = blocks.map((b, i) => ({
    label: esc(tabsB.links[i]?.text || b.price.title),
    html: priceMatrix(b.price, { id: `pr-${i}-title`, title: esc(clean(b.price.title)), heading: 'h3', source: `pricing-${i}`, context: tabsB.links[i]?.text || '' }),
  }));
  const allMin = blocks.map((b) => minPrice(b.price)).sort((a, b) => a.v - b.v)[0];
  const html = `
${heroInner({ crumb: 'Вартість', eyebrow: 'Студентам', title: 'Вартість навчання', lead: esc(lead), price: allMin, priceHref: '#directions', source: 'pricing', art: 'tag' })}
${whyBand(benefits, { title: 'Що входить у навчання' })}
<section class="section" id="directions" aria-labelledby="dir-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="dir-title">Оберіть напрямок навчання</h2><p class="section-head__aside">Ціни за урок у пакетах. Більший пакет — нижча ціна; для компаній — знижка від кількості студентів і груп.</p></div>
    ${tabsUi(tabs, { name: 'dir', labelledby: 'dir-title' })}
  </div>
</section>
${faqSection(loadPage('payment').blocks.find((b) => b.type === 'faq').items, { title: 'Питання про оплату' })}
${leadSection({ title: 'Розрахувати вартість під ваші цілі', sub: 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.', source: 'pricing-lead', id: 'lead' })}
${related('pricing.html')}`;
  return layout({ path: 'pricing.html', title: seoTitle(page.title), description: seoDescription(page.description), body: html, jsonld: [crumbsLd('pricing.html', 'Вартість')], audience: 'b2c' });
}

/* ------------------------------------------------------------------ payment */
function paymentPage() {
  const page = loadPage('payment');
  const texts = page.blocks.filter((b) => b.type === 'text');
  const btn = page.blocks.find((b) => b.type === 'button');
  const faq = page.blocks.find((b) => b.type === 'faq');
  const agree = rich(texts[0].html).replace(/<a [^>]*>(умовами надання послуг)<\/a>/, '$1').replace('умовами надання послуг', '<a href="terms.html">умовами надання послуг</a>');
  const aside = `
  <div class="pay-card">
    <span class="pay-card__ic">${icon('card')}</span>
    <p class="pay-card__title">Оплата карткою онлайн</p>
    <div class="prose">${agree}</div>
    <a class="btn btn--accent btn--lg btn--block" href="${esc(btn.href)}" target="_blank" rel="noopener"><span>${esc(btn.text)}</span><span class="btn__icon">${icon('arrow-up-right')}</span></a>
    <div class="payments payments--card" aria-label="Приймаємо до оплати">
      <img src="assets/img/visa.png" alt="Visa" width="52" height="17" loading="lazy">
      <img src="assets/img/mastercard.png" alt="Mastercard" width="98" height="19" loading="lazy">
    </div>
    <div class="pay-card__note">${rich(texts[1]?.html || '')}</div>
  </div>`;
  const html = `
${heroInner({ crumb: 'Оплатити online', eyebrow: 'Студентам', title: 'Оплатити online', lead: 'Оплата навчання карткою онлайн. Якщо маєте питання щодо суми чи способу оплати — зв’яжіться з менеджером.', aside, source: 'payment', primary: 'Уточнити суму', primaryTitle: 'Уточнити суму до сплати' })}
${faqSection(faq.items, { title: 'Актуальні питання' })}
${related('payment.html')}`;
  return layout({ path: 'payment.html', title: seoTitle(page.title), description: seoDescription(page.description), body: html, jsonld: [crumbsLd('payment.html', 'Оплатити online'), faqLd(faq.items)], audience: 'b2c' });
}

/* ------------------------------------------------------------------ terms */
// Розкладає текст умов на знижки та тематичні групи правил (текст оригіналу, лише перегруповано).
const TERMS_GROUPS = [
  { key: 'pay', title: 'Оплата', ic: 'card', re: /^Оплата/i },
  { key: 'cancel', title: 'Перенесення, пропуски і скасування', ic: 'calendar', re: /скасуван|перенесен|пропуск|заморо|не відбулись|припинення/i },
  { key: 'platform', title: 'Платформа і матеріали', ic: 'laptop', re: /платформ|Матеріали/i },
  { key: 'data', title: 'Контакти, фото і відео', ic: 'mail', re: /Контактні дані/i },
];
function termsPanel(html, label) {
  const paras = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => clean(stripTags(m[1])).replace(/\s+/g, ' ').trim()).filter(Boolean);
  let heading = '';
  let note = '';
  const tiers = [];
  const groups = Object.fromEntries(TERMS_GROUPS.map((g) => [g.key, []]));
  for (const t of paras) {
    const d = t.match(/^-?\s*(.+?)\s*[–-]\s*знижка\s*(\d+%)/i);
    if (d) { tiers.push({ cond: d[1].replace(/;$/, ''), pct: d[2] }); continue; }
    const body = t.replace(/^\d+\.\s*/, '');
    if (/^Діє система знижок/i.test(body)) { note = (body.match(/\((.+)\)/) || [])[1] || ''; continue; }
    if (/^Порядок розрахунків/i.test(body)) continue;
    if (!/^\d+\./.test(t) && /навчання|форма/i.test(t) && t.length < 60) { heading = t; continue; }
    const g = TERMS_GROUPS.find((x) => x.re.test(body)) || TERMS_GROUPS[0];
    groups[g.key].push(body.replace(/;$/, '.'));
  }
  const tierHtml = tiers.length ? `
      <div class="terms__disc">
        <div class="terms__disc-head"><span class="terms__ic">${icon('coins')}</span><h3 class="terms__h">Знижки</h3></div>
        <ul class="terms__tiers">${tiers.map((x) => `<li class="terms__tier"><strong>−${esc(x.pct)}</strong><span>${esc(x.cond.charAt(0).toUpperCase() + x.cond.slice(1))}</span></li>`).join('')}</ul>
        ${note ? `<p class="terms__note">Важливо: ${esc(note.replace(/^важливо\s*-\s*/i, ''))}.</p>` : ''}
      </div>` : '';
  const card = (g) => `
          <div class="terms__group terms__group--${g.key}">
            <div class="terms__disc-head"><span class="terms__ic">${icon(g.ic)}</span><h3 class="terms__h">${g.title}</h3></div>
            <ul class="terms__rules">${groups[g.key].map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          </div>`;
  const has = (k) => groups[k].length;
  const by = (keys) => TERMS_GROUPS.filter((g) => keys.includes(g.key) && has(g.key)).map(card).join('');
  const left = tierHtml + by(['pay', 'data']);
  const right = by(['cancel', 'platform']);
  return `
    <div class="terms">
      <p class="terms__title">${esc(heading || (label === 'Корпоратив' ? 'Корпоративне навчання' : label))}</p>
      <div class="terms__grid">
        <div class="terms__col">${left}</div>
        <div class="terms__col">${right}</div>
      </div>
    </div>`;
}
function termsPage() {
  const page = loadPage('terms');
  const faq = page.blocks.find((b) => b.type === 'faq');
  const btn = page.blocks.find((b) => b.type === 'button');
  const why = page.blocks.find((b) => b.type === 'why');
  const tabs = faq.items.map((f) => ({ label: esc(clean(f.q)), html: termsPanel(f.html, clean(f.q)) }));
  const html = `
${heroInner({ crumb: 'Умови надання послуг', eyebrow: 'Студентам', title: 'Умови надання послуг', lead: 'Умови оплати, перенесення та скасування занять для індивідуального, групового та корпоративного навчання.', source: 'terms', primary: 'Поставити питання', primaryTitle: 'Питання щодо умов навчання',
    aside: `<div class="pay-card"><span class="pay-card__ic">${icon('card')}</span><p class="pay-card__title">Оплатити online</p><p>Оплачуючи навчання, ви погоджуєтесь з умовами надання послуг.</p><a class="btn btn--accent btn--lg btn--block" href="${esc(btn.href)}" target="_blank" rel="noopener"><span>${esc(btn.text)}</span><span class="btn__icon">${icon('arrow-up-right')}</span></a></div>` })}
<section class="section" aria-labelledby="terms-title">
  <div class="container">
    <div class="section-head"><h2 class="h2" id="terms-title">Умови за форматами навчання</h2></div>
    ${tabsUi(tabs, { name: 'terms', labelledby: 'terms-title', cls: 'tabs--card' })}
  </div>
</section>
${whyBand(why.items, { title: 'EnglishOffice — це:' })}
${related('terms.html')}`;
  return layout({ path: 'terms.html', title: seoTitle(page.title), description: seoDescription(page.description), body: html, jsonld: [crumbsLd('terms.html', 'Умови надання послуг')], audience: 'b2c' });
}

/* ------------------------------------------------------------------ contacts (shared) */
const DIRECTIONS = [
  { title: 'Онлайн напрямок', text: 'Навчаємо дітей з 12 років і дорослих', phone: [SITE.phone, SITE.phoneHref], ic: 'laptop' },
  { title: 'Навчання у Польщі', text: 'Навчаємо дітей з 12 років та дорослих в онлайн форматі', phone: [SITE.phonePl, SITE.phonePlHref], ic: 'globe' },
  { title: 'Корпоративне навчання', text: 'Заняття проходять з можливістю виїзду викладача на територію замовника або в онлайн форматі', phone: [SITE.phone, SITE.phoneHref], ic: 'building' },
];

const directionsGrid = () => `
<ul class="dir-cards">
  ${DIRECTIONS.map((d, i) => `
  <li class="dir-card reveal" style="--d:${i * 80}ms">
    <span class="dir-card__ic">${icon(d.ic)}</span>
    <h3 class="dir-card__title">${d.title}</h3>
    <p class="dir-card__text">${d.text}</p>
    <a class="dir-card__link" href="${d.phone[1]}">${icon('phone', 'icon icon--sm')}${d.phone[0]}</a>
    <a class="dir-card__link" href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')}${SITE.email}</a>
  </li>`).join('')}
</ul>`;

function contactsPage() {
  const aside = `
  <ul class="contact-cards">
    <li><a class="contact-card" href="${SITE.phoneHref}"><span class="contact-card__ic">${icon('phone')}</span><span><span class="contact-card__k">Україна</span><span class="contact-card__v">${SITE.phone}</span></span></a></li>
    <li><a class="contact-card" href="${SITE.phonePlHref}"><span class="contact-card__ic">${icon('phone')}</span><span><span class="contact-card__k">Польща</span><span class="contact-card__v">${SITE.phonePl}</span></span></a></li>
    <li><a class="contact-card" href="mailto:${SITE.email}"><span class="contact-card__ic">${icon('mail')}</span><span><span class="contact-card__k">E-mail</span><span class="contact-card__v">${SITE.email}</span></span></a></li>
    <li><a class="contact-card" href="${SITE.social.telegram}" target="_blank" rel="noopener"><span class="contact-card__ic">${icon('telegram')}</span><span><span class="contact-card__k">Telegram</span><span class="contact-card__v">@englishofficeua</span></span></a></li>
  </ul>`;
  const html = `
${heroInner({ crumb: 'Контакти', eyebrow: 'English Office', title: 'Наші контакти', lead: `${esc(SITE.hours)}, заняття проводимо у зручний для клієнта час. Зв’яжіться з нами будь-яким зручним способом через Viber, Telegram або WhatsApp.`, primary: 'Залишити заявку', primaryTitle: 'Залишити заявку', secondary: '', aside, source: 'contacts' })}
<section class="section" aria-labelledby="dir-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="dir-title">Напрями навчання</h2><div class="section-head__aside">${socialLinks('socials socials--dark')}</div></div>
    ${directionsGrid()}
  </div>
</section>
${leadSection({ title: 'Залишити заявку', sub: 'Залиште контакти — менеджер зв’яжеться з вами, відповість на питання та підбере формат навчання.', source: 'contacts-lead', id: 'lead' })}
${related('contacts.html')}`;
  return layout({ path: 'contacts.html', title: 'Контакти — English Office', description: `Контакти English Office: ${SITE.phone}, ${SITE.phonePl} (Польща), ${SITE.email}. ${SITE.hours}.`, body: html, jsonld: [crumbsLd('contacts.html', 'Контакти')], audience: 'b2c' });
}

/* ------------------------------------------------------------------ about */
function aboutPage() {
  const page = loadPage('about');
  const S = sectionsOf(page);
  const motto = stripTags(S.find((s) => s.type === 'text' && stripTags(s.html))?.html || '');
  const why = S.find((s) => s.type === 'why');
  const stats = S.find((s) => s.type === 'stats');
  const values = S.find((s) => s.type === 'list' && /цінност/i.test(s.title || ''));
  const jobs = S.find((s) => s.type === 'list' && /викладач/i.test(s.title || ''));
  const teachers = S.find((s) => s.type === 'teachers');
  const aside = `
  <figure class="about-art">
    ${img('illustrations/about.webp', '', 720, 549)}
    <figcaption>${esc(motto)}</figcaption>
  </figure>`;
  const html = `
${heroInner({ crumb: 'Про школу', eyebrow: `Cambridge English з ${SITE.cambridgeSince} року`, title: 'Про школу', lead: 'EnglishOffice — сертифікований мовний центр Cambridge Assessment English. Навчаємо дорослих і дітей з 12 років онлайн, готуємо до міжнародних іспитів і організовуємо корпоративне навчання для компаній.', aside, source: 'about' })}
${whyBand(why.items, { title: 'EnglishOffice — це:' })}
${numbersSection(stats.items, { title: 'English Office у цифрах' })}
<section class="section values" aria-labelledby="values-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="values-title">${esc(values.title)}</h2><p class="section-head__aside">We make your English perfect for successful business and career!</p></div>
    <ul class="values__grid">${values.items.map((v, i) => `<li class="value reveal" style="--d:${i * 80}ms"><span class="value__num">${String(i + 1).padStart(2, '0')}</span><span class="value__word">${esc(v.title)}</span></li>`).join('')}</ul>
  </div>
</section>
${teachersSection(teachers.slugs, { source: 'about-teachers' })}
<section class="section jobs" aria-labelledby="jobs-title">
  <div class="container jobs__grid">
    <div>
      <h2 class="h2" id="jobs-title">${esc(jobs.title)}</h2>
      <p class="lead-text">${esc(jobs.sub || '')}</p>
    </div>
    <ul class="jobs__links">
      <li><a class="contact-card" href="${SITE.vacancies}" target="_blank" rel="noopener"><span class="contact-card__ic">${icon('users')}</span><span><span class="contact-card__k">Інформація про вакансії</span><span class="contact-card__v">Дізнатися більше</span></span></a></li>
      <li><a class="contact-card" href="mailto:${SITE.hrEmail}"><span class="contact-card__ic">${icon('mail')}</span><span><span class="contact-card__k">Задати питання</span><span class="contact-card__v">${SITE.hrEmail}</span></span></a></li>
      <li><a class="contact-card" href="${SITE.phoneHref}"><span class="contact-card__ic">${icon('phone')}</span><span><span class="contact-card__k">Зателефонувати</span><span class="contact-card__v">${SITE.phone}</span></span></a></li>
    </ul>
  </div>
</section>
<section class="sheet sheet--surface section" id="contacts" aria-labelledby="contacts-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="contacts-title">Контакти</h2><p class="section-head__aside">${esc(SITE.hours)}, заняття проводимо у зручний для клієнта час.</p></div>
    ${directionsGrid()}
  </div>
</section>
${leadSection({ title: 'Запис на безкоштовний демо-урок', sub: 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.', source: 'about-lead', id: 'lead' })}`;
  return layout({ path: 'about.html', title: 'Про школу — English Office, центр Cambridge English', description: 'EnglishOffice — сертифікований центр Cambridge Assessment English: онлайн-курси англійської для дорослих і школярів, підготовка до іспитів, корпоративне навчання.', body: html, jsonld: [crumbsLd('about.html', 'Про школу')], audience: 'b2c' });
}

/* ------------------------------------------------------------------ teachers */
function teachersPage() {
  const byLevel = ['C2', 'C1', 'B2'].map((l) => [l, TEACHERS.filter((t) => t.level === l).length]).filter(([, n]) => n);
  const aside = `
  <div class="team-card">
    <ul class="team-card__faces" aria-hidden="true">${TEACHERS.slice(0, 8).map((t) => `<li>${img(t.img, '', 96, 76)}</li>`).join('')}</ul>
    <p class="team-card__num"><strong>${TEACHERS.length}</strong> викладачів</p>
    <ul class="team-card__levels">${byLevel.map(([l, n]) => `<li><span class="tcard__level">${l}</span> ${n}</li>`).join('')}</ul>
    <ul class="tteam__adv tteam__adv--col">${TEACHER_ADV.map(([ic, t]) => `<li>${icon(ic, 'icon icon--sm')}<span>${t}</span></li>`).join('')}</ul>
  </div>`;
  const html = `
${heroInner({ crumb: 'Наші викладачі', eyebrow: 'English Office', title: 'Наші викладачі', lead: 'Локальні викладачі та носії мови з міжнародними сертифікатами. Підберемо викладача під ваш рівень, цілі та графік.', aside, source: 'teachers', primary: 'Підібрати викладача', primaryTitle: 'Підібрати викладача' })}
<section class="section" aria-label="Профілі викладачів">
  <div class="container">
    ${teacherFilters(TEACHERS)}
    ${teacherEmpty()}
    <ul class="tgrid" data-tgrid>${TEACHERS.map(teacherCard).join('')}</ul>
    <div class="tprofiles" data-tprofiles>${TEACHERS.map(teacherProfile).join('')}</div>
    ${teacherDialog()}
  </div>
</section>
${leadSection({ title: 'Запис на безкоштовний демо-урок', sub: 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.', source: 'teachers-lead', id: 'lead' })}
${related('teachers.html')}`;
  return layout({ path: 'teachers.html', title: 'Викладачі англійської — English Office', description: `${TEACHERS.length} викладачів English Office: освіта, досвід, сертифікати IELTS, FCE, CAE та курси, які вони ведуть. Оберіть викладача й запишіться на демо-урок.`, body: html, jsonld: [crumbsLd('teachers.html', 'Наші викладачі')], audience: 'b2c' });
}

/* ------------------------------------------------------------------ blog */
function blogPage() {
  const page = loadPage('blog');
  const cats = page.blocks.find((b) => b.type === 'cats');
  const news = page.blocks.find((b) => b.type === 'news');
  const html = `
${heroInner({ crumb: 'Блог', eyebrow: 'English Office', title: page.blocks[0].text, lead: 'Статті про рівні англійської, підготовку до іспитів, бізнес-англійську та корпоративне навчання.', source: 'blog',
    chips: cats.items, chipsLabel: 'Рубрики',
    aside: `<a class="post post--hero" href="${esc(news.items[0].href)}" target="_blank" rel="noopener">${img('blog/post-0.webp', '', 480, 382)}<span class="post__meta">${esc(news.items[0].cat)} · <time>${esc(news.items[0].date)}</time></span><span class="post__title">${esc(news.items[0].title)}</span></a>` })}
<section class="section" aria-labelledby="posts-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="posts-title">Нові статті</h2><p class="section-head__aside">Статті відкриваються на сайті englishoffice.ua.</p></div>
    <ul class="posts">
      ${news.items.slice(1).map((p, i) => `
      <li class="reveal" style="--d:${(i % 3) * 70}ms">
        <a class="post" href="${esc(p.href)}" target="_blank" rel="noopener">
          <span class="post__img">${img(`blog/post-${i + 1}.webp`, '', 480, 382)}</span>
          <span class="post__meta">${esc(p.cat)} · <time>${esc(p.date)}</time></span>
          <span class="post__title">${esc(p.title)}</span>
          <span class="post__text">${esc(p.text)}</span>
        </a>
      </li>`).join('')}
    </ul>
  </div>
</section>
${leadSection({ title: 'Запис на безкоштовний демо-урок', sub: 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.', source: 'blog-lead', id: 'lead' })}`;
  return layout({ path: 'blog.html', title: seoTitle(page.title), description: 'Блог English Office про вивчення англійської: рівні, підготовка до IELTS, TOEFL і Cambridge, бізнес-англійська та корпоративне навчання.', body: html, jsonld: [crumbsLd('blog.html', 'Блог')], audience: 'b2c' });
}

/* ------------------------------------------------------------------ level test */
function englishTestPage() {
  const page = loadPage('english-test');
  const list = page.blocks.find((b) => b.type === 'list');
  const ic = ['target', 'check', 'clock', 'star', 'gift'];
  const aside = `
  <div class="levels-card">
    <span class="doodle doodle--testing levels-card__art" aria-hidden="true"></span>
    <p class="levels-card__label">Шкала CEFR</p>
    <ol class="levels">${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => `<li>${l}</li>`).join('')}</ol>
  </div>`;
  const html = `
${heroInner({ crumb: 'Тест з англійської', eyebrow: 'Безкоштовно', title: page.blocks[0].text, lead: 'Онлайн-тест на знання граматики. Точніше визначити рівень, зокрема Speaking, допоможе безкоштовний демо-урок з методистом.', aside, source: 'english-test',
    primary: 'Демо-урок з методистом', primaryTitle: 'Визначити рівень на демо-уроці',
    secondary: `<a class="btn btn--ghost btn--lg" href="${SITE.levelTest}" target="_blank" rel="noopener"><span>Почати тест</span>${icon('arrow-up-right', 'icon icon--sm')}</a>` })}
<section class="section" aria-labelledby="test-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="test-title">Як влаштований тест</h2><p class="section-head__aside">Тест відкриється на сайті englishoffice.ua.</p></div>
    <ul class="test-facts">${list.items.map((it, i) => `<li class="test-fact reveal" style="--d:${i * 60}ms"><span class="why__ic">${icon(ic[i] || 'check')}</span><span>${esc(it.title)}</span></li>`).join('')}</ul>
    <div class="test-cta">
      <a class="btn btn--primary btn--lg" href="${SITE.levelTest}" target="_blank" rel="noopener"><span>Почати тест</span><span class="btn__icon">${icon('arrow-up-right')}</span></a>
      <p>Після тесту запишіться на безкоштовний демо-урок — визначимо рівень Speaking і підберемо програму.</p>
    </div>
  </div>
</section>
${leadSection({ title: 'Визначити рівень з методистом', sub: 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.', source: 'english-test-lead', id: 'lead' })}
${related('english-test.html')}`;
  return layout({ path: 'english-test.html', title: 'Тест на рівень англійської онлайн — English Office', description: 'Безкоштовний тест на рівень англійської: 25 питань, рекомендований час 20 хвилин, миттєвий результат. Рівень Speaking визначимо на демо-уроці.', body: html, jsonld: [crumbsLd('english-test.html', 'Тест з англійської')], audience: 'b2c' });
}

/* ------------------------------------------------------------------ напрями («мета навчання») */
const TESTING_CFG = {
  request: 'Тестування співробітників',
  packagesTitle: 'Формати тестування', packagesSub: 'Від безкоштовного зрізу граматики до повної оцінки всіх навичок зі Speaking.',
  priceK: 'Тестування Basic', priceV: () => '<strong class="is-word">Безкоштовно</strong>',
  leadTitle: 'Записати команду на тестування', leadSub: 'Залиште заявку і ми підберемо оптимальний формат тестування саме для вас!',
};

function goalSwitch(group, currentSlug) {
  const g = GOAL_GROUPS[group];
  return `
<section class="section section--tight gsw" aria-label="${esc(g.title)}">
  <div class="container">
    <div class="gsw__bar">
      <div class="gsw__head">
        <p class="gsw__k">${esc(g.title)}</p>
        ${`${currentSlug}.html` === g.parent ? '' : `<a class="gsw__all" href="${g.parent}">${icon('arrow-left', 'icon icon--sm')}<span>${esc(g.parentLabel)}: усі програми</span></a>`}
      </div>
      <nav class="gsw__nav" aria-label="${esc(g.title)}">
        <ul class="gsw__list">${g.items.map((i) => `<li><a class="gsw__link" href="${i.slug}.html"${i.slug === currentSlug ? ' aria-current="page"' : ''}>${esc(i.label)}</a></li>`).join('')}</ul>
      </nav>
    </div>
  </div>
</section>`;
}

function goalPages() {
  const out = {};
  for (const [slug, { group, item }] of Object.entries(GOAL_PAGES)) {
    const g = GOAL_GROUPS[group];
    const path = `${slug}.html`;
    const common = { path, art: item.art || g.art, crumb: item.crumb, source: slug, parent: { href: g.parent, label: g.parentLabel }, switcher: goalSwitch(group, slug) };
    out[path] = item.kind === 'packages'
      ? packagesPage(slug, { ...common, ...TESTING_CFG })
      : composePage(slug, { ...common, name: slug, noChips: true, intro: true, rows: item.rows, audience: item.audience });
  }
  return out;
}

/* ------------------------------------------------------------------ export */
export function innerPages() {
  const pages = {};
  for (const [path, cfg] of Object.entries(COURSES)) pages[path] = composePage(cfg.name, { ...cfg, path });
  pages['testing.html'] = packagesPage('testing', {
    ...TESTING_CFG,
    path: 'testing.html', art: 'checklist', crumb: 'Тестування співробітників', source: 'testing', request: 'Тестування співробітників', switcher: goalSwitch('testing', 'testing'),
    packagesTitle: 'Формати тестування', packagesSub: 'Від безкоштовного зрізу граматики до повної оцінки всіх навичок зі Speaking.',
  });
  pages['trainings.html'] = packagesPage('trainings', {
    path: 'trainings.html', art: 'board', crumb: 'Корпоративні тренінги', source: 'trainings', request: 'Корпоративний тренінг',
    packagesTitle: 'Тренінги для команд', packagesSub: 'Тривалість кожного воркшопу — 2 години: ділове листування, переговори та презентації англійською.',
    priceK: 'Воркшоп · 2 години', priceV: (v) => `від <strong>${Math.min(...v)}</strong> грн`,
    leadTitle: 'Замовити тренінг для команди', leadSub: 'Залиште заявку — менеджер підготує кастомізовану під ваш запит комерційну пропозицію.',
  });
  pages['pricing.html'] = pricingPage();
  pages['payment.html'] = paymentPage();
  pages['terms.html'] = termsPage();
  pages['contacts.html'] = contactsPage();
  pages['about.html'] = aboutPage();
  pages['teachers.html'] = teachersPage();
  pages['english-test.html'] = englishTestPage();
  Object.assign(pages, goalPages());
  return pages;
}

export { NAV };
