// Секції внутрішніх сторінок. Дані — з src/data (імпорт з чинного сайту englishoffice.ua).
import { readFileSync } from 'node:fs';
import { icon } from './icons.mjs';
import { SITE } from './content.mjs';
import { esc, img, cta, clean, stripTags } from './lib.mjs';
import { doodle } from './doodles.mjs';
import { localizeLinks } from './goals.mjs';

/* ------------------------------------------------------------------ data */
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
export const loadPage = (name) => localizeLinks(read(`./data/pages/${name}.json`));
// «викладає з 2012 року» → «викладає з 2012»: прибираємо слово «року» після року в описах викладачів.
const noRoku = (v) => (typeof v === 'string' ? v.replace(/(\d{4})\s+року/g, '$1')
  : Array.isArray(v) ? v.map(noRoku)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, noRoku(x)])) : v);
export const TEACHERS = noRoku(read('./data/teachers.json'));
export const findBlock = (page, type) => page.blocks.find((b) => b.type === type);

// Переваги викладачів — дослівно з блоку «Наші викладачі» чинного сайту.
export const TEACHER_ADV = [
  ['cap', 'Мають філологічну освіту і необхідну кваліфікацію'],
  ['sparkle', 'З досвідом і бажанням навчати'],
  ['award', 'Мають міжнародні сертифікати з англійської мови'],
];

/* ------------------------------------------------------------------ helpers */
const isExternal = (href) => /^https?:\/\//.test(href) && !href.startsWith(SITE.url + '/#');

// Приводимо HTML з CMS до чистого вигляду: без емодзі, порожніх заголовків, з безпечними зовнішніми посиланнями.
export function rich(html = '') {
  let h = String(html)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/<h3>(\s|<br\/?>)*<\/h3>/g, '')
    .replace(/<strong>\s*<\/strong>/g, '')
    .replace(/<(\/?)h[4-6]>/g, '<$1h3>')
    .replace(/<p>(\s|<br\/?>)*<\/p>/g, '')
    .replace(/<a href="(https?:[^"]+)">/g, (m, href) => `<a href="${href}" target="_blank" rel="noopener">`)
    .replace(/<a>([^<]*)<\/a>/g, '$1')
    .replace(/<a [^>]*>\s*(<a [^>]*>[^<]*<\/a>)\s*<\/a>/g, '$1')
    .trim();
  return h;
}

const slugify = (s) => stripTags(s).toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40) || 'section';

let uid = 0;
export const nextId = (prefix) => `${prefix}-${++uid}`;

const headBlock = (title, id, { aside = '', light = false, sub = '' } = {}) => `
    <div class="section-head${aside ? ' section-head--split' : ''}">
      <div>
        <h2 class="h2" id="${id}">${title}</h2>
        ${sub ? `<p class="section-head__sub${light ? ' section-head__sub--light' : ''}">${sub}</p>` : ''}
      </div>
      ${aside ? `<div class="section-head__aside">${aside}</div>` : ''}
    </div>`;

/* ------------------------------------------------------------------ price matrix */
const curShort = (cur = '') => cur.split('/')[0].trim();
let pmSeq = 0;

