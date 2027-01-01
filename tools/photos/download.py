#!/usr/bin/env python3
"""Download the matched Wikimedia Commons photos listed in tools/photos/list.json.

Run from anywhere inside a clone of the repo:

    python3 -I tools/photos/download.py            # download what is missing, then rebuild the list
    python3 -I tools/photos/download.py --offline  # only rebuild js/data/photos.js and CREDITS.md

It resizes each photo to 320 px wide into img/p/ID.jpg or img/s/ID.jpg, and rewrites
js/data/photos.js and CREDITS.md after every photo, so stopping at any time leaves the
site consistent. It waits whenever Wikimedia answers 429 (as long as Retry-After says),
and stops once no photo has come through for --max-wait minutes (default 30).
Only public domain, CC0, CC BY and CC BY-SA files are used. Needs Pillow (PIL).

list.json was made from Wikidata (P18) and the Commons file metadata; each entry is
"p:id" or "s:id" -> file name, original URL, Commons page, licence and author.
"""
import argparse, html, io, json, os, re, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
UA = 'pacific-war-atlas-build/1.0 (static site photo credits script)'
OK = re.compile(r'^(public domain|pd\b|pd-|cc0|cc[- ]by(-sa)?[- ]\d(\.\d)?)', re.I)

ap = argparse.ArgumentParser()
ap.add_argument('--offline', action='store_true', help='download nothing; rebuild from the photos already in img/')
ap.add_argument('--max-wait', type=float, default=30, help='stop after this many minutes with no new photo')
ap.add_argument('--gap', type=float, default=10, help='seconds to wait between downloads')
ap.add_argument('--limit', type=int, default=0, help='stop after this many new photos (0 = no limit)')
args = ap.parse_args()

try:
    from PIL import Image
except ImportError:
    if not args.offline:
        sys.exit('Pillow (PIL) is needed to resize photos; nothing was downloaded.')
    Image = None

LIST = json.load(open(os.path.join(HERE, 'list.json'), encoding='utf8'))

# English names for CREDITS.md, from the translation table
TR = {}
for line in open(os.path.join(REPO, 'js/data/en/tr.js'), encoding='utf8'):
    m = re.match(r'\s*"([PS]\.[a-z0-9_]+\.1)"\s*:\s*("(?:[^"\\]|\\.)*")', line)
    if m:
        try: TR[m.group(1)] = json.loads(m.group(2))
        except ValueError: pass

def name(k):
    t, i = k.split(':', 1)
    return TR.get('%s.%s.1' % ({'p': 'P', 's': 'S'}[t], i), i)

def clean(h):
    t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h or ''))).strip()
    t = re.sub(r'(?i);?\s*scanned by.*$', '', t).strip(' ;,')
    if re.match(r'(?i)^(unknown|anonymous)\b', t) and len(t) < 25: t = 'Unknown author'
    h2 = len(t) // 2
    if len(t) % 2 == 1 and t[:h2] == t[h2 + 1:]: t = t[:h2]
    t = re.sub(r'(?i)^official u\.?s\.? navy photograph.*', 'U.S. Navy', t)
    t = re.sub(r'(?i)^(u\.?s\.? navy|united states navy)\b.*', 'U.S. Navy', t)
    t = re.sub(r'(?i)^(u\.?s\.? army|united states army)\b.*', 'U.S. Army', t)
    if t.lower() in ('', 'unknown', 'unknown author', 'author unknown', 'anonymous'): t = 'Unknown author'
    if len(t) > 40: t = t[:38].rstrip(' ,;(') + '…'
    return t

def usable(e):
    lic = (e.get('license') or '').strip()
    if not OK.search(lic) or re.search(r'\bN[CD]\b|fair use|non-free', lic, re.I): return False
    if re.match(r'(?i)^cc', lic) and clean(e.get('artist')) == 'Unknown author': return False
    return True

def path(k):
    t, i = k.split(':', 1)
    return os.path.join(REPO, 'img', t, i + '.jpg')

# most-linked items first, the ones already downloaded before the rest
data = ''.join(open(os.path.join(REPO, 'js/data', x), encoding='utf8').read()
               for x in os.listdir(os.path.join(REPO, 'js/data')) if x.endswith('.js') and x != 'photos.js')
def deg(k):
    t, i = k.split(':', 1)
    return len(re.findall(r'["{|,](?:%s:)?%s\|' % (t, re.escape(i)), data)) + data.count('"%s"' % i)
