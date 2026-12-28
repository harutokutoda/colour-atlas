#!/usr/bin/env python3
"""Build the static site into dist/.

    python3 build.py https://USER.github.io/REPO/

The address is needed for the sitemap and social preview images. Without it, both are skipped.
Preview images also need Playwright (pip install playwright && playwright install chromium).
"""
import html, json, pathlib, shutil, sys, hashlib

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / 'dist'
BASE = sys.argv[1].rstrip('/') + '/' if len(sys.argv) > 1 else ''
FILES = ['styles.css', 'data.js', 'experts.js', 'app.js', 'tools.js', 'studio.js', 'THIRD-PARTY-LICENSES.txt']
DESC = 'Search, save and export colour palettes, including Sanzo Wada and Cynthia Brewer combinations, with a generator, contrast checker and preview studio.'
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4'%3E%3Cpath fill='%23A44A3F' d='M0 0h2v2H0z'/%3E%3Cpath fill='%23E8A33D' d='M2 0h2v2H2z'/%3E%3Cpath fill='%232743A6' d='M0 2h2v2H0z'/%3E%3Cpath fill='%2352B788' d='M2 2h2v2H2z'/%3E%3C/svg%3E"
e = html.escape


def slug(name):
    out = ''.join(c if c.isascii() and c.isalnum() else ' ' for c in name.lower())
    return '-'.join(out.split())


def head(title, desc, path, image):
    tags = [f'<title>{e(title)}</title>', f'<meta name="description" content="{e(desc)}">',
            f'<meta property="og:title" content="{e(title)}">', f'<meta property="og:description" content="{e(desc)}">',
            '<meta property="og:type" content="website">', f'<link rel="icon" href="{ICON}">']
    if BASE:
        tags += [f'<link rel="canonical" href="{BASE}{path}">', f'<meta property="og:url" content="{BASE}{path}">',
                 f'<meta property="og:image" content="{BASE}{image}">', '<meta name="twitter:card" content="summary_large_image">']
    return ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="theme-color" content="#f3f4f2" media="(prefers-color-scheme: light)">\n<meta name="theme-color" content="#101514" media="(prefers-color-scheme: dark)">\n' + '\n'.join(tags) + '\n')


def card(colors, name):
    bands = ''.join(f'<div style="flex:1;background:{c}"></div>' for c in colors)
    return (f'<body style="margin:0;width:1200px;height:630px;display:flex;flex-direction:column;background:#fff;font-family:Georgia,serif;color:#17201f">'
            f'<div style="display:flex;height:470px">{bands}</div><div style="padding:30px 56px"><div style="font-size:58px">{e(name)}</div>'
            f'<div style="font:26px sans-serif;color:#5a6664">Colour Atlas</div></div></body>')


raw = (ROOT / 'data.js').read_text().split('const RAW=`')[1].split('`;')[0]
palettes = []
for line in raw.split('\n'):
    name, colors, _cats, _moods, desc = line.split('|')
    palettes.append((slug(name), name, ['#' + c for c in colors.split(',')], desc))
experts = json.loads((ROOT / 'experts.js').read_text().split('const EXPERT=')[1].rstrip().rstrip(';'))
palettes += [(o['id'], o['name'], o['colors'], o['description'] + ' Source: ' + o['source']) for o in experts]

shutil.rmtree(OUT, ignore_errors=True)
(OUT / 'og').mkdir(parents=True)
for f in FILES:
    shutil.copy(ROOT / f, OUT / f)

# home page: reuse the app markup, with a real document head
source = (ROOT / 'index.html').read_text()
body = source[source.index('<header>'):]
fonts = next(l for l in source.splitlines() if 'fonts.googleapis.com' in l)
reset = '<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}:root{padding-block:env(safe-area-inset-top,0px) env(safe-area-inset-bottom,0px)}</style>'
home = (head('Colour Atlas: a world of colour, one palette at a time', DESC, '', 'og/home.png')
        + f'{fonts}\n{reset}\n<link rel="stylesheet" href="styles.css">\n</head>\n<body>\n'
        + body.replace('<script src="data.js">', '<script>window.ATLAS_SITE=true</script>\n<script src="data.js">')
        + "<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script>\n</body>\n</html>\n")
(OUT / 'index.html').write_text(home)

# one crawlable page per palette
for pid, name, colors, desc in palettes:
    d = OUT / 'p' / pid
    d.mkdir(parents=True)
    swatches = ''.join(f'<li><span style="background:{c}"></span>{c}</li>' for c in colors)
    (d / 'index.html').write_text(
        head(f'{name} colour palette · Colour Atlas', f'{desc} {", ".join(colors)}', f'p/{pid}/', f'og/{pid}.png')
        + '<style>body{font:16px/1.6 system-ui,sans-serif;max-width:640px;margin:auto;padding:24px}ul{list-style:none;padding:0}li{display:flex;gap:12px;align-items:center;margin:8px 0}li span{width:72px;height:44px;border-radius:4px;border:1px solid #8884}</style>\n'
        + f'</head>\n<body>\n<p><a href="../../">Colour Atlas</a></p>\n<h1>{e(name)}</h1>\n<p>{e(desc)}</p>\n<ul>{swatches}</ul>\n'
        + f'<p><a href="../../#p-{pid}">Open this palette with export tools</a></p>\n'
        + f'<script>location.replace("../../#p-{pid}")</script>\n</body>\n</html>\n')

(OUT / '404.html').write_text(head('Page not found · Colour Atlas', DESC, '404.html', 'og/home.png')
    + f'</head>\n<body style="font:16px system-ui;padding:24px"><h1>Page not found</h1><p><a href="{BASE or "./"}">Go to Colour Atlas</a></p></body></html>\n')

# offline support: network first, cached copy when offline
assets = ['./', 'index.html'] + FILES
version = hashlib.sha1(b''.join((OUT / f).read_bytes() for f in ['index.html'] + FILES)).hexdigest()[:8]
(OUT / 'sw.js').write_text(f"""const CACHE='atlas-{version}',ASSETS={json.dumps(assets)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('atlas-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{{if(res.ok){{const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}}return res}}).catch(()=>caches.match(r,{{ignoreSearch:true}})))}});
""")
(OUT / '.nojekyll').write_text('')

if BASE:
    urls = [BASE] + [f'{BASE}p/{p[0]}/' for p in palettes]
    (OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'<url><loc>{e(u)}</loc></url>\n' for u in urls) + '</urlset>\n')
    (OUT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={'width': 1200, 'height': 630})
        for pid, name, colors, _ in palettes + [('home', 'A world of colour', ['#A44A3F', '#E8A33D', '#52B788', '#2743A6', '#4A1942'], '')]:
            page.set_content(card(colors, name))
            page.screenshot(path=OUT / 'og' / f'{pid}.png')
        browser.close()
else:
    (OUT / 'og').rmdir()
print(f'Built {len(palettes)} palettes into {OUT}')
