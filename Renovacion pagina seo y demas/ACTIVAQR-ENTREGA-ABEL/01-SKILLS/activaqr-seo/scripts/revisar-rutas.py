"""Verifica HTML público de la portada, ofertas y blog. Ejecutar desde el repositorio."""
import argparse,json,runpy,urllib.request as web
from pathlib import Path
from xml.etree import ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urlsplit
base=Path(__file__).resolve().parents[2]
def data(p): return json.loads((base/p).read_text('utf8'))
origin='https://www.activaqr.com'
offers=data('activaqr-home/references/rutas.json')
posts=data('activaqr-interlinking/references/articulos.json')
paths=['/','/blog']+[offers[k]['ruta'] for k in ['digital','business','catalogo','web']]+['/blog/'+p['slug'] for p in posts if p['accion']!='Evento']
class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.c=[]; self.block=False; self.desc=[]; self.title=''; self.in_title=False
    def handle_starttag(self,t,a):
        a=dict(a)
        if t=='link' and a.get('rel')=='canonical': self.c.append(a.get('href','').rstrip('/'))
        if t=='title': self.in_title=True
        if t=='meta':
            name=a.get('name','').lower()
            val=a.get('content','').lower()
            if name in ('robots','googlebot') and ('noindex' in val or 'none' in val): self.block=True
            if name=='description' and val.strip(): self.desc.append(val)
    def handle_endtag(self,t):
        if t=='title': self.in_title=False
    def handle_data(self,d):
        if self.in_title:self.title+=d
def fetch(url):
    with web.urlopen(web.Request(url,headers={'User-Agent':'ActivaQR-QA/1.0'}),timeout=20) as r:
        if r.geturl()!=url or r.status!=200: raise ValueError('respuesta o redirección '+r.geturl())
        if 'noindex' in str(r.headers.get_all('X-Robots-Tag')).lower(): raise ValueError('noindex HTTP')
        return r.read().decode('utf8')
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('servidor',help='Ej. http://localhost:3000 o https://www.activaqr.com')
    host=ap.parse_args().servidor.rstrip('/')
    errors=[]; seen={}
    for path in paths:
        try:
            h=fetch(host+path)
            t=Tags();t.feed(h)
            if t.c!=[(origin+path).rstrip('/')]:errors.append((path,'canónica',t.c))
            if t.block or not t.title.strip() or len(t.desc)!=1:errors.append((path,'robots, título o descripción'))
            if t.title in seen:errors.append((path,'título repetido',seen[t.title]))
            seen[t.title]=path
            if 'Siempre aparece primero en el teléfono' in h:errors.append((path,'promesa global'))
            if path=='/':
                problems,_=runpy.run_path(str(Path(__file__).with_name('portada.py')))['check'](h,True)
                errors.extend((path,p) for p in problems)
        except Exception as e:errors.append((path,str(e)))
    try:
        urls=[e.text.rstrip('/') for e in ET.fromstring(fetch(host+'/sitemap.xml')).iterfind('.//{*}loc') if e.text]
        for path in paths:
            if urls.count((origin+path).rstrip('/'))!=1: errors.append((path,'sitemap'))
        for u in urls:
            if urlsplit(u).path in ('/nueva-home','/blog/propuesta-colaboracion-feria-loja-197'):errors.append((u,'retirar de sitemap'))
    except Exception as e:errors.append(('sitemap',str(e)))
    for error in errors: print(*error)
    print(len(paths),'rutas revisadas.',len(errors),'incidencias.')
    raise SystemExit(bool(errors))
if __name__=='__main__':main()
