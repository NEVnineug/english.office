"""Convert englishoffice.ua CMS pages into typed JSON blocks (verbatim text)."""
import sys, re, json, copy
from bs4 import BeautifulSoup, NavigableString, Tag, Comment

ROUTES = {
    '/': 'index.html', '/corporate-english-online/': 'index.html', '/corporate-english/': 'index.html',
    '/corporate-english-online-poland/': 'poland.html', '/corporate-english-online-europe/': 'europe.html',
    '/corporate-employee-testing/': 'testing.html', '/corporate-english-trainings/': 'trainings.html',
    '/intensive-speaking-english-course-online/': 'speaking.html',
    '/english-language-exams-online/': 'exams.html', '/exams-in-english/': 'exams.html',
    '/biznes-kurs-onlain/': 'business.html', '/business-english/': 'business.html',
    '/general-english-online/': 'general.html', '/general-english/': 'general.html',
    '/online-for-schoolchildren/': 'kids.html', '/tests/': 'english-test.html',
    '/cost-of-education/': 'pricing.html', '/pay/': 'payment.html', '/terms-of-service/': 'terms.html',
    '/about-us/': 'about.html', '/online-in-poland/': 'study-poland.html', '/online-in-europe/': 'study-europe.html',
    '/gift/': 'gift.html', '/news/': 'blog.html', '/teachers/': 'teachers.html',
}
ORIGIN = 'https://englishoffice.ua'

def cf_decode(hexs):
    k = int(hexs[:2], 16)
    return ''.join(chr(int(hexs[i:i + 2], 16) ^ k) for i in range(2, len(hexs), 2))

def route(href):
    if not href: return None
    h = href.strip()
    if h.startswith('/cdn-cgi/l/email-protection'):
        hx = h.split('#', 1)[1] if '#' in h else ''
        return 'mailto:' + cf_decode(hx) if hx else None
    if h.startswith('tel:'): return 'tel:' + re.sub(r'[^\d+]', '', h[4:])
    if h.startswith('http://t.me') : h = 'https://' + h[len('http://'):]
    m = re.match(r'https?://(www\.)?englishoffice\.ua(/.*)?$', h)
    if m: h = m.group(2) or '/'
    if h.startswith('/'):
        path, _, frag = h.partition('#')
        if not path.endswith('/') and '.' not in path.split('/')[-1]: path += '/'
        if path in ROUTES:
            r = ROUTES[path]
            if frag and 'contacts' in frag: r = 'contacts.html'
            return r
        return ORIGIN + h
    return h

ALLOWED = {'p', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'a', 'h3', 'h4', 'br', 'table', 'tr', 'td', 'th', 'tbody', 'thead'}

def clean_html(el):
    """Return sanitized inner HTML of el."""
    el = copy.copy(el)
    for sp in el.select('[data-cfemail]'):
        sp.replace_with(cf_decode(sp['data-cfemail']))
    for bad in el.find_all(['style', 'script', 'svg', 'img', 'iframe', 'button', 'form', 'input']):
        bad.decompose()
    for c in el.find_all(string=lambda s: isinstance(s, Comment)): c.extract()
    for t in el.find_all(True):
        if t.name in ('h2', 'h5', 'h6'): t.name = 'h3'
        if t.name == 'h1': t.name = 'h3'
        if t.name not in ALLOWED:
            t.unwrap(); continue
        attrs = {}
        if t.name == 'a':
            r = route(t.get('href'))
            if r: attrs['href'] = r
        t.attrs = attrs
    html = el.decode_contents()
    html = html.replace('\xa0', ' ')
    html = re.sub(r'\s+', ' ', html)
    html = re.sub(r'<p>\s*(<br/?>\s*)*</p>', '', html)
    html = re.sub(r'(<br/?>\s*){2,}', '<br/>', html)
    html = re.sub(r'<(strong|b|em|i)>\s*</\1>', '', html)
    return html.strip()

T = lambda e: re.sub(r'\s+', ' ', e.get_text(' ', strip=True)).replace('\xa0', ' ').strip() if e else None

