// Спільні хелпери шаблонів
import { icon } from './icons.mjs';
import { SITE } from './content.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const money = (n) => n.toLocaleString('uk-UA').replace(/ /g, ' ');
export const img = (src, alt, w, h, extra = '') =>
  `<img src="assets/img/${src}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"${extra ? ' ' + extra : ''}>`;

// Кнопка, що відкриває модальну форму заявки з контекстом.
export const cta = (label, { title = label, source = '', cls = 'btn--primary', note = '', arrow = true, extra = '' } = {}) =>
  `<button type="button" class="btn ${cls}" data-lead="${esc(title)}" data-source="${esc(source)}"${note ? ` data-note="${esc(note)}"` : ''}${extra ? ' ' + extra : ''}>
    <span>${label}</span>${arrow ? `<span class="btn__icon">${icon('arrow-right')}</span>` : ''}
  </button>`;

export const socialLinks = (cls = 'socials') => {
  const items = Object.entries(SITE.social).filter(([, url]) => url);
  if (!items.length) return '';
  const names = { telegram: 'Telegram', youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', linkedin: 'LinkedIn' };
  return `<ul class="${cls}">${items
    .map(([k, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${names[k]}">${icon(k)}</a></li>`)
    .join('')}</ul>`;
};

// Видаляє емодзі та зайві пробіли з тексту джерела.
export const clean = (s = '') => String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
export const stripTags = (h = '') => clean(String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
