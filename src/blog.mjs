// Блог: список статей з фільтром за рубриками + окрема сторінка для кожної статті.
// Тексти статей — дослівно з englishoffice.ua/news (tools/import_blog.py → src/data/blog/).
import { readFileSync } from 'node:fs';
import { icon } from './icons.mjs';
import { SITE } from './content.mjs';
import { esc, img, cta, clean, stripTags } from './lib.mjs';
import { layout, leadSection } from './layout.mjs';
import { rich, loadPage } from './sections.mjs';
import { localizeLinks } from './goals.mjs';
import { doodle } from './doodles.mjs';
import { heroInner, crumbsLd, seoTitle, seoDescription } from './inner.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const INDEX = read('./data/blog/index.json');
const POST = (slug) => localizeLinks(read(`./data/blog/${slug}.json`));

export const BLOG_CATS = [
  ['levels', 'Рівні'], ['corporate', 'Корпоратив'], ['business', 'Бізнес'], ['exams', 'Іспити'], ['education', 'Навчання'],
];
const CAT_ART = { levels: 'notebook', corporate: 'briefcase', business: 'chart', exams: 'cap', education: 'speech' };
const isoDate = (d) => { const [dd, mm, yy] = String(d || '').split('.'); return yy ? `${yy}-${mm}-${dd}` : ''; };
const href = (slug) => `blog-${slug}.html`;
const PAGE = 12;

function postCard(p, i, { hidden = false } = {}) {
  return `
      <li class="bpost" data-cat="${esc(p.catSlug)}" data-q="${esc(p.title.toLowerCase())}"${hidden ? ' hidden' : ''}>
        <a class="post" href="${href(p.slug)}">
          ${p.img ? `<span class="post__img">${img(p.img, '', 640, 510)}</span>` : `<span class="post__img post__img--empty">${doodle(CAT_ART[p.catSlug] || 'notebook', { cls: 'post__art' })}</span>`}
          <span class="post__meta">${esc(p.cat)} · <time datetime="${isoDate(p.date)}">${esc(p.date)}</time></span>
          <span class="post__title">${esc(clean(p.title))}</span>
          ${p.text ? `<span class="post__text">${esc(clean(p.text))}</span>` : ''}
        </a>
      </li>`;
}

function blogIndex() {
  const page = loadPage('blog');
  const top = INDEX[0];
  const counts = Object.fromEntries(BLOG_CATS.map(([k]) => [k, INDEX.filter((p) => p.catSlug === k).length]));
  const aside = `
    <a class="post post--hero" href="${href(top.slug)}">${top.img ? img(top.img, '', 640, 510) : ''}<span class="post__meta">${esc(top.cat)} · <time datetime="${isoDate(top.date)}">${esc(top.date)}</time></span><span class="post__title">${esc(clean(top.title))}</span></a>`;
  const html = `
${heroInner({ crumb: 'Блог', eyebrow: 'English Office', title: page.blocks[0].text, lead: `Статті про рівні англійської, підготовку до іспитів, бізнес-англійську та корпоративне навчання. ${INDEX.length} матеріалів від методистів і викладачів.`, source: 'blog', aside })}
<section class="section blog" aria-labelledby="posts-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="posts-title">Усі статті</h2><p class="section-head__aside">Оберіть рубрику або знайдіть статтю за назвою.</p></div>
    <div class="bfilter" data-bfilter>
      <div class="bfilter__cats" role="group" aria-label="Рубрики блогу">
        <button type="button" class="bfilter__btn" data-bcat="" aria-pressed="true">Усі <em>${INDEX.length}</em></button>
        ${BLOG_CATS.map(([k, l]) => `<button type="button" class="bfilter__btn" data-bcat="${k}" aria-pressed="false">${esc(l)} <em>${counts[k]}</em></button>`).join('')}
      </div>
      <label class="tfilters__search bfilter__search">
        <span class="visually-hidden">Пошук статті за назвою</span>
        ${icon('search', 'icon icon--sm')}
        <input type="search" placeholder="Пошук статті" autocomplete="off" data-bsearch>
      </label>
    </div>
    <p class="bfilter__count" role="status" aria-live="polite" data-bstatus></p>
    <ul class="posts" data-bposts>${INDEX.map((p, i) => postCard(p, i)).join('')}</ul>
    <p class="bempty" data-bempty hidden>За цим запитом статей не знайдено. Спробуйте іншу рубрику або слово.</p>
    <div class="bmore"><button type="button" class="btn btn--ghost" data-bmore hidden><span>Показати ще</span>${icon('chevron-down', 'icon icon--sm')}</button></div>
  </div>
</section>
${leadSection({ title: 'Запис на безкоштовний демо-урок', sub: 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.', source: 'blog-lead', id: 'lead' })}`;
  return layout({ path: 'blog.html', title: seoTitle(page.title), description: 'Блог English Office про вивчення англійської: рівні, підготовка до IELTS, TOEFL і Cambridge, бізнес-англійська та корпоративне навчання.', body: html, jsonld: [crumbsLd('blog.html', 'Блог')], audience: 'b2c' });
}

function articleTitle(seo, h1) {
  const base = clean(seo || h1).replace(/\s*[|—–-]\s*(Новини\s*|Блог\s*)?(Школа англійської мови\s*)?English\s?Office.*$/i, '').trim() || clean(h1);
  const len = (t) => esc(t).length;
  if (len(base) <= 50) return `${base} — English Office`;
  if (len(base) <= 64) return base;
  const cut = base.slice(0, 60);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.:;—-]+$/, '') + '…';
}