def prices(sec):
    def card(li):
        g = lambda c: T(li.select_one('.price_block__' + c))
        tot = g('price_total') or ''
        tot = re.sub(r'^Вартість пакету:\s*', '', tot).replace('Вибрати', '').strip()
        d = {'lessons': g('price_lesson_count'), 'students': g('price_students_quantity'),
             'old': g('price_old'), 'price': g('price_new') or g('price_amount'), 'cur': g('price_currency'),
             'time': g('price_time'), 'total': tot, 'discount': g('price_discount'),
             'badge': g('price_description_top'), 'bonus': g('price_description_bottom'),
             'popular': 'price_block__price_card--modifier' in (li.get('class') or [])}
        if d['price'] and d['old'] and d['price'].startswith(d['old']):
            d['price'] = d['price'][len(d['old']):].strip()
        return {k: v for k, v in d.items() if v not in (None, '', False)}
    blk = {'title': T(sec.select_one('.price_block__title')), 'teachers': []}
    labels = [T(a.select_one('.price_block__tabs_full_desktop')) or T(a) for a in sec.select('.price_block__tabs_link')]
    for i, pane in enumerate(sec.select('.price_block__pane')):
        tg = [T(x) for x in pane.select('.price_block__toggle_label')]
        progs = []
        for j, sc in enumerate(pane.select('.price_block__sub_content')):
            sp = sc.select_one('.price_block__sub_pane')  # further sub panes are duplicates
            tabs = [T(a) for a in sp.select('.price_block__inner_tabs_link')]
            fmts = []
            for k, p in enumerate(sp.select('.price_block__inner_pane')):
                fmts.append({'format': tabs[k] if k < len(tabs) else None,
                             'cards': [card(li) for li in p.select('.price_block__price_card')]})
            progs.append({'program': tg[j] if j < len(tg) else None, 'formats': fmts})
        blk['teachers'].append({'teacher': labels[i] if i < len(labels) else None, 'programs': progs})
    return blk

def teacher(card):
    """Parse one teacher card (in teachers-block)."""
    g = lambda sel: card.select_one(sel)
    d = {}
    name = card.select_one('[class*="name"]')
    d['name'] = T(name)
    img = card.select_one('img[class*="photo"], img[alt="teacher photo"]')
    if img: d['photo'] = img.get('data-src') or img.get('src')
    return d

