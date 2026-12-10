// «Мета навчання»: сторінки напрямів (професії, іспити, рівні, школярі) з перемикачем між сусідніми напрямами.
// Контент — з чинного сайту englishoffice.ua (src/data/pages/<slug>.json).
export const GOAL_GROUPS = {
  business: {
    parent: 'business.html', parentLabel: 'Бізнес курс', art: 'briefcase',
    title: 'Англійська для вашої професії', source: 'prof',
    items: [
      { slug: 'english-for-it', label: 'ІТ-спеціалісти', crumb: 'Англійська для IT' },
      { slug: 'english-for-economists', label: 'Економісти', crumb: 'Англійська для економістів' },
      { slug: 'english-for-engineers', label: 'Інженери', crumb: 'Англійська для інженерів' },
      { slug: 'english-for-marketers', label: 'Маркетологи', crumb: 'Англійська для маркетологів' },
      { slug: 'english-for-bankers', label: 'Банкіри', crumb: 'Англійська для банкірів' },
      { slug: 'english-for-lawyers', label: 'Юристи', crumb: 'Англійська для юристів' },
    ],
  },
  exams: {
    parent: 'exams.html', parentLabel: 'Іспити', art: 'cap',
    title: 'Підготовка до іспиту', source: 'exam',
    items: [
      { slug: 'exam-ielts', label: 'IELTS', crumb: 'Підготовка до IELTS' },
      { slug: 'exam-toefl', label: 'TOEFL', crumb: 'Підготовка до TOEFL' },
      { slug: 'exam-cae', label: 'CAE', crumb: 'Підготовка до CAE' },
      { slug: 'exam-fce', label: 'FCE', crumb: 'Підготовка до FCE' },
      { slug: 'exam-pet', label: 'PET', crumb: 'Підготовка до PET' },
      { slug: 'exam-nmt', label: 'НМТ та ЄВІ', crumb: 'Підготовка до НМТ та ЄВІ' },
    ],
  },
  general: {
    parent: 'general.html', parentLabel: 'Загальний курс', art: 'notebook',
    title: 'Програма за вашим рівнем', source: 'level',
    items: [
      { slug: 'english-from-zero', label: 'З нуля', crumb: 'Англійська з нуля' },
      { slug: 'english-beginners', label: 'Для початківців', crumb: 'Англійська для початківців' },
      { slug: 'english-basic', label: 'Базова', crumb: 'Базова англійська' },
      { slug: 'english-speaking', label: 'Розмовна', crumb: 'Розмовна англійська' },
      { slug: 'english-with-native', label: 'З носієм', crumb: 'Англійська з носієм' },
      { slug: 'english-advanced', label: 'Просунута', crumb: 'Просунута англійська' },
    ],
  },
  kids: {
    parent: 'kids.html', parentLabel: 'Для школярів', art: 'backpack',
    title: 'Мета навчання школяра', source: 'kids',
    items: [
      { slug: 'kids-general', label: 'Підтягнути англійську', crumb: 'Загальна англійська для школярів' },
      { slug: 'kids-cambridge', label: 'KET / PET / FCE / CAE', crumb: 'Cambridge для школярів' },
      { slug: 'kids-ielts', label: 'IELTS', crumb: 'IELTS для школярів' },
      { slug: 'kids-toefl', label: 'TOEFL', crumb: 'TOEFL для школярів' },
      { slug: 'kids-nmt', label: 'НМТ', crumb: 'НМТ для школярів' },
    ],
  },
};

// Усі сторінки напрямів: slug → { group, item }
export const GOAL_PAGES = Object.fromEntries(
  Object.entries(GOAL_GROUPS).flatMap(([group, g]) => g.items.map((item) => [item.slug, { group, item }])),
);

// Старі адреси englishoffice.ua (включно з варіантами написання) → локальні сторінки.
const ALIASES = {
  'english-for-it': ['angliiskii-dlia-it'],
  'english-for-economists': ['angliiskii-dlia-ekonomistov', 'english-language-course-for-economists'],
  'english-for-engineers': ['angliiskii-dlia-inzhenerov'],
  'english-for-marketers': ['angliiskii-dlia-marketologov'],
  'english-for-bankers': ['angliiskii-dlia-bankirov'],
  'english-for-lawyers': ['angliiskii-dlia-iuristov'],
  'exam-ielts': ['online-course-in-ielts', 'preparation-for-ielts'],
  'exam-toefl': ['online-course-in-toefl', 'preparation-for-toefl'],
  'exam-cae': ['online-course-in-cae'],
  'exam-fce': ['online-course-in-fce', 'preparation-for-fce'],
  'exam-pet': ['online-course-in-pet'],
  'exam-nmt': ['online-course-in-zno', 'online-course-evi'],
  'english-from-zero': ['adults-online-for-starter'],
  'english-beginners': ['adults-online-for-elementary'],
  'english-basic': ['adults-online-for-pre-intermediate'],
  'english-speaking': ['adults-online-for-intermediate', 'english-for-intermediate'],
  'english-with-native': ['adults-online-for-upper-intermediate'],
  'english-advanced': ['adults-online-for-advanced'],
  'kids-general': ['general-english-online-for-schoolchildren'],
  'kids-cambridge': ['cambridge-english-exam-online-for-schoolchildren', 'online-course-in-ket-for-schoolchildren', 'online-course-in-pet-for-schoolchildren', 'online-course-in-fce-for-schoolchildren', 'online-course-in-cae-for-schoolchildren'],
  'kids-ielts': ['online-course-in-ielts-schoolchildren'],
  'kids-toefl': ['online-course-in-toefl-schoolchildren'],
  'kids-nmt': ['online-course-in-zno-schoolchildren'],
};
const ROUTE = new Map(Object.entries(ALIASES).flatMap(([slug, olds]) => [[slug, slug], ...olds.map((o) => [o, slug])]));

// Сторінки-розділи, які вже є на сайті.
const PAGES = { 'adults-online-groups': 'general.html', 'schoolchildren-online-groups': 'kids.html', 'ekzameny-po-angliiskomu-iazyku-onlain': 'exams.html' };

const OLD_RE = /https?:\/\/(?:www\.)?englishoffice\.ua\/([a-z0-9-]+)\/?(?=["'\s<#?]|$)/gi;
const localize = (s) => s.replace(OLD_RE, (m, p) => (ROUTE.has(p) ? `${ROUTE.get(p)}.html` : PAGES[p] || m));

// Рекурсивно замінює посилання на старий сайт у всіх рядках сторінки.
export function localizeLinks(v) {
  if (typeof v === 'string') return localize(v);
  if (Array.isArray(v)) return v.map(localizeLinks);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localizeLinks(x)]));
  return v;
}
