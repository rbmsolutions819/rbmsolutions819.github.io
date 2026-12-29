#!/usr/bin/env python3
"""Revisa las páginas de un negocio y deja una sola imagen para mirarla. Uso: python3 p/revisar.py <slug> [salida.jpg]"""
import sys,subprocess,time,pathlib,io,json
from PIL import Image
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; sl=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else f'/tmp/{sl}.jpg'
nv=len(json.loads((R/'demos'/sl/'ficha.json').read_text())['modelos']); s=subprocess.Popen([sys.executable,'-m','http.server','8137','--bind','127.0.0.1'],cwd=R,stdout=-3,stderr=-3); time.sleep(1); P=[]; mal=0
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    for v in range(1,nv+1):
        for w,h in((390,844),(1280,800)):
            g=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce'); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('response',lambda r:r.status>=400 and 'favicon' not in r.url and er.append(r.url))
            g.goto(f"http://127.0.0.1:8137/demos/{sl}/{'' if v==1 else str(v)+'/'}"); g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); g.wait_for_timeout(500)
            if g.evaluate("document.documentElement.scrollWidth>innerWidth+1"): er.append('se sale de lado')
            g.evaluate("document.querySelector('.vs')?.remove()"); i=Image.open(io.BytesIO(g.screenshot(full_page=True))).convert('RGB'); k=300/390 if w==390 else 460/1280; i=i.resize((int(w*k),int(i.height*k)))
            for y in range(0,min(i.height,3200),1600): c=Image.new('RGB',(i.width,1600),'#777'); c.paste(i.crop((0,y,i.width,min(i.height,y+1600)))); P.append(c)
            if w==390:
                g.locator('[data-res]:visible').first.click(); q=g.query_selector('#rv [data-s]'); q and q.click(); q=g.query_selector('#rv [data-l]'); q and q.click(); q=g.query_selector('#rv .hs button:not([disabled])')
                if not q: er.append('la reserva no abre')
            print(f'versión {v} a {w}px:',er or 'bien'); mal+=len(er); g.close()
    b.close()
finally: s.terminate()
o=Image.new('RGB',(sum(i.width+8 for i in P),1600),'#d22'); x=0
for i in P: o.paste(i,(x,0)); x+=i.width+8
o.save(out,quality=80); print('Mírela:',out); sys.exit(bool(mal))
