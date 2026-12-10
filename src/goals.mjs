import { readdirSync } from 'node:fs';
// «Мета навчання»: сторінки напрямів (професії, іспити, рівні, школярі) з перемикачем між сусідніми напрямами.
// Контент — з чинного сайту englishoffice.ua (src/data/pages/<slug>.json).
export const GOAL_GROUPS = {
  business: {
    parent: 'business.html', parentLabel: 'Бізнес курс', art: 'briefcase',
    title: 'Англійська для вашої професії', source: 'prof',
    items: [
      { slug: 'english-for-it', label: 'ІТ-спеціалісти', crumb: 'Англійська для IT', art: 'laptop' },
      { slug: 'english-for-economists', label: 'Економісти', crumb: 'Англійська для економістів', art: 'chart' },
      { slug: 'english-for-engineers', label: 'Інженери', crumb: 'Англійська для інженерів', art: 'gear' },
      { slug: 'english-for-marketers', label: 'Маркетологи', crumb: 'Англійська для маркетологів', art: 'megaphone' },
      { slug: 'english-for-bankers', label: 'Банкіри', crumb: 'Англійська для банкірів', art: 'bank' },
      { slug: 'english-for-lawyers', label: 'Юристи', crumb: 'Англійська для юристів', art: 'scales' },
    ],
  },
  exams: {
    parent: 'exams.html', parentLabel: 'Іспити', art: 'cap',
    title: 'Підготовка до іспиту', source: 'exam',
    items: [
      { slug: 'exam-ielts', label: 'IELTS', crumb: 'Підготовка до IELTS', art: 'globe' },
      { slug: 'exam-toefl', label: 'TOEFL', crumb: 'Підготовка до TOEFL', art: 'cap' },
      { slug: 'exam-cae', label: 'CAE', crumb: 'Підготовка до CAE', art: 'cert' },
      { slug: 'exam-fce', label: 'FCE', crumb: 'Підготовка до FCE', art: 'board' },
      { slug: 'exam-pet', label: 'PET', crumb: 'Підготовка до PET', art: 'notebook' },
      { slug: 'exam-nmt', label: 'НМТ та ЄВІ', crumb: 'Підготовка до НМТ та ЄВІ', art: 'checklist' },
    ],
  },
  general: {
    parent: 'general.html', parentLabel: 'Загальний курс', art: 'notebook',
    title: 'Програма за вашим рівнем', source: 'level',
    items: [
      { slug: 'english-from-zero', label: 'З нуля', crumb: 'Англійська з нуля', art: 'notebook' },
      { slug: 'english-beginners', label: 'Для початківців', crumb: 'Англійська для початківців', art: 'teacher' },
      { slug: 'english-basic', label: 'Базова', crumb: 'Базова англійська', art: 'board' },
      { slug: 'english-speaking', label: 'Розмовна', crumb: 'Розмовна англійська', art: 'speech' },
      { slug: 'english-with-native', label: 'З носієм', crumb: 'Англійська з носієм', art: 'globe' },
      { slug: 'english-advanced', label: 'Просунута', crumb: 'Просунута англійська', art: 'cap' },
    ],
  },
  kids: {
    parent: 'kids.html', parentLabel: 'Для школярів', art: 'backpack',
    title: 'Мета навчання школяра', source: 'kids',
    items: [
      { slug: 'kids-general', label: 'Підтягнути англійську', crumb: 'Загальна англійська для школярів', art: 'backpack' },
      { slug: 'kids-cambridge', label: 'KET / PET / FCE / CAE', crumb: 'Cambridge для школярів', art: 'cert' },
      { slug: 'kids-ielts', label: 'IELTS', crumb: 'IELTS для школярів', art: 'globe' },
      { slug: 'kids-toefl', label: 'TOEFL', crumb: 'TOEFL для школярів', art: 'cap' },
      { slug: 'kids-nmt', label: 'НМТ', crumb: 'НМТ для школярів', art: 'checklist' },
    ],
  },
  'study-poland': {
    parent: 'study-poland.html', parentLabel: 'Навчання у Польщі', art: 'globe',
    title: 'Навчання у Польщі', source: 'pl',
    items: [
      { slug: 'poland-adults', label: 'Для дорослих', crumb: 'Групи для дорослих', rows: 'groups', art: 'teacher' },
      { slug: 'poland-kids', label: 'Для школярів', crumb: 'Групи для школярів', rows: 'groups', art: 'backpack' },
      { slug: 'poland-cambridge', label: 'Cambridge Exams', crumb: 'Cambridge Exams', art: 'cert' },
      { slug: 'poland-ielts', label: 'IELTS', crumb: 'IELTS', art: 'globe' },
      { slug: 'poland-matura', label: 'Matura', crumb: 'Matura', art: 'cap' },
      { slug: 'poland-egzamin-8', label: 'Egzamin ósmoklasisty', crumb: 'Egzamin ósmoklasisty', art: 'checklist' },
    ],
  },
  'study-europe': {
    parent: 'study-europe.html', parentLabel: 'Навчання у Європі', art: 'globe',
    title: 'Навчання у Європі', source: 'eu',
    items: [
      { slug: 'europe-adults', label: 'Для дорослих', crumb: 'Групи для дорослих', rows: 'groups', art: 'teacher' },
      { slug: 'europe-kids', label: 'Для школярів', crumb: 'Групи для школярів', rows: 'groups', art: 'backpack' },
    ],
  },
  testing: {
    parent: 'testing.html', parentLabel: 'Тестування співробітників', art: 'checklist',
    title: 'Тестування за країною', source: 'testing',
    items: [
      { slug: 'testing', label: 'Україна', crumb: 'Тестування співробітників', own: true },
      { slug: 'poland-testing', label: 'Польща', crumb: 'Тестування у Польщі', kind: 'packages', audience: 'b2b', art: 'checklist' },
      { slug: 'europe-testing', label: 'Європа', crumb: 'Тестування в Європі', kind: 'packages', audience: 'b2b', art: 'checklist' },
    ],
  },
};

