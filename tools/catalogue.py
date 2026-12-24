"""Makes public/miracle-munchies-menu.pdf from src/content/menu.json. Run: python3 tools/catalogue.py
Needs playwright and Chrome. Page art is flattened to JPEG so the file stays small; the words stay real text."""
import json, re, base64, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
P = R / 'public'
menu = json.load(open(R / 'src/content/menu.json'))
tones = {k: (a, b) for k, a, b in re.findall(r"'?([\w-]+)'?: \['(#\w+)', '(#\w+)'", open(R / 'src/content/tones.js').read())}
WA = 'https://wa.me/919904535542?text=Hi%20Miracle%20Munchies!%20I%27d%20like%20to%20order%20'
def b64(p, t): return f'data:{t};base64,' + base64.b64encode(pathlib.Path(p).read_bytes()).decode()
def pic(p): return b64(P / p, 'image/webp')
F = R / 'node_modules'
face = lambda n, p: f"@font-face{{font-family:{n};src:url({b64(p, 'font/woff2')}) format('woff2');font-weight:300 800}}"
css = face('D', next(F.glob('@fontsource-variable/frank-ruhl-libre/files/*latin-wght-normal.woff2'))) + face('T', next(F.glob('@fontsource-variable/outfit/files/*latin-wght-normal.woff2'))) + '''
@page{size:148mm 210mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:400 11.5pt/1.4 T;color:#4a1f2b;-webkit-print-color-adjust:exact}
.p{position:relative;width:148mm;height:210mm;overflow:hidden;break-after:page}.p:last-child{break-after:auto}
.art{position:absolute;inset:0;width:100%;height:100%}h1,h2,h3{font-family:D;font-weight:430;line-height:1.1}
.ghost{position:absolute;left:0;right:0;top:11mm;text-align:center;font:500 62pt/1 D;white-space:nowrap;background:linear-gradient(#fff 20%,rgb(255 255 255/.35));-webkit-background-clip:text;color:transparent}
.big{position:absolute;left:50%;top:67mm;transform:translate(-50%,-50%);filter:drop-shadow(0 6mm 5mm rgb(40 6 18/.42))}
.slip{position:absolute;left:12mm;right:12mm;bottom:12mm;padding:7mm 8mm 5mm;border-radius:5mm;background:#fff6f4}
.slip h2{font-size:17pt;color:#8b3a50}.slip p{font-size:9.5pt;color:#7a4552;margin-bottom:3mm}
.slip ul{list-style:none;columns:2;column-gap:8mm}.slip li{break-inside:avoid;padding:1.55mm 0;border-top:.25mm solid rgb(139 58 80/.2)}
.slip.three ul{columns:3;column-gap:5mm;font-size:10pt}.foot{margin-top:4mm;text-align:right;font-size:9.5pt}.foot a{color:#8b3a50}
.cover{color:#fff}.cover img.logo{position:absolute;left:13mm;top:12mm;width:27mm}.cover h1{position:absolute;left:13mm;top:47mm;font-size:42pt;line-height:1.02}.cover p{position:absolute;left:13mm;top:82mm;font:400 14pt/1.5 D}.cover small{font:400 10.500pt/1.4 T}
.last{background:#fff6f4}.last .ph{position:absolute;inset:0 0 auto;width:100%;height:105mm;object-fit:cover;object-position:50% 32%}
.last div{position:absolute;left:13mm;right:13mm;top:113mm}.last h2{font-size:25pt;color:#8b3a50;margin-bottom:3mm}.last ol{margin:3mm 0 5mm 5mm}.last li{padding:.6mm 0}
.btn{display:inline-block;padding:3mm 6mm;border-radius:3mm;background:#8b3a50;color:#fff;text-decoration:none}.last .c{margin-top:5mm;line-height:1.65}.last .c a:not(.btn){color:#8b3a50}.last .n{margin-top:3mm;font-size:8.500pt;color:#7a4552}
'''
def name_size(n): return min(70, 640 / len(n))
def art(c):
    a, b = tones[c['id']]; long = len(c['items']) > 12
    top, mw, mh = (68, 100, 74) if long else (70, 112, 78)
    return f'''<div class="p" style="background:linear-gradient({a},{b})"><div class="ghost" style="font-size:{name_size(c['name'])}pt">{c['name']}</div><img class="big" style="top:{top}mm;max-width:{mw}mm;max-height:{mh}mm" src="{pic(f"cut/{c['id']}.webp")}"></div>'''
def page(c, jpg):
    li = ''.join(f'<li>{i}</li>'.replace('&', '&amp;') for i in c['items'])
    return f'''<section class="p"><img class="art" src="{jpg}" alt=""><div class="slip{' three' if len(c['items']) > 12 else ''}"><h2>{c['name']}</h2><p>100% eggless</p><ul>{li}</ul><div class="foot"><a href="{WA}">Order on WhatsApp: +91 99045 35542</a></div></div></section>'''
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    g = br.new_page(viewport={'width': 560, 'height': 794}, device_scale_factor=2.2)
    def shot(html):
        g.set_content(f'<style>{css}</style>{html}'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(250)
        return 'data:image/jpeg;base64,' + base64.b64encode(g.locator('.p').screenshot(type='jpeg', quality=80)).decode()
    cover = shot(f'''<div class="p" style="background:url({pic('hero/cake-phone.webp')}) 62% 0/auto 126%"></div>''')
    out = f'''<section class="p cover"><img class="art" src="{cover}" alt=""><img class="logo" src="{pic('brand/logo-white.webp')}" alt="Miracle Munchies"><h1>Miracle<br>Munchies</h1><p>Addictively Delicious<br><small>The menu. 100% eggless.</small></p></section>'''
    out += ''.join(page(c, shot(art(c))) for c in menu)
    out += f'''<section class="p last"><img class="ph" src="{pic('studio.webp')}" alt=""><div><h2>How to order</h2><p>Send us the names of what you’d like and the day you need it. We’ll confirm the price, the date, and pick-up or delivery.</p>
<p class="c"><a class="btn" href="{WA}">Order on WhatsApp</a></p><p class="c">Phone and WhatsApp: <a href="tel:+919904535542">+91 99045 35542</a><br>Instagram: <a href="https://www.instagram.com/miracle_munchies/">@miracle_munchies</a><br>Studio in Ahmedabad, Gujarat</p><p class="n">Food pictures are computer-made previews. Photos of Nakshi’s own bakes will replace them.</p></div></section>'''
    g.set_content(f'<html lang="en"><title>Miracle Munchies menu</title><style>{css}</style>{out}</html>'); g.wait_for_timeout(600)
    g.pdf(path=str(P / 'miracle-munchies-menu.pdf'), prefer_css_page_size=True, print_background=True, tagged=True)
    br.close()
