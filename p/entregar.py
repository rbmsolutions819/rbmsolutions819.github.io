#!/usr/bin/env python3
"""Entrega las propuestas ya armadas. Uso: python3 p/entregar.py /tmp/negocios.json   (el JSON es privado: nunca va al repo)
{"gancho":"https://n8n…/webhook/…","turno":"noche|tarde","negocios":[{"slug","contacto","por","orden"}]}
Arma cada página, la agrega a DEMOS, escribe el registro y deja cifrado el aviso para el CRM y para n8n."""
import json,sys,subprocess,pathlib,datetime,urllib.parse,re
R=pathlib.Path(__file__).resolve().parent.parent; T=json.load(open(sys.argv[1])); hoy=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(hours=6)).strftime('%Y-%m-%d')
assert T['gancho'].startswith('https://n8n.rbmsolutionscr.com/webhook/')
RU=dict(estetica='estética',unas='uñas',pestanas='pestañas y cejas',salon='salón de belleza',barberia='barbería',spa='spa',dental='clínica dental',vet='veterinaria',tattoo='tatuajes',fisio='fisioterapia',nutricion='nutrición',psico='psicología',gym='entrenamiento',maquillaje='maquillaje',general='citas')
idx=R/'index.html'; h=idx.read_text('utf-8'); bz=[]; log=[]; ok=0
for i,n in enumerate(T['negocios']):
    c=R/'demos'/n['slug']; r=subprocess.run([sys.executable,str(R/'p/armar.py'),str(c)],capture_output=True,text=True); print(r.stdout,r.stderr)
    if r.returncode: print('SE SALTA',n['slug']); continue
    d=json.loads((c/'ficha.json').read_text('utf-8')); ms=d['modelos']; ok+=1
    b=f"https://rbmsolutionscr.com/demos/{n['slug']}/"; L=[b]+[f'{b}{k+2}/' for k in range(len(ms)-1)]
    wa=re.sub(r'\D','',str(d.get('wa','')))[-8:]; per=n.get('contacto') or ''
    msj=f"Buenas{', '+per if per else ''}. Le saluda Ricardo, de RBM Solutions.\n\nVi el trabajo de {d['nombre']} y le preparé una propuesta de página, con sus servicios y citas en línea para que sus clientes reserven solos. Son {len(L)} versiones:\n\n"+'\n'.join(f'{k+1}. {x}' for k,x in enumerate(L))+"\n\nVéalas con calma, es sin compromiso. ¿Cuál le gusta más?"
    if f'id:"{n["slug"]}"' not in h:
        j=lambda s:json.dumps(s,ensure_ascii=False); rub=RU[d['rubro']]
        e=f'  {{ id:{j(n["slug"])}, url:{j("demos/"+n["slug"]+"/")}, ic:"cal", menu:{j(d["nombre"])}, tipo:{j(rub[0].upper()+rub[1:]+" · Citas en línea")}, nombre:{j(d["nombre"]+" (propuesta)")},\n    desc:{j(d["intro"])},\n    links:[{", ".join("{ t:"+j("Versión %d"%(k+1))+", url:"+j(x.replace("https://rbmsolutionscr.com/",""))+", nota:\"\" }" for k,x in enumerate(L))}] }},\n'
        h=h.replace('const DEMOS = [\n','const DEMOS = [\n'+e,1)
    fo='sí' if d.get('fotos') else 'sin fotos'
    bz.append(dict(tipo='prospecto',datos=dict(negocio=d['nombre'],contacto=per,rubro=RU[d['rubro']],ig=d.get('ig',''),tel=wa,estado='nuevo',demo=b,nota=f"{d['zona']} · {n['por']} · {len(L)} versiones · Orden {n.get('orden',i+1)}",accion='Mandarle la propuesta (el mensaje llegó por WhatsApp)')))
    bz.append(dict(tipo='whatsapp',datos=dict(gancho=T['gancho'],negocio=d['nombre'],contacto=per,rubro=RU[d['rubro']],zona=d['zona'],por=n['por'],telefono='506'+wa if wa else '',ig=d.get('ig',''),url=b,versiones='\n'.join(L),mensaje=msj,escribir=f'https://wa.me/506{wa}?text={urllib.parse.quote(msj)}' if wa else '')))
    log.append(f"{hoy} {T.get('turno','')} · {d['zona']} · {RU[d['rubro']]} · demos/{n['slug']} ({len(L)} versiones, modelos {','.join(map(str,ms))}) · ig:{d.get('ig') or '-'} · wa:{'sí' if wa else 'no'} · fotos: {fo}")
if ok:
    idx.write_text(h,'utf-8'); lf=R/'.github/buscador-log.md'; lf.write_text(lf.read_text('utf-8').rstrip()+'\n'+'\n'.join(log)+'\n','utf-8')
    t=pathlib.Path('/tmp/buzon.json'); t.write_text(json.dumps(bz,ensure_ascii=False)); subprocess.run(['node','.github/scripts/buzon.mjs','cifrar',str(t)],cwd=R,check=True); t.unlink()
print(ok,'negocios entregados. Falta: revisar con p/revisar.py, git add -A, commit y push.')
