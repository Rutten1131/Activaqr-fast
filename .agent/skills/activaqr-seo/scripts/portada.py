"""Audita una copia del HTML de ActivaQR. Sin red ni dependencias externas."""
import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

SKILLS = Path(__file__).resolve().parents[2]

def read(relative):
    return json.loads((SKILLS / relative).read_text("utf-8-sig"))

def clean(value):
    return " ".join(value.split())

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.text, self.ld = [], [], []
        self.inside = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if tag in ("script", "style", "title", "h1", "a", "summary"):
            self.inside = (tag, a, [])

    def handle_data(self, data):
        if self.inside:
            self.inside[2].append(data)
        if not self.inside or self.inside[0] not in ("script", "style", "title"):
            self.text.append(data)

    def handle_endtag(self, tag):
        if self.inside and self.inside[0] == tag:
            _, attrs, parts = self.inside
            value = "".join(parts)
            if tag == "script" and attrs.get("type") == "application/ld+json":
                self.ld.append(value)
            elif tag not in ("script", "style"):
                attrs["_text"] = clean(value)
            self.inside = None

    def select(self, name):
        return [attrs for tag, attrs in self.tags if tag == name]

def check(html, public=False):
    plan = read("activaqr-home/references/portada.json")
    routes = read("activaqr-home/references/rutas.json")
    blog = {a["id"]:a for a in read("activaqr-interlinking/references/articulos.json")}
    page = Page()
    page.feed(html)
    problems, pending = [], []
    def expect(ok, msg):
        if not ok:
            problems.append(msg)
    def meta(name):
        return [a.get("content","") for a in page.select("meta")
                if a.get("name",a.get("property")) == name]
    for tag in ("title","h1"):
        expect([a.get("_text") for a in page.select(tag)] == [plan[tag]], tag + " único según ficha")
    expect(meta("description") == [plan["description"]], "Metadescripción de la ficha")
    expect([a.get("href","").rstrip("/") for a in page.select("link")
            if a.get("rel") == "canonical"] == [plan["canonical"]], "Canónica única de la raíz")
    robots = ",".join(meta("robots")+meta("googlebot")).lower()
    blocked = bool(re.search(r"\b(noindex|none)\b",robots))
    expect(not (blocked or "nofollow" in robots) if public else blocked, "Revisar robots para el entorno")
    for network in ("og","twitter"):
        for key in ("title","description"):
            expect(meta(network+":"+key)==[plan[key]], network+" "+key)
        urls = meta(network+":image")
        expect(bool(urls) and all(urlsplit(u).scheme == "https" for u in urls),network+" imagen HTTPS")
    expect(meta("og:url")==[plan["canonical"]],"og:url")
    expect(any(meta("og:image:alt")),"Texto alternativo social")
    body = clean(" ".join(page.text))
    expect(plan["apoyo"] in body, "Promesa visible en el HTML")
    ids = {a.get("id") for _,a in page.tags}
    paths = {a.get("href") for a in page.select("a")}
    expect(any(a.get("href")==plan["destino"] and a.get("_text")==plan["accion"]
               for a in page.select("a")), "Acción de prueba y destino")
    for fragment in ("demo","planes","preguntas","guias"):
        expect(fragment in ids and "#"+fragment in paths, "Sección y enlace #"+fragment)
    offers = [routes[k]["ruta"] for k in plan["ofertas"]]
    for path in offers + ["/blog/"+blog[i]["slug"] for i in plan["guias"]]:
        expect(path in paths, "Falta enlace a "+path)
    for label in plan["pasos"]:
        expect(any(a.get("aria-label")==label for a in page.select("button")), "Falta paso "+label)
    graph = []
    for raw in page.ld:
        try:
            obj=json.loads(raw)
            graph.extend(obj if isinstance(obj,list) else obj.get("@graph",[obj]))
        except (ValueError,AttributeError,TypeError):
            problems.append("JSON-LD ilegible")
    for kind in ("WebPage","Organization","WebSite","FAQPage"):
        expect(sum(o.get("@type")==kind for o in graph)==1, "Entidad única "+kind)
    for obj in graph:
        if obj.get("@type")=="SoftwareApplication":
            pending.append("El layout añade SoftwareApplication. Comprobar oferta y descripción heredadas.")
            if "siempre aparece primero" in str(obj).lower():
                pending.append("Eliminar la garantía de primera posición antes de lanzar.")
        if obj.get("@type")=="WebPage":
            expect(obj.get("name")==plan["title"] and obj.get("description")==plan["description"],"WebPage y metadatos coherentes")
            items = obj.get("mainEntity",{}).get("itemListElement",[])
            expect([it.get("url") for it in items]==[plan["canonical"]+p for p in offers],"ItemList y rutas")
        if obj.get("@type")=="FAQPage":
            faq=obj.get("mainEntity",[])
            expect(len(faq)==plan["preguntas"],"Cantidad de preguntas")
            for q in faq:
                name=q.get("name","")
                answer=clean(q.get("acceptedAnswer",{}).get("text",""))
                expect(name and any(name in a.get("_text","") for a in page.select("summary")), "Pregunta ausente: "+name)
                expect(answer and answer in body, "Respuesta desigual: "+name)
    if public:
        problems.extend(pending)
    return problems,pending

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html",type=Path)
    parser.add_argument("--publica",action="store_true",help="Comprobar una copia de la raíz apta para publicar")
    args=parser.parse_args()
    errors,notes=check(args.html.read_text("utf-8-sig"),args.publica)
    for message in errors:
        print("REVISAR:",message)
    if not args.publica:
        for message in notes:
            print("ANTES DE PUBLICAR:",message)
    print("HTML de portada:",len(errors),"diferencias. No verifica interacción, respuestas HTTP ni indexación.")
    raise SystemExit(bool(errors))