// Усі сторінки напрямів: slug → { group, item }
export const GOAL_PAGES = Object.fromEntries(
  Object.entries(GOAL_GROUPS).flatMap(([group, g]) => g.items.filter((item) => !item.own).map((item) => [item.slug, { group, item }])),
);

// Старі адреси englishoffice.ua (включно з варіантами написання) → локальні сторінки.
const ALIASES = {
  'english-for-it': ['angliiskii-dlia-it'],
  'english-for-economists': ['angliiskii-dlia-ekonomistov', 'english-language-course-for-economists'],
  'english-for-engineers': ['angliiskii-dlia-inzhenerov'],
  'english-for-marketers': ['angliiskii-dlia-marketologov'],
  'english-for-bankers': ['angliiskii-dlia-bankirov'],
  'english-for-lawyers': ['angliiskii-dlia-iuristov'],
  'exam-ielts': ['online-course-in-ielts', 'preparation-for-ielts', 'podgotovka-k-ielts'],
  'exam-toefl': ['online-course-in-toefl', 'preparation-for-toefl', 'podgotovka-k-toefl'],
  'exam-cae': ['online-course-in-cae'],
  'exam-fce': ['online-course-in-fce', 'preparation-for-fce'],
  'exam-pet': ['online-course-in-pet'],
  'exam-nmt': ['online-course-in-zno', 'online-course-evi', 'podgotovka-k-vno-ukr-zno-i-yeve-ukr-yevi'],
  'english-from-zero': ['adults-online-for-starter'],
  'english-beginners': ['adults-online-for-elementary'],
  'english-basic': ['adults-online-for-pre-intermediate'],
  'english-speaking': ['adults-online-for-intermediate', 'english-for-intermediate'],
  'english-with-native': ['adults-online-for-upper-intermediate'],
  'english-advanced': ['adults-online-for-advanced'],
  'kids-general': ['general-english-online-for-schoolchildren', 'schoolchildren-online-for-starter', 'schoolchildren-online-for-elementary', 'schoolchildren-online-for-pre-intermediate', 'schoolchildren-online-for-intermediate', 'schoolchildren-online-for-upper-intermediate', 'schoolchildren-online-for-advanced'],
  'kids-cambridge': ['cambridge-english-exam-online-for-schoolchildren', 'online-course-in-ket-for-schoolchildren', 'online-course-in-pet-for-schoolchildren', 'online-course-in-fce-for-schoolchildren', 'online-course-in-cae-for-schoolchildren'],
  'kids-ielts': ['online-course-in-ielts-schoolchildren'],
  'kids-toefl': ['online-course-in-toefl-schoolchildren'],
  'kids-nmt': ['online-course-in-zno-schoolchildren', 'online-course-in-nmt-schoolchildren'],
  'poland-adults': ['adults-online-groups-in-poland'],
  'poland-kids': ['schoolchildren-online-groups-in-poland'],
  'poland-cambridge': ['cambridge-english-exam-online-in-poland'],
  'poland-ielts': ['online-course-ielts-in-poland'],
  'poland-matura': ['online-course-matura-in-poland'],
  'poland-egzamin-8': ['online-course-osmoklasisty-egzamin-in-poland'],
  'europe-adults': ['adults-online-groups-in-europe'],
  'europe-kids': ['schoolchildren-online-groups-in-europe'],
  'poland-testing': ['corporate-employee-testing-poland'],
  'europe-testing': ['corporate-employee-testing-europe'],
};
const ROUTE = new Map(Object.entries(ALIASES).flatMap(([slug, olds]) => [[slug, slug], ...olds.map((o) => [o, slug])]));