def convert(path):
    s = BeautifulSoup(open(path, encoding='utf-8').read(), 'lxml')
    for sp in s.select('[data-cfemail]'):
        sp.replace_with(cf_decode(sp['data-cfemail']))
    main = s.find('main')
    out = {'title': T(s.title), 'description': (s.find('meta', attrs={'name': 'description'}) or {}).get('content'),
           'blocks': []}
    bc = main.select('.breadcrumbs a, .breadcrumb a, [class*="breadcrumb"] li')
    out['breadcrumbs'] = [T(b) for b in bc][:5]
    typ = main.find(class_='typography')
    B = out['blocks']
    for el in typ.find_all(recursive=False):
        cls = el.get('class') or []
        c = cls[0] if cls else el.name
        if el.name in ('h1', 'h2'):
            B.append({'type': 'h', 'level': int(el.name[1]), 'text': T(el)})
        elif c == 'heading-with-subtitle':
            h = el.find(['h1', 'h2'])
            B.append({'type': 'h', 'level': int(h.name[1]) if h else 1, 'text': T(h or el)})
        elif c == 'heading__subtitle':
            B.append({'type': 'sub', 'text': T(el)})
        elif c == 'long_text':
            B.append({'type': 'text', 'html': clean_html(el)})
        elif c == 'ads':
            B.append({'type': 'ads', 'title': T(el.select_one('.ads__content_main_title')),
                      'desc': T(el.select_one('.ads__content_main_description')),
                      'until': T(el.select_one('.ads__content_main_time'))})
        elif c == 'custom_tabs':
            links = [{'href': route(a.get('href')), 'text': T(a)} for a in el.select('nav.custom_tabs__nav a')]
            panes = []
            navl = el.select('.custom_tabs__nav_left .custom_tabs__link')
            for k, p in enumerate(el.select('.custom_tabs__tab')):
                panes.append({'title': T(navl[k]) if k < len(navl) else None, 'html': clean_html(p)})
            h = el.find('h2')
            B.append({'type': 'tabs', 'heading': T(h), 'links': links, 'panes': panes})
        elif c == 'custom_list':
            items = []
            for li in el.select('.custom_list__item'):
                tx = li.select_one('.custom_list__text')
                items.append({'title': T(li.select_one('.custom_list__title')), 'html': clean_html(tx) if tx else ''})
            B.append({'type': 'list', 'items': items})
        elif c == 'why_english':
            B.append({'type': 'why', 'items': [clean_html(p) for p in el.select('.why_english__text')]})
        elif c == 'aim':
            tabs = []
            labels = [T(a) for a in el.select('.aim__nav__list__link')]
            for k, pane in enumerate(el.select('.aim__tab .tab-pane')):
                cont = copy.copy(pane)
                link = pane.select_one('.aim__tab__content__footer a[href]')
                footer = cont.select_one('.aim__tab__content__footer')
                if footer: footer.decompose()
                tabs.append({'label': labels[k] if k < len(labels) else None, 'html': clean_html(cont),
                             'more': route(link.get('href')) if link else None})
            B.append({'type': 'aim', 'heading': T(el.find('h2')), 'tabs': tabs})
        elif c == 'trust_us':
            items = [{'n': f.select_one('[data-final]').get('data-final') if f.select_one('[data-final]') else None,
                      'label': T(f.select_one('.trust_us__feature_description'))}
                     for f in el.select('.trust_us__feature')]
            B.append({'type': 'stats', 'items': items})
        elif c == 'price_block':
            B.append({'type': 'price', 'data': prices(el)})
        elif c == 'teachers-block':
            names = [T(a) for a in el.select('a[href*="/teachers/"]')]
            hrefs = [a.get('href') for a in el.select('a[href*="/teachers/"]')]
            h = el.find('h2')
            B.append({'type': 'teachers', 'heading': T(h), 'slugs': [x.strip('/').split('/')[-1] for x in hrefs], 'names': names})
        elif c == 'faq':
            items = []
            for it in el.select('.faq__item'):
                items.append({'q': T(it.select_one('.faq__item_title')), 'html': clean_html(it.select_one('.faq__item_description'))})
            B.append({'type': 'faq', 'items': items})
        elif c == 'clients':
            items = []
            names = [T(n) for n in el.select('.clients__nav_item')]
            for k, it in enumerate(el.select('.clients__slider_item')):
                im = it.select_one('.clients__slider_short_img img') or it.select_one('.clients__slider_short_img')
                src = None
                if im is not None:
                    src = im.get('data-src') or im.get('src')
                    if not src:
                        m = re.search(r"url\(([^)]+)\)", im.get('style', ''))
                        src = m.group(1).strip('\'"') if m else None
                items.append({'name': names[k] if k < len(names) else None, 'logo': src,
                              'about': clean_html(it.select_one('.clients__slider_short_desc')),
                              'title': T(it.select_one('.clients__slider_testimonial_company_name')),
                              'html': clean_html(it.select_one('.clients__slider_testimonial_content'))})
            B.append({'type': 'cases', 'items': items})
        elif c == 'feedback':
            items = []
            for fb in el.select('.feedback_block'):
                fr = fb.find('iframe')
                items.append({'title': T(fb.select_one('.feedback_block__title')), 'text': T(fb.select_one('.feedback_block__text')),
                              'src': (fr.get('data-src') or fr.get('src')) if fr else None})
            B.append({'type': 'videos', 'items': items})
        elif c == 'exam_types':
            tabs = []
            imgs = [a.select_one('img') for a in el.select('.exam_types__link')]
            for k, tab in enumerate(el.select('.exam_types__tab')):
                im = imgs[k] if k < len(imgs) else None
                tabs.append({'img': (im.get('data-src') or im.get('src')) if im else None, 'alt': im.get('alt') if im else None,
                             'html': clean_html(tab)})
            B.append({'type': 'exam_types', 'heading': T(el.find('h2')), 'tabs': tabs})
        elif c == 'row':
            imgs = [i.get('data-src') or i.get('src') for i in el.find_all('img')]
            B.append({'type': 'row', 'html': clean_html(el), 'imgs': imgs})
        elif c == 'collapse_block':
            title = T(el.select_one('.collapse_block__title, [class*="collapse_block__head"]'))
            pb = el.select_one('section.price_block')
            B.append({'type': 'collapse', 'title': title, 'price': prices(pb) if pb else None})
        elif c == 'button':
            B.append({'type': 'button', 'text': T(el), 'href': route(el.get('href'))})
        elif c == 'news_list':
            items = []
            for it in el.select('a.news_list__item'):
                im = it.find('img')
                items.append({'title': T(it.select_one('.news__title--main')), 'href': route(it.get('href')),
                              'cat': T(it.select_one('.article_meta__category')),
                              'date': T(it.select_one('.article_meta__date')), 'img': (im.get('data-src') or im.get('src')) if im else None,
                              'text': T(it.select_one('.news__text'))})
            B.append({'type': 'news', 'items': items})
        elif c == 'article_categories':
            B.append({'type': 'cats', 'items': [{'text': T(a), 'href': route(a.get('href'))} for a in el.find_all('a')]})
        elif c in ('form', 'course_form', 'page_content__modal_button', 'description__show_more', 'hr'):
            continue
        else:
            B.append({'type': 'raw', 'cls': c, 'html': clean_html(el)})
    return out

if __name__ == '__main__':
    print(json.dumps(convert(sys.argv[1]), ensure_ascii=False, indent=1))
