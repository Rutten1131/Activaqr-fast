import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Contact, Store, ShoppingBag, Globe, Plus, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { PLANES_DATA } from "@/constants/planes";
import { Studio } from "./studio";
import { faqSchema } from "./questions";
import sectors from "./oficios.webp";
import { Demo, Menu, Motion, VideoFAQs } from "./experience";
import portrait from "./canela.webp";
import s from "./home.module.css";

const title = "Contacto digital con QR y WhatsApp para negocios | ActivaQR";
const description = "Descubre cómo tus clientes pueden escanear un QR, recibir tu tarjeta digital por WhatsApp y guardar tu negocio en su agenda. Compara los cuatro planes.";
const origin = "https://www.activaqr.com";
export const metadata: Metadata = {
  title, description, robots: { index: false, follow: false },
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

// El QR y la descarga contienen los mismos datos ficticios, sin teléfono operativo.
const vcard = ["BEGIN:VCARD","VERSION:3.0","N:;Pastelería Canela;;;","FN:Pastelería Canela","ORG:Pastelería Canela","NOTE:Ejemplo de ActivaQR - Tortas por encargo","END:VCARD",""].join("\r\n");

export default async function NewHome({searchParams}:{searchParams:Promise<{vista?:string}>}) {
  const classic = (await searchParams).vista === "clasica";
  if (process.env.NODE_ENV !== "development") notFound();
  return <main id="inicio" className={s.page} data-studio={!classic}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema)}} />
    <Motion />
    <a className={s.skip} href="#contenido">Saltar al contenido</a>
    {classic ? <div className={s.opening}>
      <header className={s.header}>
        <a href="#inicio" aria-label="ActivaQR, inicio"><Image className={s.logo} src="/images/logo_header.png" width={179} height={63} alt="ActivaQR" unoptimized /></a>
        <Menu />
      </header>
      <div id="contenido" className={s.hero}>
        <div className={s.intro}>
          <div className={s.label}><span className={s.spark} aria-hidden="true">✳</span> Contacto digital para negocios</div>
          <h1><span>Que tus clientes</span>{" "}<span>te encuentren</span>{" "}<span>aunque olviden</span>{" "}<em>tu nombre.</em></h1>
          <p>Tu cliente recuerda la torta. ¿Recuerda quién la hizo? Con ActivaQR puede guardar tu negocio en su teléfono y volver a escribirte cuando lo necesite.</p>
          <div className={s.actions}>
            <a className={s.primary} href="#demo">Probar cómo me guardarían <ArrowUpRight /></a>
            <a className={s.textlink} href="#planes">Comparar planes <ArrowDown size={17}/></a>
          </div>
        </div>
        <div className={s.visual}>
          <div className={s.frame}>
            <Image className={s.portrait} src={portrait} alt="Pastelera de Canela con una torta de fresas, ejemplo ficticio" priority unoptimized />
          </div>
          <a href="#demo" className={s.contact} aria-label="Ver la demostración de Pastelería Canela con su QR de ejemplo">
            <div className={s.avatar}><Image src={portrait} alt="" width={60} height={60} unoptimized /><span><Check size={14} strokeWidth={3.5}/></span></div>
            <div><small>Contacto guardado</small><b>Pastelería Canela</b><span>Tortas por encargo</span></div>
            <QRCodeSVG value={vcard} size={76} fgColor="#001549" marginSize={3} title="Ficha de ejemplo de Pastelería Canela"/>
          </a>
        </div>
      </div>
    </div> : <Studio />}
    <Demo />
    <section className={s.block} id="planes">
      <div className={s.label}>Soluciones y precios</div>
      <h2 data-reveal>¿Qué quieres que pueda<br/> hacer tu cliente?</h2>
      <p>Los cuatro planes incluyen una ficha de contacto para guardar en el teléfono.</p>
      <div className={s.plans}>{offers.map(({id,icon:Icon,goal,path,copy,plan})=>
        <a key={id} data-reveal className={s.plan} href={path}>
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
      <nav aria-label="Pie de página"><a href="#inicio">ActivaQR ↑</a><a href={classic?"?vista=estudio":"?vista=clasica"}>{classic?"Ver versión animada":"Ver versión clásica"}</a><Link prefetch={false} href="/#editar">Acceso de clientes</Link><a href="/ventas">Ser vendedor</a><a href="/privacidad">Privacidad</a><a href="/terminos">Términos</a></nav>
    </div></footer>
  </main>;
}