export function priceMatrix(data, { id = nextId('price'), title, lead = '', source = 'pricing', heading = 'h2', context = '' } = {}) {
  const n = ++pmSeq;
  const T = data.teachers;
  const radios = (name, opts, legend, attr = '') => `
    <fieldset class="seg"${attr}>
      <legend class="visually-hidden">${legend}</legend>
      ${opts.map((o, i) => `<label class="seg__opt"><input type="radio" name="${name}" value="${i}"${i === 0 ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}
    </fieldset>`;

  const controls = [];
  if (T.length > 1) controls.push(`<div class="pm__group" data-pm-teacher>${radios(`pm${n}-t`, T.map((t) => t.teacher), 'Викладач')}</div>`);
  T.forEach((t, i) => {
    if (t.programs.length > 1) controls.push(`<div class="pm__group" data-pm-progs="${i}">${radios(`pm${n}-p${i}`, t.programs.map((p) => p.program), 'Програма')}</div>`);
    t.programs.forEach((p, j) => {
      if (p.formats.length > 1) controls.push(`<div class="pm__group" data-pm-fmts="${i}-${j}">${radios(`pm${n}-f${i}-${j}`, p.formats.map((f) => f.format), 'Формат занять')}</div>`);
    });
  });

  const card = (c, label) => {
    const cur = curShort(c.cur);
    const note = `${context ? context + ' · ' : ''}${label} · ${c.lessons}${c.students ? ', ' + c.students : ''} · ${c.price} ${c.cur}`;
    const disc = c.discount ? c.discount.replace('-', '−') : '';
    return `
      <article class="price-card${c.popular ? ' price-card--popular' : ''}">
        <div class="price-card__tags">
          ${c.popular ? `<span class="tag tag--red">${icon('star', 'icon icon--xs')} Популярний</span>` : ''}
          ${disc ? `<span class="tag">${disc}</span>` : ''}
          ${c.time ? `<span class="tag tag--muted">${icon('clock', 'icon icon--xs')} ${esc(c.time)}</span>` : ''}
        </div>
        <h3 class="price-card__name">${esc(c.lessons)}</h3>
        ${c.students ? `<p class="price-card__meta">${esc(c.students)}</p>` : ''}
        <p class="price-card__price"><strong>${esc(c.price)}</strong> ${esc(cur)} / урок ${c.old ? `<s aria-label="Без знижки ${esc(c.old)} ${esc(cur)}">${esc(c.old)} ${esc(cur)}</s>` : ''}</p>
        ${c.total ? `<dl class="price-card__sum"><div><dt>Вартість пакету</dt><dd>${esc(c.total)}</dd></div></dl>` : ''}
        ${c.bonus ? `<p class="price-card__bonus">${icon('gift', 'icon icon--sm')}<span>${esc(clean(c.bonus))}</span></p>` : ''}
        ${cta('Обрати', { title: 'Запис на демо-урок', source, note, cls: c.popular ? 'btn--accent btn--block price-card__btn' : 'btn--primary btn--block price-card__btn' })}
      </article>`;
  };

  const panels = [];
  T.forEach((t, i) => t.programs.forEach((p, j) => p.formats.forEach((f, k) => {
    const label = [t.teacher, p.program, f.format].filter(Boolean).join(' · ');
    panels.push(`
    <div class="pm__panel" data-pm-panel="${i}-${j}-${k}"${i + j + k ? ' hidden' : ''}>
      <p class="pm__caption">${esc(label)}</p>
      <div class="pricing__cards">${f.cards.map((c) => card(c, label)).join('')}</div>
    </div>`);
  })));

  return `
<div class="pricing pm" data-pm>
  <div class="pricing__head">
    <${heading} class="${heading === 'h3' ? 'h3 pm__h' : 'h2'}" id="${id}">${title || esc(data.title)}</${heading}>
    ${lead ? `<p class="pricing__lead">${lead}</p>` : ''}
  </div>
  ${controls.length ? `<div class="pricing__controls">${controls.join('')}</div>` : ''}
  <div class="pm__panels" aria-live="polite">${panels.join('')}</div>
  <p class="pricing__note">Ціни — з чинного прайсу English Office. Остаточну вартість і графік менеджер підтвердить після демо-уроку.</p>
</div>`;
}

// Мінімальна ціна за урок у прайсі — для бейджа «від … за урок».
export function minPrice(data) {
  let best = null;
  data.teachers.forEach((t) => t.programs.forEach((p) => p.formats.forEach((f) => f.cards.forEach((c) => {
    const v = Number(c.price);
    if (v && (!best || v < best.v)) best = { v, cur: curShort(c.cur) };
  }))));
  return best;
}

/* ------------------------------------------------------------------ why band */
const whyIcon = (t) => {
  const s = stripTags(t).toLowerCase();
  if (/викладач|сертифікован/.test(s)) return 'award';
  if (/платформ/.test(s)) return 'laptop';
  if (/telegram|телеграм/.test(s)) return 'telegram';
  if (/підтримк|моніторинг|прогрес/.test(s)) return 'chart';
  if (/cefr|програм/.test(s)) return 'globe';
  if (/хвилин|швидко/.test(s)) return 'clock';
  return 'sparkle';
};

export function whyBand(items, { title = 'Чому English Office', id = nextId('why') } = {}) {
  return `
<section class="sheet sheet--ink why" aria-labelledby="${id}">
  <div class="container">
    <h2 class="h2 why__title" id="${id}">${title}</h2>
    <ul class="why__grid">
      ${items.map((t, i) => `
      <li class="why__item reveal" style="--d:${i * 70}ms">
        <span class="why__ic">${icon(whyIcon(t))}</span>
        <p>${rich(t)}</p>
      </li>`).join('')}
    </ul>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ tabs (generic) */
export function tabsUi(tabs, { name, vertical = false, labelledby = '', cls = '', panelExtra = () => '' } = {}) {
  const base = nextId(name || 'tabs');
  return `
<div class="tabs${vertical ? ' tabs--vertical' : ''}${cls ? ' ' + cls : ''}" data-tabs>
  <div class="tabs__list" role="tablist"${labelledby ? ` aria-labelledby="${labelledby}"` : ''}${vertical ? ' aria-orientation="vertical"' : ''}>
    ${tabs.map((t, i) => `<button type="button" role="tab" class="tabs__tab" id="${base}-t${i}" aria-controls="${base}-p${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${t.label}</button>`).join('')}
  </div>
  <div class="tabs__panels">
    ${tabs.map((t, i) => `
    <div class="tabs__panel" role="tabpanel" id="${base}-p${i}" aria-labelledby="${base}-t${i}" tabindex="0"${i ? ' hidden' : ''}>
      <p class="tabs__nojs" aria-hidden="true">${stripTags(t.plain || t.label)}</p>
      ${t.html}
      ${panelExtra(t, i)}
    </div>`).join('')}
  </div>
</div>`;
}

// «Ваша мета навчання»: вертикальні вкладки з описом програми.
export function goalsSection(block, { title, id = nextId('goals'), source = 'goals' } = {}) {
  const tabs = block.tabs.map((t) => ({ label: esc(t.label), html: `<div class="prose">${rich(t.html)}</div>`, more: t.more, raw: t.label }));
  return `
<section class="section goals" aria-labelledby="${id}">
  <div class="container">
    ${headBlock(title || esc(block.heading || 'Ваша мета навчання'), id, { aside: 'Оберіть ціль — покажемо програму. Рівень визначимо на безкоштовному демо-уроці.' })}
    ${tabsUi(tabs, { name: 'goal', vertical: true, labelledby: id, panelExtra: (t) => `
      <div class="tabs__actions">
        ${cta('Запис на демо-урок', { source, note: `Мета: ${stripTags(t.raw)}`, cls: 'btn--primary' })}
        ${t.more ? `<a class="link-more" href="${esc(t.more)}"${isExternal(t.more) ? ' target="_blank" rel="noopener"' : ''}>Детальніше про програму ${icon(isExternal(t.more) ? 'arrow-up-right' : 'arrow-right', 'icon icon--sm')}</a>` : ''}
      </div>` })}
  </div>
</section>`;
}

// Довільні вкладки з текстом («Курс включає», «Особливості курсу»).
export function featureTabs(block, { title, id = nextId('ftabs'), surface = false } = {}) {
  const tabs = block.panes.map((p) => ({ label: esc(clean(p.title || '')), html: `<div class="prose">${rich(p.html)}</div>` }));
  return `
<section class="${surface ? 'sheet sheet--surface ' : ''}section ftabs" aria-labelledby="${id}">
  <div class="container">
    ${headBlock(title || esc(block.heading || ''), id)}
    ${tabsUi(tabs, { name: 'ft', labelledby: id, cls: 'tabs--card' })}
  </div>
</section>`;
}

/* ------------------------------------------------------------------ steps / checks / features */
export function stepsSection(items, { title = 'Як почати навчання', id = nextId('steps'), source = 'steps', button = 'Залишити заявку' } = {}) {
  return `
<section class="sheet sheet--surface flow" aria-labelledby="${id}">
  <div class="container">
    ${headBlock(title, id, { aside: cta(button, { title: 'Запис на демо-урок', source, cls: 'btn--primary' }) })}
    <ol class="flow__grid">
      ${items.map((it, i) => `
      <li class="flow__step reveal" style="--d:${i * 80}ms">
        <span class="step__num">${i + 1}</span>
        ${it.title ? `<h3 class="step__title">${esc(clean(it.title))}</h3>` : ''}
        <div class="flow__text">${rich(it.html) || ''}</div>
      </li>`).join('')}
    </ol>
  </div>
</section>`;
}

// «Що ви отримаєте» / «Після курсу» — рівний ряд карток; фраза до « — » стає заголовком картки.
export function checksSection(items, { title, id = nextId('checks') } = {}) {
  const n = items.length;
  const card = (it, i) => {
    const text = stripTags(rich(it.html)).replace(/\s+/g, ' ').trim();
    const [lead, ...rest] = (it.title ? [clean(it.title), text] : text.split(/\s+—\s+/));
    const body = rest.join(' — ');
    const short = !body && lead.length < 48;
    return `
      <li class="check-card${short ? ' check-card--short' : ''}${!body && lead.length > 90 ? ' check-card--long' : ''} reveal" style="--d:${i * 80}ms">
        <span class="check-card__top" aria-hidden="true"><span class="checks__ic">${icon('check', 'icon icon--sm')}</span><span class="check-card__num">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span></span>
        <p class="check-card__lead">${esc(lead)}</p>
        ${body ? `<p class="check-card__text">${esc(body)}</p>` : ''}
      </li>`;
  };
  return `
<section class="section section--tight checks-sec" aria-labelledby="${id}">
  <div class="container">
    <h2 class="h2 checks-sec__title" id="${id}">${title}</h2>
    <ul class="checks__list checks__list--${Math.min(n, 4)}">${items.map(card).join('')}</ul>
  </div>
</section>`;
}

export function featuresSection(items, { title, id = nextId('feat') } = {}) {
  return `
<section class="section features" aria-labelledby="${id}">
  <div class="container">
    ${headBlock(title, id)}
    <ol class="features__grid">
      ${items.map((it, i) => `
      <li class="feature reveal" style="--d:${(i % 3) * 70}ms">
        <span class="feature__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="feature__title">${esc(clean(it.title))}</h3>
        ${it.html ? `<div class="feature__text">${rich(it.html)}</div>` : ''}
      </li>`).join('')}
    </ol>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ numbers */
export function numbersSection(items, { title = 'Нам довіряють', id = nextId('nums') } = {}) {
  return `
<section class="section section--tight numbers" aria-labelledby="${id}">
  <div class="container numbers__inner">
    <h2 class="h2 numbers__title" id="${id}">${title}</h2>
    <ul class="numbers__list" data-stats>
      ${items.map((s) => `<li class="numbers__item"><span class="numbers__v" data-count="${esc(s.n)}">${esc(s.n)}</span><span class="numbers__k">${esc(clean(s.label))}</span></li>`).join('')}
    </ul>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ teachers */
const tById = (slug) => TEACHERS.find((t) => t.slug === slug);
const teacherAlt = (t) => `Викладач English Office ${t.name}`;

export function teachersSection(slugs, { title = 'Наші викладачі', id = nextId('teachers'), source = 'teachers' } = {}) {
  const list = (slugs && slugs.length ? slugs.map(tById) : TEACHERS).filter(Boolean);
  const track = nextId('ttrack');
  return `
<section class="sheet sheet--surface tteam" aria-labelledby="${id}">
  <div class="container">
    <div class="section-head section-head--split">
      <h2 class="h2" id="${id}">${title} <span class="h2__count">${TEACHERS.length}</span></h2>
      <ul class="tteam__adv">${TEACHER_ADV.map(([ic, t]) => `<li>${icon(ic, 'icon icon--sm')}<span>${t}</span></li>`).join('')}</ul>
    </div>
    <div class="tteam__bar">
      <a class="link-more" href="teachers.html">Усі викладачі ${icon('arrow-right', 'icon icon--sm')}</a>
      <div class="cases__nav">
        <button type="button" class="round-btn round-btn--light" data-scroll="${track}" data-dir="-1" aria-label="Попередні викладачі">${icon('arrow-left', 'icon icon--sm')}</button>
        <button type="button" class="round-btn round-btn--light" data-scroll="${track}" data-dir="1" aria-label="Наступні викладачі">${icon('arrow-right', 'icon icon--sm')}</button>
      </div>
    </div>
    <ul class="tteam__track" data-scroll-track="${track}">
      ${list.map((t) => `
      <li class="tcard">
        <div class="tcard__photo">${img(t.img, teacherAlt(t), 480, 382)}</div>
        <div class="tcard__body">
          <div class="tcard__top"><h3 class="tcard__name">${esc(t.name)}</h3>${t.level ? `<span class="tcard__level" title="Рівень англійської">${esc(t.level)}</span>` : ''}</div>
          ${t.quote ? `<p class="tcard__quote">«${esc(clean(t.quote))}»</p>` : ''}
          <dl class="tcard__facts">
            ${['Досвід', 'Сертифікат'].filter((k) => t.info[k]).map((k) => `<div><dt>${k}</dt><dd>${esc(clean(t.info[k]))}</dd></div>`).join('')}
          </dl>
          <a class="tcard__more" href="teachers.html#${esc(t.slug)}">Профіль викладача ${icon('arrow-right', 'icon icon--xs')}</a>
        </div>
      </li>`).join('')}
      <li class="tcard tcard--cta">
        <div class="tcard__body">
          <p class="eyebrow">Підбір викладача</p>
          <h3 class="h3">Підберемо викладача під ваш рівень і цілі</h3>
          ${cta('Підібрати викладача', { title: 'Підібрати викладача', source, cls: 'btn--primary btn--block' })}
        </div>
      </li>
    </ul>
  </div>
</section>`;
}

export function teacherProfile(t) {
  return `
<article class="tprofile reveal" id="${esc(t.slug)}" aria-labelledby="${esc(t.slug)}-name" ${teacherDataAttrs(t)}>
  <div class="tprofile__media">
    ${img(t.img, teacherAlt(t), 480, 382)}
    ${t.level ? `<div class="tprofile__level"><span>Рівень</span><ol class="lvl">${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => `<li${l === t.level ? ' class="is-on" aria-current="true"' : ''}>${l}</li>`).join('')}</ol></div>` : ''}
  </div>
  <div class="tprofile__body">
    <h2 class="tprofile__name" id="${esc(t.slug)}-name">${esc(t.name)}</h2>
    ${t.quote ? `<blockquote class="tprofile__quote">${icon('quote', 'icon')}<p>${esc(clean(t.quote))}</p></blockquote>` : ''}
    <dl class="tprofile__facts">
      ${['Освіта', 'Досвід', 'Сертифікат', 'Тренінги'].filter((k) => t.info[k]).map((k) => `<div><dt>${k}</dt><dd>${esc(clean(t.info[k]))}</dd></div>`).join('')}
    </dl>
    ${t.about.length ? `<ul class="tprofile__about">${t.about.map((a) => `<li>${esc(clean(a))}</li>`).join('')}</ul>` : ''}
    ${t.programs.length ? `<p class="tprofile__k">Викладає</p><ul class="tprofile__progs">${t.programs.map((p) => `<li class="chip">${esc(clean(p))}</li>`).join('')}</ul>` : ''}
    ${cta(`Записатися до викладача`, { title: 'Запис на демо-урок', source: 'teacher-profile', note: `Бажаний викладач: ${t.name} (${t.slug})`, cls: 'btn--primary' })}
  </div>
</article>`;
}

/* ------------------------------------------------------------------ cases */
const CASE_LOGO = {
  RubyGarage: 'ruby-garage', 'Privat Bank': 'privatbank', Interpipe: 'interpipe', Weelorum: 'weelorum',
  'Mas Seeds': 'mas-seeds', 'Overonix Technologies': 'overonix', 'Linde Gas': 'linde-gas',
};

export function casesSection(block, { title = 'Компанії, які вчать англійську з нами', id = nextId('cases'), source = 'cases' } = {}) {
  const tabs = block.items.map((c) => ({
    label: `<span class="logo-tab"><img src="assets/img/logos/${CASE_LOGO[c.name] || 'privatbank'}.webp" alt="" width="40" height="40" loading="lazy"></span><span>${esc(c.name)}</span>`,
    html: `
      <div class="case-story">
        <div class="case-story__about">
          <img class="case-story__logo" src="assets/img/logos/${CASE_LOGO[c.name] || 'privatbank'}.webp" alt="${esc(c.name)}" width="120" height="120" loading="lazy">
          <div class="prose prose--light">${rich(c.about)}</div>
        </div>
        <div class="case-story__main">
          <p class="eyebrow eyebrow--light">Кейс</p>
          <h3 class="h3">${esc(c.title)}</h3>
          <div class="prose prose--light">${rich(c.html)}</div>
          ${cta('Хочу так само', { title: 'Обговорити навчання для команди', source, note: `Цікавить кейс ${c.name}`, cls: 'btn--accent' })}
        </div>
      </div>`,
  }));
  return `
<section class="sheet sheet--ink cases-tabs" aria-labelledby="${id}">
  <div class="container">
    ${headBlock(title, id, { aside: '<p class="muted-light">Реальні історії співпраці з компаніями — від IT до металургії.</p>' })}
    ${tabsUi(tabs, { name: 'case', labelledby: id, cls: 'tabs--dark' })}
  </div>
</section>`;
}

/* ------------------------------------------------------------------ videos */
const ytId = (src = '') => (src.match(/embed\/([\w-]{6,})/) || [])[1];

export function videosSection(block, { title = 'Відгуки клієнтів', id = nextId('videos') } = {}) {
  const items = block.items.filter((v) => ytId(v.src));
  return `
<section class="section videos" aria-labelledby="${id}">
  <div class="container">
    ${headBlock(title, id, { aside: 'Керівники та HR компаній — про навчання команд з English Office.' })}
    <ul class="videos__grid">
      ${items.map((v, i) => `
      <li class="vcard reveal" style="--d:${i * 70}ms">
        <div class="video" data-video="${ytId(v.src)}" data-title="${esc(v.title)}">
          <button type="button" class="video__btn" aria-label="Відтворити відео: ${esc(v.title)}">
            <img class="video__thumb" src="https://i.ytimg.com/vi/${ytId(v.src)}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" onerror="this.remove()">
            <span class="video__play">${icon('play')}</span>
          </button>
        </div>
        <p class="vcard__name">${esc(v.title)}</p>
        <p class="vcard__role">${esc(v.text)}</p>
      </li>`).join('')}
    </ul>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ exam types */
const EXAM_FACTS = [
  ['Тривалість іспиту', 'Тривалість', 'clock'],
  ['Сертифікат дійсний', 'Сертифікат дійсний', 'award'],
  ['Вартість', 'Вартість', 'card'],
];
const GRADE_RE = /^(.+?)\s*\(([\d]+\s*[-–]\s*[\d]+)\)\s*[-–]\s*(.+)$/;

// Розбирає «стіну тексту» з чинного сайту на структуру: вступ, складові, оцінювання, оцінки, примітки, факти.
function parseExam(html) {
  let h = String(html || '').replace(/\s+/g, ' ');
  const facts = [];
  for (const [key, label, ic] of EXAM_FACTS) {
    const re = new RegExp(`<p>\\s*${key}\\s*</p>\\s*<p>\\s*([\\s\\S]*?)\\s*</p>`, 'i');
    const m = h.match(re);
    if (m) { facts.push({ label, ic, value: stripTags(m[1]).trim() }); h = h.replace(re, ' '); }
  }
  let scoring = '';
  const sm = h.match(/<p>\s*<strong>\s*Оцінювання\s*<\/strong>\s*(?:<br\s*\/?>)?\s*([\s\S]*?)<\/p>/i);
  if (sm) { scoring = stripTags(sm[1]).trim(); h = h.replace(sm[0], ' '); }
  const parts = h.split(/(<(?:ul|ol)[\s\S]*?<\/(?:ul|ol)>)/i);
  const nodes = [];
  for (const part of parts) {
    if (/^<(ul|ol)/i.test(part)) {
      const items = [...part.matchAll(/<li>([\s\S]*?)<\/li>/gi)].map((m) => m[1].trim().replace(/[;.]$/, ''));
      nodes.push({ type: 'list', items });
    } else {
      const txt = part.replace(/<p>\s*(?:<br\s*\/?>)?\s*<\/p>/gi, ' ').replace(/<br\s*\/?>/gi, ' ').replace(/<\/?p>/gi, ' ').replace(/\s+/g, ' ').trim();
      if (stripTags(txt)) nodes.push({ type: 'text', html: txt });
    }
  }
  // «Іспит складається з … :» перед списком — це заголовок списку.
  const blocks = [];
  nodes.forEach((n, i) => {
    if (n.type === 'text') {
      const next = nodes[i + 1];
      const m = next && next.type === 'list' && n.html.match(/^([\s\S]*?)((?:<strong>)?[^.!?<>]*?:(?:<\/strong>)?)\s*$/);
      const headText = m ? stripTags(m[2]).replace(/:$/, '').trim() : '';
      if (m && headText.length <= 70 && !headText.includes('—')) {
        if (stripTags(m[1]).trim()) blocks.push({ type: 'text', html: m[1].trim() });
        blocks.push({ type: 'head', text: headText });
      } else blocks.push(n);
    } else blocks.push(n);
  });
  return { facts, scoring, blocks };
}

export function examTypesSection(block, { id = nextId('exams'), source = 'exams-type' } = {}) {
  const tabs = block.tabs.map((t) => {
    const name = clean(t.alt || '');
    const ex = parseExam(t.html);
    const dur = ex.facts.find((f) => f.label === 'Тривалість');
    const cost = ex.facts.find((f) => f.label === 'Вартість');
    const metaTxt = [dur && dur.value.replace(/\s*годин[аи]?/i, ' год').replace(/\s*хвилин[иа]?/i, ' хв'), cost && cost.value].filter(Boolean).join(' · ');
    // перший текстовий вузол — вступ; решта — за порядком
    let lead = '';
    const rest = [...ex.blocks];
    if (rest[0] && rest[0].type === 'text') lead = rest.shift().html;
    let pendingHead = '';
    const body = rest.map((b) => {
      if (b.type === 'head') { pendingHead = b.text; return ''; }
      if (b.type === 'text') return `<p class="exam__note">${rich(b.html)}</p>`;
      const title = pendingHead; pendingHead = '';
      const isGrades = b.items.length && b.items.every((i) => GRADE_RE.test(stripTags(i)));
      if (isGrades) {
        return `<div class="exam__block"><h4 class="exam__h">${esc(title || 'Результати')}</h4><ul class="exam__grades">${b.items.map((i) => {
          const m = stripTags(i).match(GRADE_RE);
          return `<li><span class="exam__grade">${esc(m[1])}</span><span class="exam__score">${esc(m[2].replace(/\s*-\s*/, '–'))}</span><span class="exam__lvl">${esc(m[3])}</span></li>`;
        }).join('')}</ul></div>`;
      }
      return `<div class="exam__block">${title ? `<h4 class="exam__h">${esc(title)}</h4>` : ''}<ul class="exam__parts${b.items.length === 4 ? ' exam__parts--4' : ''}">${b.items.map((i, k) => `<li><span class="exam__n">${String(k + 1).padStart(2, '0')}</span><span>${rich(i)}</span></li>`).join('')}</ul></div>`;
    }).join('');
    const facts = ex.facts.length ? `<dl class="exam__facts">${ex.facts.map((f) => `<div><dt>${icon(f.ic, 'icon icon--sm')}${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>` : '';
    return {
      plain: name,
      label: `<span class="ex-tab__name">${esc(name)}</span>${metaTxt ? `<span class="ex-tab__meta">${esc(metaTxt)}</span>` : ''}`,
      html: `
      <div class="exam">
        <div class="exam__main">
          <h3 class="h3 exam__title">${esc(name)}</h3>
          ${lead ? `<p class="exam__lead">${rich(lead)}</p>` : ''}
          ${body}
          ${ex.scoring ? `<div class="exam__scoring"><span class="exam__k">Оцінювання</span><p>${esc(ex.scoring)}</p></div>` : ''}
        </div>
        <aside class="exam__aside" aria-label="Коротко про ${esc(name)}">
          ${facts}
          ${cta('Почати підготовку', { title: 'Запис на демо-урок', source, note: `Іспит: ${name}`, cls: 'btn--accent btn--block' })}
          <p class="exam__hint">Рівень і програму визначимо на безкоштовному демо-уроці.</p>
        </aside>
      </div>`,
    };
  });
  return `
<section class="section exams" aria-labelledby="${id}">
  <div class="container">
    ${headBlock(esc(block.heading), id, { aside: 'Оберіть іспит — покажемо формат, оцінювання та вартість.' })}
    ${tabsUi(tabs, { name: 'exam', vertical: true, labelledby: id, cls: 'tabs--exams' })}
  </div>
</section>`;
}

/* ------------------------------------------------------------------ розклад груп (Польща / Європа) */
const GROUP_PRICE_RE = /Вартість заняття:\s*([\d.,]+)\s*(zł|€|грн)\s*(\([^)]*\))?/i;
export function groupPrice(html) {
  const m = stripTags(html).replace(/\s+/g, ' ').match(GROUP_PRICE_RE);
  return m ? { v: m[1], n: Number(m[1].replace(',', '.')), cur: m[2], note: (m[3] || '').replace(/[()]/g, '').trim() } : null;
}

function parseGroupRow(row) {
  const items = [...String(row.html).matchAll(/<li>([\s\S]*?)<\/li>/gi)].map((m) => stripTags(m[1]).replace(/\s+/g, ' ').trim());
  const facts = [];
  const extras = [];
  for (const it of items) {
    if (/^Вартість/i.test(it)) continue;
    let m;
    if ((m = it.match(/^Тривалість курсу\s*(.+)$/i))) facts.push(['calendar', 'Тривалість', m[1]]);
    else if (/на тиждень/i.test(it)) facts.push(['clock', 'Частота', it]);
    else if ((m = it.match(/^Графік занять:\s*(.+)$/i))) facts.push(['calendar', 'Дні', m[1]]);
    else if ((m = it.match(/^Час:\s*(.+)$/i))) facts.push(['clock', 'Час', m[1]]);
    else if (/у групі/i.test(it)) facts.push(['users', 'Група', it.replace(/^Від/, 'від')]);
    else extras.push(it);
  }
  const t = clean(row.title || '');
  const lm = t.match(/^(.*?)\s+для\s+([A-Za-z-]+)\s*$/);
  return { name: lm ? lm[1] : t, level: lm ? lm[2] : '', facts, extras, price: groupPrice(row.html), open: /вільних місць/i.test(stripTags(row.html)) };
}

export function groupsSection(rows, { id = nextId('groups'), anchor = '', source = 'groups', title = 'Розклад груп' } = {}) {
  const cards = rows.map(parseGroupRow);
  return `
<section class="section groups"${anchor ? ` id="${anchor}"` : ''} aria-labelledby="${id}">
  <div class="container">
    ${headBlock(title, id, { aside: 'Час занять — за Києвом. Рівень визначимо на безкоштовному демо-уроці й підберемо групу.' })}
    <ul class="groups__grid">${cards.map((c, i) => `
      <li class="gcard reveal${i === cards.length - 1 && cards.length % 2 ? ' gcard--wide' : ''}" style="--d:${i * 70}ms">
        <div class="gcard__top">
          ${c.level ? `<span class="gcard__lvl">${esc(c.level)}</span>` : ''}
          ${c.open ? `<span class="gcard__open">Є вільні місця</span>` : ''}
        </div>
        <h3 class="gcard__title">${esc(c.name.replace(/"([^"]+)"/g, '«$1»'))}</h3>
        <dl class="gcard__facts">${c.facts.map(([ic, k, v]) => `<div><dt>${icon(ic, 'icon icon--sm')}${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${c.extras.length ? `<ul class="gcard__extras">${c.extras.map((x) => `<li>${icon('check', 'icon icon--sm')}${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="gcard__foot">
          ${c.price ? `<p class="gcard__price"><strong>${esc(c.price.v)} ${esc(c.price.cur)}</strong><span>за заняття${c.price.note ? ` · ${esc(c.price.note)}` : ''}</span></p>` : ''}
          ${cta('Записатися в групу', { title: 'Запис у групу', source, note: `Група: ${c.name} (${c.level})`, cls: 'btn--primary' })}
        </div>
      </li>`).join('')}
    </ul>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ faq */
export function faqSection(items, { title = 'Актуальні питання', id = nextId('faq') } = {}) {
  return `
<section class="section section--tight faq" aria-labelledby="${id}">
  <div class="container faq__grid">
    <div class="faq__side">
      <h2 class="h2" id="${id}">${title}</h2>
      <div class="ask-card">
        ${doodle('question', { cls: 'ask-card__art', delay: 250 })}
        <p class="ask-card__title">Не знайшли відповідь?</p>
        <p>${esc(SITE.hours)}. Зателефонуйте або напишіть у месенджер.</p>
        <a class="ask-card__link" href="${SITE.phoneHref}">${icon('phone', 'icon icon--sm')}${SITE.phone}</a>
        <a class="ask-card__link" href="mailto:${SITE.email}">${icon('mail', 'icon icon--sm')}${SITE.email}</a>
        <a class="ask-card__link" href="${SITE.social.telegram}" target="_blank" rel="noopener">${icon('telegram', 'icon icon--sm')}Telegram</a>
      </div>
    </div>
    <div class="faq__list">
      ${items.map((f, i) => `
      <details class="faq__item"${i === 0 ? ' open' : ''}>
        <summary class="faq__q"><span>${esc(clean(f.q))}</span><span class="faq__icon">${icon('plus', 'icon icon--sm')}</span></summary>
        <div class="faq__a">${rich(f.html)}</div>
      </details>`).join('')}
    </div>
  </div>
</section>`;
}

export const faqLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: clean(f.q), acceptedAnswer: { '@type': 'Answer', text: stripTags(f.html) } })),
});

/* ------------------------------------------------------------------ long text (SEO) */
export function longText(parts, { title, id = nextId('seo') } = {}) {
  const body = parts.map((p) => `${p.title ? `<h3>${esc(clean(p.title))}</h3>` : ''}${rich(p.html)}`).join('');
  if (!stripTags(body)) return '';
  const tid = `${id}-text`;
  return `
<section class="section section--tight seo" aria-labelledby="${id}">
  <div class="container">
    <div class="seo__card">
      <div class="seo__doodles" aria-hidden="true">
        ${['arrow', 'keyboard', 'mouse', 'boss-mug', 'stapler', 'offer', 'growth'].map((d) => `<span class="doodle doodle--office-${d}"></span>`).join('')}
      </div>
      <h2 class="seo__title" id="${id}">${title}</h2>
      <div class="seo__text" id="${tid}" data-collapsible>${body}</div>
      <button type="button" class="seo__toggle" aria-expanded="false" aria-controls="${tid}" data-collapse-toggle><span>Читати ще</span>${icon('chevron-down', 'icon icon--sm')}</button>
    </div>
  </div>
</section>`;
}

export { slugify };

/* ------------------------------------------------------------------ course program (Boost your Speaking) */
// Розбирає рядки програми з CMS: <h3>колонка</h3> + пари <p><strong>група</strong></p><ul>…</ul>.
function parseProgramRow(html) {
  const h = rich(html);
  const title = stripTags((h.match(/<h3>(.*?)<\/h3>/) || [])[1] || '');
  const groups = [];
  const re = /<p>(.*?)<\/p>\s*<ul>(.*?)<\/ul>/gs;
  let m;
  while ((m = re.exec(h))) {
    const label = stripTags(m[1]).replace(/\s+/g, ' ').trim();
    const items = (m[2].match(/<li>(.*?)<\/li>/gs) || []).map((li) => stripTags(li).replace(/\s+/g, ' ').trim()).filter(Boolean);
    groups.push({ label, items });
  }
  return { title, groups };
}

// «Назва (Topic, Topic)» → { name, topics }. Пункти склеюємо, бо в CMS межі пунктів подекуди зсунуті.
function topicCards(items) {
  const joined = items.join(' ');
  const out = [];
  for (const m of joined.matchAll(/([^()]+?)\s*\(([^)]+)\)/g)) {
    out.push({ name: m[1].trim(), topics: m[2].split(/,\s*/).map((t) => t.trim()).filter(Boolean) });
  }
  return out;
}

const plural = (n, one, few, many) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};

export function programSection(rows, { title = 'Програма курсу', source = 'program' } = {}) {
  const cols = rows.map((r) => parseProgramRow(r.html));
  const topicsCol = cols.find((c) => /тем/i.test(c.title)) || cols[0];
  const vocabCol = cols.find((c) => c !== topicsCol) || { title: '', groups: [] };
  const id = nextId('program');
  const ICONS = ['globe', 'building'];
  const totalBlocks = topicsCol.groups.reduce((n, g) => n + topicCards(g.items).length, 0);
  const totalTopics = topicsCol.groups.reduce((n, g) => n + topicCards(g.items).reduce((k, c) => k + c.topics.length, 0), 0);
  const tabs = topicsCol.groups.map((g, i) => {
    const cards = topicCards(g.items);
    const count = cards.reduce((k, c) => k + c.topics.length, 0);
    const vocab = vocabCol.groups[i];
    return {
      label: `${icon(ICONS[i] || 'sparkle', 'icon icon--sm')}<span>${esc(g.label)}</span><span class="tabs__count">${count}</span>`,
      html: `
      <div class="bprog">
        <div class="bprog__topics">
          <p class="bprog__k">${esc(topicsCol.title)} <span>${count} ${plural(count, 'тема', 'теми', 'тем')} у ${cards.length} ${cards.length === 1 ? 'блоці' : 'блоках'}</span></p>
          <ul class="bprog__cards">
            ${cards.map((c, k) => `
            <li class="bprog__card">
              <span class="bprog__num" aria-hidden="true">${String(k + 1).padStart(2, '0')}</span>
              <h3 class="bprog__name">${esc(c.name)}</h3>
              <ul class="bprog__chips" lang="en" aria-label="Теми блоку «${esc(c.name)}»">${c.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            </li>`).join('')}
          </ul>
        </div>
        ${vocab ? `
        <aside class="bprog__vocab" aria-label="${esc(vocabCol.title)}: ${esc(vocab.label)}">
          <p class="bprog__k bprog__k--light">${esc(vocabCol.title)} <span>${esc(vocab.label.toLowerCase())}</span></p>
          <ul class="bprog__list">${vocab.items.map((t) => `<li><span class="bprog__tick">${icon('check', 'icon icon--xs')}</span><span>${esc(t)}</span></li>`).join('')}</ul>
          ${cta('Спробувати на демо-уроці', { title: 'Запис на демо-урок', source: `${source}-${i}`, note: `Програма Boost your Speaking · ${g.label}`, cls: 'btn--accent btn--block' })}
        </aside>` : ''}
      </div>`,
    };
  });
  return `
<section class="section bprog-sec" aria-labelledby="${id}">
  <div class="container">
    <div class="section-head section-head--split">
      <h2 class="h2" id="${id}">${title}</h2>
      <div class="bprog__stats" aria-label="Коротко про програму">
        <p><strong>${totalTopics}</strong><span>${plural(totalTopics, 'тема', 'теми', 'тем')} для розмови</span></p>
        <p><strong>${totalBlocks}</strong><span>${plural(totalBlocks, 'тематичний блок', 'тематичні блоки', 'тематичних блоків')}</span></p>
      </div>
    </div>
    ${tabsUi(tabs, { name: 'prog', labelledby: id, cls: 'tabs--program' })}
  </div>
</section>`;
}


/* ------------------------------------------------------------------ teachers showcase (головна) */
// Викладачі для вітрини: з сертифікатом, освітою й програмами; серед них носії мови та рівні C1–C2.
export const SHOWCASE = [
  'teacher-karine-englishoffice-t', 'teacher-maxim-englishoffice', 'teacher-elizabeth-p-eng-englishoffice', 'teacher-kristopher',
  'teacher-anna', 'teacher-michael', 'teacher-chris', 'teacher-yana-english-eo', 'teacher-sofia-eo', 'teacher-anzhela',
  'teacher-kateryna-b', 'teacher-daria-english-eo',
];

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Усі викладачі: спершу добірка для вітрини, далі решта в порядку сайту.
export const SHOWCASE_ALL = () => [...SHOWCASE, ...TEACHERS.map((t) => t.slug).filter((sl) => !SHOWCASE.includes(sl))];

export function teacherShowcase(slugs = SHOWCASE_ALL(), { labelledby = 'teachers-title' } = {}) {
  const list = slugs.map((sl) => TEACHERS.find((t) => t.slug === sl)).filter(Boolean);
  const tabs = list.map((t) => {
    const progs = t.programs.map((x) => clean(x));
    const shown = progs.slice(0, 4);
    const rest = progs.length - shown.length;
    const facts = ['Освіта', 'Досвід', 'Сертифікат'].filter((k) => t.info[k]);
    return {
      label: `<img class="tshow__ava" src="assets/img/${esc(t.img)}" alt="" width="48" height="48" loading="lazy"><span class="tshow__tabname">${esc(t.name)}</span>`,
      html: `
      <article class="tshow" aria-label="${esc(t.name)}, викладач English Office">
        <div class="tshow__side">
          <div class="tshow__media">${img(t.img, teacherAlt(t), 480, 382)}</div>
          <div class="tshow__level"><span>Рівень англійської</span><ol class="lvl lvl--sm" aria-label="Рівень викладача за шкалою CEFR">${LEVELS.map((l) => `<li${l === t.level ? ' class="is-on" aria-current="true"' : ''}>${l}</li>`).join('')}</ol></div>
          <a class="btn btn--ghost btn--block tshow__profile" href="teachers.html#${esc(t.slug)}"><span>Повний профіль</span>${icon('arrow-right', 'icon icon--sm')}</a>
          ${cta('Записатися до викладача', { title: 'Запис на демо-урок', source: 'home-teacher', note: `Бажаний викладач: ${t.name} (${t.slug})`, cls: 'btn--primary btn--block tshow__enroll' })}
        </div>
        <div class="tshow__body">
          <h3 class="tshow__name">${esc(t.name)}</h3>
          ${t.quote ? `<blockquote class="tshow__quote">${icon('quote', 'icon')}<p>${esc(clean(t.quote))}</p></blockquote>` : ''}
          <dl class="tshow__facts">${facts.map((k) => `<div><dt>${k}</dt><dd>${esc(clean(t.info[k]))}</dd></div>`).join('')}</dl>
          ${shown.length ? `<ul class="tshow__chips" aria-label="Що викладає">${shown.map((x) => `<li>${esc(x)}</li>`).join('')}${rest > 0 ? `<li class="more">+${rest}</li>` : ''}</ul>` : ''}
        </div>
      </article>`,
    };
  });
  return `<div class="tshow-wrap">${tabsUi(tabs, { name: 'tshow', labelledby, cls: 'tabs--avatars' })}</div>`;
}

/* ------------------------------------------------------------------ фільтри викладачів */
// На чинному сайті стать не вказана: визначено за іменем, текстами профілів і фото.
const MALE = new Set(['teacher-maxim-englishoffice', 'teacher-mykhailo-eng', 'teacher-kristopher', 'teacher-joshua', 'teacher-michael', 'teacher-chris']);

const SKILL_DEFS = [
  ['general', 'Загальна англійська', /General English|базової|з нуля|початківців|просунут|Персональний|Загальний розмовний/i],
  ['speaking', 'Розмовна практика', /бар.єру|розмовн|скайп/i],
  ['grammar', 'Граматика', /грамат/i],
  ['business', 'Бізнес-англійська', /бізнес|ділов|переговор|Job Interview/i],
  ['corporate', 'Корпоративна англійська', /Корпоратив/i],
  ['exams', 'IELTS, TOEFL, Cambridge', /IELTS|TOEFL|Cambridge|FCE|KET|PET/i],
  ['nmt', 'НМТ та ЄВІ', /НМТ/],
  ['kids', 'Діти та підлітки', /дітей|підлітк/i],
  ['it', 'Англійська для IT', /для IT/i],
];
const CERT_DEFS = [
  ['ielts', 'IELTS', /IELTS/],
  ['cambridge', 'Cambridge (FCE, CAE, CPE)', /FCE|CAE|САЕ|CPE|СРЕ/],
  ['teaching', 'Викладацькі (TESOL, CELTA, TKT)', /TESOL|CELTA|TKT|ESL|British Council/],
];
const EXP_DEFS = [['lt5', 'До 5 років'], ['5to10', '5–10 років'], ['gt10', 'Понад 10 років']];
const LEVEL_NAMES = ['B2', 'C1', 'C2'];

export function teacherFacets(t) {
  const progs = t.programs.join(' | ');
  const cert = t.info['Сертифікат'] || '';
  const since = Number((String(t.info['Досвід'] || '').match(/(\d{4})/) || [])[1]);
  const years = since ? new Date().getFullYear() - since : null;
  return {
    gender: MALE.has(t.slug) ? 'm' : 'f',
    level: t.level,
    skills: SKILL_DEFS.filter(([, , re]) => re.test(progs)).map(([k]) => k),
    certs: CERT_DEFS.filter(([, , re]) => re.test(cert)).map(([k]) => k),
    exp: years === null ? '' : years < 5 ? 'lt5' : years < 10 ? '5to10' : 'gt10',
    name: t.name.toLowerCase(),
  };
}

export const teacherDataAttrs = (t) => {
  const f = teacherFacets(t);
  return `data-name="${esc(f.name)}" data-gender="${f.gender}" data-level="${esc(f.level || '')}" data-skills="${f.skills.join(' ')}" data-certs="${f.certs.join(' ')}" data-exp="${f.exp}"`;
};

export function teacherFilters(list = TEACHERS) {
  const facets = list.map(teacherFacets);
  const count = (fn) => facets.filter(fn).length;
  const chip = (group, value, label, n) => n ? `<label class="tf-chip"><input type="checkbox" name="${group}" value="${value}" data-tf-input><span>${esc(label)}<em>${n}</em></span></label>` : '';
  const group = (title, group, items, cls = '') => {
    const chips = items.join('');
    return chips ? `<fieldset class="tf-group${cls ? ' ' + cls : ''}"><legend>${title}</legend><div class="tf-chips">${chips}</div></fieldset>` : '';
  };
  const groups = [
    group('Рівень англійської', 'level', LEVEL_NAMES.map((l) => chip('level', l, l, count((f) => f.level === l)))),
    group('Хто викладає', 'gender', [chip('gender', 'f', 'Викладачки', count((f) => f.gender === 'f')), chip('gender', 'm', 'Викладачі', count((f) => f.gender === 'm'))]),
    group('Досвід викладання', 'exp', EXP_DEFS.map(([k, label]) => chip('exp', k, label, count((f) => f.exp === k)))),
    group('Напрям', 'skills', SKILL_DEFS.map(([k, label]) => chip('skills', k, label, count((f) => f.skills.includes(k)))), 'tf-group--wide'),
    group('Сертифікат', 'certs', CERT_DEFS.map(([k, label]) => chip('certs', k, label, count((f) => f.certs.includes(k))))),
  ].join('');
  return `
<section class="tfilters" data-tfilters aria-label="Фільтри викладачів">
  <div class="tfilters__bar">
    <label class="tfilters__search">
      <span class="visually-hidden">Пошук викладача за іменем</span>
      ${icon('search', 'icon icon--sm')}
      <input type="search" placeholder="Знайти за іменем" autocomplete="off" data-tf-search>
    </label>
    <button type="button" class="tfilters__toggle" aria-expanded="false" aria-controls="tf-groups" data-tf-toggle>${icon('filter', 'icon icon--sm')}<span data-tf-toggle-label>Фільтри</span> <span class="tfilters__badge" data-tf-badge hidden>0</span>${icon('chevron-down', 'icon icon--sm tfilters__chev')}</button>
    <button type="button" class="tfilters__reset" data-tf-reset hidden>Скинути</button>
    <p class="tfilters__count" role="status" aria-live="polite"><span data-tf-count>${list.length}</span> із ${list.length} викладачів</p>
  </div>
  <div class="tfilters__groups" id="tf-groups" hidden>${groups}</div>
</section>`;
}

export function teacherCard(t) {
  const f = teacherFacets(t);
  const labels = SKILL_DEFS.filter(([k]) => f.skills.includes(k)).map(([, l]) => l);
  const shown = labels.slice(0, 2);
  const rest = labels.length - shown.length;
  const since = (String(t.info['Досвід'] || '').match(/\d{4}/) || [])[0];
  return `
<li class="tc" ${teacherDataAttrs(t)}>
  <a class="tc__a" href="#${esc(t.slug)}" data-tdetail="${esc(t.slug)}" aria-label="${esc(t.name)}: відкрити профіль викладача">
    ${img(t.img, teacherAlt(t), 96, 96)}
    <span class="tc__txt">
      <span class="tc__name">${esc(t.name)}</span>
      <span class="tc__meta">${t.level ? `<span class="tc__lvl">${esc(t.level)}</span>` : ''}${since ? `<span>викладає з ${since}</span>` : ''}</span>
      ${shown.length ? `<span class="tc__tags">${shown.map((x) => `<span>${esc(x)}</span>`).join('')}${rest > 0 ? `<span class="more">+${rest}</span>` : ''}</span>` : ''}
    </span>
    ${icon('arrow-right', 'icon icon--sm tc__go')}
  </a>
</li>`;
}

export function teacherDialog() {
  return `
<dialog class="modal tdialog" data-tdialog aria-label="Профіль викладача">
  <div class="modal__panel">
    <button type="button" class="modal__close" data-tdialog-close aria-label="Закрити">${icon('close')}</button>
    <div data-tdialog-body></div>
  </div>
</dialog>`;
}

export function teacherEmpty() {
  return `
<div class="tfilters__empty" data-tf-empty hidden>
  <p class="tfilters__empty-title">За цими фільтрами нікого не знайдено</p>
  <p>Спробуйте прибрати кілька умов — або залиште заявку, і менеджер сам підбере викладача під ваші цілі.</p>
  <div class="tfilters__empty-actions">
    <button type="button" class="btn btn--ghost" data-tf-reset><span>Скинути фільтри</span></button>
    ${cta('Підібрати викладача', { title: 'Підібрати викладача', source: 'teachers-empty', cls: 'btn--primary' })}
  </div>
</div>`;
}
