"""Імпорт блогу englishoffice.ua/news у src/data/blog/*.json (дослівний текст статей).

Використання:  python3 tools/import_blog.py <cache_dir>
  - сирі HTML кешуються в <cache_dir>, повторний запуск не перезавантажує сторінки;
  - прев'ю статей і фото авторів зберігаються у src/assets/img/blog/ (webp, 640 px);
  - зображення всередині тексту статей лишаються посиланнями на englishoffice.ua/uploads.
"""
import sys, re, json, os, copy, hashlib, subprocess, io
from concurrent.futures import ThreadPoolExecutor
from bs4 import BeautifulSoup, Comment
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from import_from_site import route, cf_decode, T  # noqa: E402

ORIGIN = 'https://englishoffice.ua'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'src', 'data', 'blog')
IMG = os.path.join(ROOT, 'src', 'assets', 'img', 'blog')
CATS = {'levels': 'Рівні', 'corporate': 'Корпоратив', 'business': 'Бізнес', 'exams': 'Іспити', 'education': 'Навчання'}
NEWS_RE = re.compile(r'^/news/([a-z-]+)/([a-z0-9-]+)/?$')
CAT_RE = re.compile(r'^/news/([a-z-]+)/?$')


def fetch(url, cache):
    key = os.path.join(cache, hashlib.md5(url.encode()).hexdigest())
    if os.path.exists(key):
        return open(key, 'rb').read()
    out = subprocess.run(['curl', '-sL', '--max-time', '60', '-b', 'currency=UAH', url], capture_output=True).stdout
    if out:
        open(key, 'wb').write(out)
    return out


def local_href(href):
    if not href:
        return None
    h = re.sub(r'^https?://(www\.)?englishoffice\.ua', '', href.strip())
    m = NEWS_RE.match(h.split('#')[0])
    if m:
        return f'blog-{m.group(2)}.html'
    m = CAT_RE.match(h.split('#')[0])
    if m:
        return f'blog.html#{m.group(1)}' if m.group(1) in CATS else 'blog.html'
    if h.split('#')[0] in ('/news/', '/news'):
        return 'blog.html'
    return route(href)


KEEP = {'p', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'a', 'h2', 'h3', 'h4', 'br', 'table', 'thead', 'tbody',
        'tr', 'td', 'th', 'img', 'blockquote', 'code', 'figure', 'figcaption'}


def clean_article(el):
    el = copy.copy(el)
    for sp in el.select('[data-cfemail]'):
        sp.replace_with(cf_decode(sp['data-cfemail']))
    for bad in el.find_all(['style', 'script', 'svg', 'iframe', 'button', 'form', 'input', 'noscript']):
        bad.decompose()
    for c in el.find_all(string=lambda s: isinstance(s, Comment)):
        c.extract()
    for t in el.find_all(True):
        if t.name in ('h5', 'h6'):
            t.name = 'h4'
        if t.name == 'h1':
            t.name = 'h2'
        if t.name not in KEEP:
            t.unwrap()
            continue
        attrs = {}
        if t.name == 'a':
            r = local_href(t.get('href'))
            if r:
                attrs['href'] = r
        elif t.name == 'img':
            src = t.get('data-src') or t.get('src') or ''
            if not src:
                t.decompose()
                continue
            attrs = {'src': src if src.startswith('http') else ORIGIN + src, 'alt': t.get('alt') or '', 'loading': 'lazy'}
        elif t.name in ('td', 'th'):
            for k in ('colspan', 'rowspan'):
                if t.get(k):
                    attrs[k] = t.get(k)
        t.attrs = attrs
    html = el.decode_contents().replace('\xa0', ' ')
    html = re.sub(r'\s+', ' ', html)
    html = re.sub(r'<p>\s*(<br/?>\s*)*</p>', '', html)
    html = re.sub(r'<(strong|b|em|i)>\s*</\1>', '', html)
    return html.strip()


def save_img(url, dest, cache, width=640):
    if os.path.exists(dest):
        return True
    raw = fetch(url, cache)
    try:
        im = Image.open(io.BytesIO(raw)).convert('RGB')
    except Exception:
        return False
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=72, method=6)
    return True


