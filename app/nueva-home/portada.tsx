import Acceso from "./acceso";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Contact, Store, ShoppingBag, Globe, Plus } from "lucide-react";
import { PLANES_DATA } from "@/constants/planes";
import { Studio } from "./studio";
import { faqSchema } from "./questions";
import sectors from "./oficios.webp";
import { Demo, Motion, VideoFAQs } from "./experience";
import s from "./home.module.css";

const title = "Contacto digital con QR y WhatsApp para negocios | ActivaQR";
const description = "Descubre cómo tus clientes pueden escanear un QR, recibir tu tarjeta digital por WhatsApp y guardar tu negocio en su agenda. Compara los cuatro planes.";
const origin = "https://www.activaqr.com";
export const portadaMetadata: Metadata = {
  title, description, robots: { index: true, follow: true },
  alternates: { canonical: origin },
  openGraph: { title, description, type: "website", locale: "es_EC", url: origin, images: [{url: sectors.src, alt:"Medicina, carpintería, restaurantes y mecánica"}] },
  twitter: { card:"summary_large_image", title, description, images:[sectors.src] }
};

const offers = [
  {id:"digital", icon:Contact, path:"/contacto-digital", goal:"Que guarde mi número", copy:"Comparte tu nombre, foto, oficio y teléfono en una ficha que tu cliente puede guardar."},
  {id:"business", icon:Store, path:"/contacto-business", goal:"Que vea mis servicios", copy:"Muestra tus servicios, fotos y promociones. Actualiza tu perfil sin reimprimir el QR."},
  {id:"catalogo", icon:ShoppingBag, path:"/contacto-business-catalogo", goal:"Que vuelva a pedirme", copy:"Presenta productos con fotos y precios. Recibe el pedido organizado por WhatsApp."},
  {id:"web", icon:Globe, path:"/sitio-web-completo", goal:"Que me encuentre en la web", copy:"Presenta tu negocio con dominio propio, páginas de servicios y un contacto para guardar."}
].map(offer => ({...offer, plan: PLANES_DATA.find(p => p.id === offer.id)!}));

const guides = [
  ["Fidelización","¿Cómo hago para que mis clientes no se olviden de mí?","por-que-los-negocios-exitosos-pierden-clientes"],
  ["Paso a paso","Cómo guardar un contacto con QR en el teléfono","como-funciona-qr-contacto"],
  ["Restaurantes","¿Cómo facilitar el próximo pedido de un cliente?","contacto-qr-restaurantes"]
];

const org = origin + "/#organizacion";
const site = origin + "/#sitio";
const schema = {"@context":"https://schema.org","@graph":[faqSchema,
  {"@type":"Organization","@id":org,name:"ActivaQR",url:origin},
  {"@type":"WebSite","@id":site,url:origin,name:"ActivaQR",publisher:{"@id":org}},
  {"@type":"WebPage",url:origin,name:title,description,inLanguage:"es",isPartOf:{"@id":site},
    mainEntity:{"@type":"ItemList",itemListElement:offers.map(({plan,path},i)=>({"@type":"ListItem",position:i+1,name:plan.name,url:origin+path}))}}
]};

export default function Portada() {
  return <main id="inicio" className={s.page} data-studio={true}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema)}} />
    <Motion />
    <a className={s.skip} href="#contenido">Saltar al contenido</a>
    <Studio />
    <Acceso />
    <Demo />
    <section className={s.block} id="planes">
      <div className={s.label}>Soluciones y precios</div>
      <h2 data-reveal>¿Qué quieres que pueda<br/> hacer tu cliente?</h2>
      <p>Los cuatro planes incluyen una ficha de contacto para guardar en el teléfono.</p>
      <div className={s.plans}>{offers.map(({id,icon:Icon,goal,path,copy,plan}, i)=>
        <a key={id} data-reveal data-plan={id} data-position={i+1} className={s.plan} href={path}>
          <Icon size={34} strokeWidth={1.6}/><h3>{goal}</h3><p>{copy}</p>
          <b>{plan.name}</b><div><strong>${plan.price}</strong> USD / año</div>
          <span>Ver solución <ArrowUpRight size={19}/></span>
        </a>)}</div>
      <details className={s.sectors}><summary>¿Buscas software para tu empresa o institución? <Plus /></summary>
        <div>{[["Educación","sistema-gestion-educativa"],["Menú digital","menu-digital"],["Comandas","comandas-restaurantes"],["Reservas de hotel","motor-reservas-hotel"],["Auditoría operativa","auditoria-operativa"],["Gestión de servicios","software-gestion-servicios"]].map(([label,path])=><a href={"/"+path} key={path}>{label} ↗</a>)}</div>
      </details>
    </section>
    <section id="guias" className={s.guides}>
      <div className={s.block}>
        <div className={s.label}>Guías para tu negocio</div>
        <h2 data-reveal>Después del primer contacto.</h2>
        {guides.map(([category,heading,slug],i)=><a key={slug} href={"/blog/"+slug} data-reveal>
          <small>0{i+1} &nbsp; / &nbsp; {category}</small><h3>{heading}</h3><ArrowUpRight /></a>)}
        <Link prefetch={false} className={s.textlink} href="/blog">Todas las guías <ArrowRight size={18}/></Link>
      </div>
    </section>
    <VideoFAQs />
    <footer className={s.footer}><div className={s.block}>
      <h2 data-reveal>Que vuelvan a <em>encontrarte.</em></h2>
      <a className={s.primary} href="#planes">Elegir mi solución <ArrowUpRight/></a>
      <nav aria-label="Pie de página"><a href="#inicio">ActivaQR ↑</a><a href="#guias">Guías</a><a href="#preguntas">Preguntas</a><Link prefetch={false} href="/#editar">Acceso de clientes</Link><a href="/ventas">Ser vendedor</a><a href="/privacidad">Privacidad</a><a href="/terminos">Términos</a></nav>
    </div></footer>
  </main>;
}