keys = [k for k in sorted(LIST, key=lambda k: -deg(k)) if usable(LIST[k])]
keys = [k for k in keys if os.path.exists(path(k))] + [k for k in keys if not os.path.exists(path(k))]

def write():
    have = [k for k in sorted(LIST) if usable(LIST[k]) and os.path.exists(path(k))]
    rows = {}
    for k in have:
        e = LIST[k]; t, i = k.split(':', 1)
        w = h = 0
        if Image:
            with Image.open(path(k)) as im: w, h = im.size
        rows[k] = ['img/%s/%s.jpg' % (t, i), w, h, clean(e.get('artist')), e['license'], e['page']]
    with open(os.path.join(REPO, 'js/data/photos.js'), 'w', encoding='utf8') as fh:
        fh.write('// 照片：均来自 Wikimedia Commons，公有领域或自由许可，出处和许可见 CREDITS.md\n'
                 '// "类型:id": [图片, 宽, 高, 作者, 许可, Commons 文件页]；由 tools/photos/download.py 生成\nvar PH = {\n')
        fh.write(',\n'.join('  %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in rows.items()))
        fh.write('\n};\n')
    L = ['# Image credits', '',
         'All photos on the site come from [Wikimedia Commons](https://commons.wikimedia.org/). Each one is in the public domain or under a free licence, as listed below. The site shows them resized to at most 320 pixels wide. Images whose rights were unclear were left out.', '',
         '网站上的照片都来自 Wikimedia Commons，均为公有领域或自由许可，逐张列在下面。网站使用的是缩小到 320 像素宽的版本。权利不明的图片没有收录。', '',
         '| Subject | File | Author | Licence |', '|---|---|---|---|']
    for k in sorted(rows, key=lambda k: (k[0], name(k))):
        e = LIST[k]; v = rows[k]
        lic = '[%s](%s)' % (e['license'], e['licenseurl']) if e.get('licenseurl') else e['license']
        L.append('| %s (`%s`) | [%s](%s) | %s | %s |' % (name(k), v[0], e['file'].replace('|', '\\|'), e['page'], v[3].replace('|', '\\|'), lic))
    open(os.path.join(REPO, 'CREDITS.md'), 'w', encoding='utf8').write('\n'.join(L) + '\n')
    return len(rows)

n = write()
todo = [k for k in keys if not os.path.exists(path(k))]
print('photos on the site:', n, '| still to download:', len(todo), flush=True)
if args.offline or not todo: sys.exit(0)

Image.MAX_IMAGE_PIXELS = 300_000_000
last_ok, got = time.time(), 0
for k in todo:
    e = LIST[k]
    while True:
        if time.time() - last_ok > args.max_wait * 60:
            print('no new photo for %d minutes, stopping' % args.max_wait, flush=True)
            print('photos on the site:', write(), '| still to download:', len([x for x in keys if not os.path.exists(path(x))]))
            sys.exit(0)
        try:
            r = urllib.request.urlopen(urllib.request.Request(e['url'], headers={'User-Agent': UA}), timeout=120)
            raw = r.read(40_000_001)
            break
        except urllib.error.HTTPError as err:
            if err.code == 429:
                wait = int(err.headers.get('retry-after') or 60)
                print('429 on', k, '- waiting', wait, 's', flush=True)
                time.sleep(min(wait + 3, max(5, args.max_wait * 60 - (time.time() - last_ok) + 1)))
                continue
            print('skip', k, err, flush=True); raw = None; break
        except Exception as err:
            print('skip', k, err, flush=True); raw = None; break
    if not raw or len(raw) > 40_000_000: continue
    try:
        im = Image.open(io.BytesIO(raw)); im.seek(0); im = im.convert('RGB')
        if im.width > 320: im = im.resize((320, round(im.height * 320 / im.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(path(k)), exist_ok=True)
        im.save(path(k), 'JPEG', quality=80, optimize=True, progressive=True)
    except Exception as err:
        print('skip', k, err, flush=True); continue
    got += 1; last_ok = time.time()
    print('ok', k, '(%d on the site)' % write(), flush=True)
    if args.limit and got >= args.limit: break
    time.sleep(args.gap)
print('photos on the site:', write(), '| still to download:', len([x for x in keys if not os.path.exists(path(x))]))