def list_items(cache):
    items, page = [], 1
    while True:
        url = f'{ORIGIN}/news/' + (f'page/{page}/' if page > 1 else '')
        s = BeautifulSoup(fetch(url, cache), 'html.parser')
        found = s.select('a.news_list__item')
        if not found:
            break
        for it in found:
            href = re.sub(r'^https?://(www\.)?englishoffice\.ua', '', it.get('href'))
            m = NEWS_RE.match(href)
            if not m:
                continue
            im = it.find('img')
            items.append({'slug': m.group(2), 'catSlug': m.group(1), 'url': ORIGIN + href,
                          'title': T(it.select_one('.news__title--main')), 'cat': T(it.select_one('.article_meta__category')),
                          'date': T(it.select_one('.article_meta__date')), 'text': T(it.select_one('.news__text')),
                          'preview': (im.get('data-src') or im.get('src')) if im else None})
        page += 1
    seen, uniq = set(), []
    for i in items:
        if i['slug'] not in seen:
            seen.add(i['slug'])
            uniq.append(i)
    return uniq


def article(item, cache):
    s = BeautifulSoup(fetch(item['url'], cache), 'html.parser')
    a = s.select_one('article.news')
    if not a:
        return None
    body = a.select_one('.news_one__text')
    author = a.select_one('.author')
    au = None
    if author:
        spans = author.select('.author__name span')
        role = [p for p in author.find_all('p') if 'author__name' not in (p.get('class') or [])]
        aimg = author.find('img')
        au = {'name': T(spans[-1]) if spans else T(author.select_one('.author__name')),
              'role': T(role[0]) if role else '', 'src': (aimg.get('src') if aimg else None)}
    hero = None
    for im in a.find_all('img', recursive=False):
        hero = im.get('data-src') or im.get('src')
    desc = s.find('meta', attrs={'name': 'description'})
    return {**item, 'h1': T(a.find('h1')) or item['title'], 'description': desc.get('content') if desc else '',
            'seoTitle': T(s.find('title')), 'author': au, 'hero': hero, 'html': clean_article(body) if body else ''}


def main():
    cache = sys.argv[1]
    os.makedirs(cache, exist_ok=True)
    os.makedirs(DATA, exist_ok=True)
    os.makedirs(os.path.join(IMG, 'p'), exist_ok=True)
    os.makedirs(os.path.join(IMG, 'authors'), exist_ok=True)
    items = list_items(cache)
    print('articles in list:', len(items), file=sys.stderr)
    with ThreadPoolExecutor(6) as ex:
        posts = [p for p in ex.map(lambda i: article(i, cache), items) if p]

    def imgs(p):
        src = p.get('preview') or p.get('hero')
        if src:
            url = src if src.startswith('http') else ORIGIN + src
            p['img'] = f'blog/p/{p["slug"]}.webp' if save_img(url, os.path.join(IMG, 'p', p['slug'] + '.webp'), cache) else None
        if p.get('author') and p['author'].get('src'):
            src = p['author']['src']
            name = hashlib.md5(src.encode()).hexdigest()[:10] + '.webp'
            url = src if src.startswith('http') else ORIGIN + src
            p['author']['img'] = f'blog/authors/{name}' if save_img(url, os.path.join(IMG, 'authors', name), cache, 160) else None
            del p['author']['src']
        for k in ('preview', 'hero', 'url'):
            p.pop(k, None)
        return p

    with ThreadPoolExecutor(6) as ex:
        posts = list(ex.map(imgs, posts))
    for p in posts:
        json.dump(p, open(os.path.join(DATA, p['slug'] + '.json'), 'w'), ensure_ascii=False, indent=0)
    index = [{k: p.get(k) for k in ('slug', 'catSlug', 'cat', 'date', 'title', 'text', 'img')} for p in posts]
    json.dump(index, open(os.path.join(DATA, 'index.json'), 'w'), ensure_ascii=False, indent=1)
    print('saved', len(posts), file=sys.stderr)


if __name__ == '__main__':
    main()