// Сторінки-розділи, які вже є на сайті.
const PAGES = { 'intensive-speaking-english-summer-course': 'speaking.html', 'intensive-speaking-english-course-online': 'speaking.html', 'terms-of-service': 'terms.html', 'stoimost-obucheniia': 'pricing.html', 'cost-of-education': 'pricing.html', 'corporate-employee-testing': 'testing.html', 'adults-online-groups': 'general.html', 'schoolchildren-online-groups': 'kids.html', 'ekzameny-po-angliiskomu-iazyku-onlain': 'exams.html' };

// Статті блогу (імпортовані в src/data/blog) → blog-<slug>.html, рубрики → blog.html#<рубрика>.
const BLOG = new Set(readdirSync(new URL('./data/blog/', import.meta.url)).filter((f) => f !== 'index.json').map((f) => f.replace(/\.json$/, '')));
const NEWS_RE = /https?:\/\/(?:www\.)?englishoffice\.ua\/news\/(?:([a-z-]+)\/)?([a-z0-9-]+)?\/?(?=["'\s<#?]|$)/gi;
const BLOG_CATS = ['levels', 'corporate', 'business', 'exams', 'education'];
const news = (m, cat, slug) => {
  if (slug && cat && BLOG.has(slug)) return `blog-${slug}.html`;
  if (slug && !cat && BLOG_CATS.includes(slug)) return `blog.html#${slug}`;
  if (!slug && !cat) return 'blog.html';
  if (cat && !slug) return BLOG_CATS.includes(cat) ? `blog.html#${cat}` : 'blog.html';
  if (slug && !cat && BLOG.has(slug)) return `blog-${slug}.html`;
  return m;
};

const OLD_RE = /https?:\/\/(?:www\.)?englishoffice\.(?:ua|com\.ua(?:\/ua)?)\/([a-z0-9-]+)\/?(?=["'\s<#?]|$)/gi;
const localize = (s) => s.replace(NEWS_RE, news).replace(OLD_RE, (m, p) => (ROUTE.has(p) ? `${ROUTE.get(p)}.html` : PAGES[p] || m));

// Рекурсивно замінює посилання на старий сайт у всіх рядках сторінки.
export function localizeLinks(v) {
  if (typeof v === 'string') return localize(v);
  if (Array.isArray(v)) return v.map(localizeLinks);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localizeLinks(x)]));
  return v;
}