function articleBody(html) {
  let n = 0;
  const toc = [];
  let h = rich(html)
    .replace(/<h([2-4])>(?:\s|&nbsp;|<br\s*\/?>)*<\/h\1>/g, '')
    .replace(/<h2>([\s\S]*?)<\/h2>/g, (m, t) => { n += 1; toc.push([`s${n}`, stripTags(t).trim()]); return `<h2 id="s${n}">${t}</h2>`; })
    .replace(/<table>/g, (() => { let n = 0; return () => `<div class="table-wrap" tabindex="0" role="region" aria-label="Таблиця ${++n}"><table>`; })()).replace(/<\/table>/g, '</table></div>')
    .replace(/<img ([^>]*?)\/?>/g, (m, a) => `<img ${a.replace(/\s*\/$/, '')} decoding="async">`);
  return { h, toc };
}

function articlePage(meta, i) {
  const p = POST(meta.slug);
  const path = href(p.slug);
  const { h, toc } = articleBody(p.html);
  const words = stripTags(p.html).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 180));
  const title = clean(p.h1 || p.title);
  const same = INDEX.filter((x) => x.catSlug === p.catSlug && x.slug !== p.slug);
  const pos = INDEX.findIndex((x) => x.slug === p.slug);
  const related = [...same.filter((x) => INDEX.indexOf(x) > pos), ...same.filter((x) => INDEX.indexOf(x) < pos).reverse()].slice(0, 3);
  const au = p.author;
  const html = `
<div class="frame frame--inner frame--art">
  <section class="sheet sheet--light page-hero art-hero" aria-labelledby="page-title">
    <div class="container art-hero__grid">
      <div class="art-hero__main">
        <nav class="crumbs" aria-label="Хлібні крихти"><a href="index.html">English Office</a><span aria-hidden="true">/</span><a href="blog.html">Блог</a><span aria-hidden="true">/</span><a href="blog.html#${esc(p.catSlug)}" aria-current="page">${esc(p.cat)}</a></nav>
        <p class="art-meta"><a class="art-meta__cat" href="blog.html#${esc(p.catSlug)}">${esc(p.cat)}</a><time datetime="${isoDate(p.date)}">${esc(p.date)}</time><span>${minutes} хв читання</span></p>
        <h1 class="h1 art-hero__title" id="page-title">${esc(title)}</h1>
        ${au && au.name ? `<div class="art-author">${au.img ? img(au.img, '', 56, 56, 'class="art-author__img"') : ''}<div><p class="art-author__name">${esc(au.name)}</p>${au.role ? `<p class="art-author__role">${esc(au.role)}</p>` : ''}</div></div>` : ''}
      </div>
      <figure class="art-hero__img">${p.img ? img(p.img, title, 640, 510, 'fetchpriority="high"').replace(' loading="lazy"', '') : doodle(CAT_ART[p.catSlug] || 'notebook', { cls: 'art-hero__art' })}</figure>
    </div>
  </section>
</div>
<section class="section art" aria-label="Текст статті">
  <div class="container art__grid">
    <aside class="art__aside">
      ${toc.length > 1 ? `<nav class="art-toc" aria-label="Зміст статті"><p class="art-toc__k">Зміст статті</p><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : ''}
      <div class="art-cta">
        <p class="art-cta__title">Безкоштовний демо-урок</p>
        <p class="art-cta__text">Визначимо рівень англійської та підберемо програму під ваші цілі.</p>
        ${cta('Записатися', { title: 'Запис на демо-урок', source: 'blog-article', note: `Стаття: ${title}`, cls: 'btn--accent btn--block' })}
      </div>
    </aside>
    <div class="art__body article">${h}</div>
  </div>
</section>
${related.length ? `
<section class="section section--tight" aria-labelledby="rel-title">
  <div class="container">
    <div class="section-head section-head--split"><h2 class="h2" id="rel-title">Читайте також</h2><a class="link-more" href="blog.html#${esc(p.catSlug)}">Усі статті рубрики «${esc(p.cat)}» ${icon('arrow-right', 'icon icon--sm')}</a></div>
    <ul class="posts">${related.map((x, k) => postCard(x, k)).join('')}</ul>
  </div>
</section>` : ''}
${leadSection({ title: 'Запис на безкоштовний демо-урок', sub: 'Пройдіть безкоштовне демо-заняття, метою якого є визначення рівня ваших знань та відповідної програми.', source: 'blog-article-lead', id: 'lead' })}`;
  const jsonld = [
    crumbsLd(path, p.cat, { href: 'blog.html', label: 'Блог' }),
    {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title.slice(0, 110), datePublished: isoDate(p.date),
      inLanguage: 'uk', mainEntityOfPage: `${SITE.url}/${path}`,
      ...(p.img ? { image: `${SITE.url}/assets/img/${p.img}` } : {}),
      ...(au && au.name ? { author: { '@type': 'Person', name: au.name } } : {}),
      publisher: { '@type': 'Organization', name: 'English Office' },
    },
  ];
  let desc = seoDescription(p.description || '');
  if (desc.length < 50) desc = seoDescription(`${desc} ${p.text || stripTags(rich(p.html)).slice(0, 190)}`.trim());
  return layout({ path, title: articleTitle(p.seoTitle, title), description: desc, body: html, jsonld, audience: 'b2c' });
}

export function blogPages() {
  const out = { 'blog.html': blogIndex() };
  INDEX.forEach((m, i) => { out[href(m.slug)] = articlePage(m, i); });
  return out;
}
