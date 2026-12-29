#!/usr/bin/env python3
"""Arma las páginas de una propuesta. Uso: python3 p/armar.py <carpeta destino> (lee ficha.json y fotos de ahí)."""
import json,sys,re,html,pathlib
from PIL import Image
raiz=pathlib.Path(__file__).resolve().parent.parent
RUB={'estetica','unas','pestanas','salon','barberia','spa','dental','vet','tattoo','fisio','nutricion','psico','gym','maquillaje','general'}
def revisar(d,dest):
    m=[]
    for k in ('slug','nombre','rubro','zona','color','lema','intro','servicios','modelos'):
        if not d.get(k): m.append('falta '+k)
    if d.get('rubro') not in RUB: m.append('rubro no válido: %s'%d.get('rubro'))
    if not re.fullmatch(r'#[0-9a-fA-F]{6}',d.get('color','')): m.append('color debe ser #rrggbb')
    if len(d.get('lema',''))>52: m.append('lema muy largo (máx. 52)')
    if len(d.get('intro',''))>190: m.append('intro muy larga (máx. 190)')
    if not 4<=len(d.get('servicios',[]))<=14: m.append('entre 4 y 14 servicios')
    t=json.dumps(d,ensure_ascii=False)
    if re.search('[\U0001F300-\U0001FAFF\u2600-\u27BF]',t): m.append('hay emojis')
    if re.search(r'lorem|xxx|undefined|por definir',t,re.I): m.append('hay texto de relleno')
    if not set(d.get('modelos',[]))<= {1,2,3,4,5}: m.append('modelos van de 1 a 5')
    for f in d.get('fotos',[]):
        f=f if isinstance(f,str) else f['s']; r=dest/f
        if not r.exists(): m.append('no existe '+f); continue
        w,h=Image.open(r).size
        if min(w,h)<480: m.append('foto muy pequeña: '+f)
        if r.stat().st_size>420000: Image.open(r).convert('RGB').save(r,quality=82,optimize=True,progressive=True)
    return m
def main():
    dest=pathlib.Path(sys.argv[1]).resolve(); d=json.loads((dest/'ficha.json').read_text('utf-8')); m=revisar(d,dest)
    if m: print('NO SE ARMÓ:\n- '+'\n- '.join(m)); sys.exit(1)
    ms=d['modelos']; E=html.escape; f=[x if isinstance(x,str) else x['s'] for x in d.get('fotos',[])]
    ruta=dest.relative_to(raiz).as_posix(); url='https://rbmsolutionscr.com/'+ruta+'/'; v=str(int((raiz/'p/motor.js').stat().st_mtime))
    js=json.dumps({k:x for k,x in d.items() if k not in('modelos','notas')},ensure_ascii=False).replace('</','<\\/')
    for i,mo in enumerate(ms):
        c=dest if i==0 else dest/str(i+1); c.mkdir(exist_ok=True); b='' if i==0 else '../'; up='../'*(len(ruta.split('/'))+(i>0))
        og=f'<meta property="og:image" content="{url}{f[0]}">' if f else ''
        (c/'index.html').write_text(f'''<!doctype html><html lang="es-CR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>{E(d['nombre'])} · {E(d['zona'])}</title><meta name="description" content="{E(d['intro'])}"><meta property="og:title" content="{E(d['nombre'])}"><meta property="og:description" content="{E(d['lema'])}">{og}<meta name="theme-color" content="{d['color']}"><link rel="stylesheet" href="{up}p/estilos.css?{v}"></head><body><noscript>Active JavaScript para ver la página.</noscript><script>window.D={js};window.M={mo};window.VN={i+1};window.V={len(ms)};window.B='{b}'</script><script src="{up}p/motor.js?{v}"></script></body></html>''','utf-8')
    print('LISTO',url,len(ms),'versiones')
main()
