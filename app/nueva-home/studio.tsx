"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Play, X, ScanQrCode } from "lucide-react";
import { questions, videoUrl } from "./questions";
import { loadMotion } from "@/components/software-landing/motion";
import people from "./oficios.webp";

import c from "./studio.module.css";

function LocalTime(){
  const [time,setTime]=useState("");
  useEffect(()=>{
    const format=new Intl.DateTimeFormat("es-EC",{timeZone:"America/Guayaquil",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
    const tick=()=>setTime(format.format(new Date()));
    tick();
    const id=setInterval(tick,15000);
    return ()=>clearInterval(id);
  },[]);
  return <div className={c.time}>{time} <span>Loja, EC</span></div>;
}

const sectors = [
  "Dentistas · Médicos · Veterinarios · Farmacias",
  "Carpinteros · Electricistas · Plomeros · Técnicos",
  "Restaurantes · Cafeterías · Panaderías · Tiendas",
  "Mecánicos · Talleres · Taxistas · Transportistas",
  "Abogados · Contadores · Arquitectos · Inmobiliarias",
  "Peluquerías · Barberías · Estilistas · Gimnasios",
  "Fábricas · Distribuidores · Ferreterías · Proveedores",
  "Hoteles · Floristerías · Fotógrafos · Negocios locales"
];

export function Studio(){
  const [light,setLight]=useState(false);
  const [filmOpen,setFilmOpen]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const reel=useRef<HTMLElement>(null);
  const close=()=>dialog.current?.close();
  function openFilm(){
    setFilmOpen(true);
    dialog.current?.showModal();
  }

  useEffect(()=>{
    const node=reel.current;
    if(!node) return;
    let disposed=false;
    let cleanup:(()=>void)|undefined;
    loadMotion().then(({gsap})=>{
      if(disposed) return;
      const ctx=gsap.context(()=>{
        const timeline=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
          trigger:node,start:"top top",end:"bottom bottom",scrub:.5,invalidateOnRefresh:true
        }});
        timeline.to("."+c.lines,{xPercent:-19,duration:1},0)
          .fromTo("."+c.first,{y:"85svh",rotate:-12,opacity:1,scale:1},{y:0,rotate:-6,duration:.20},0)
          .to("."+c.first,{y:"-12svh",scale:.88,opacity:0,duration:.10},.23)
          .fromTo("."+c.second,{y:"85svh",rotate:14,opacity:1,scale:1},{y:0,rotate:6,duration:.20},.28)
          .to("."+c.second,{y:"-12svh",scale:.88,opacity:0,duration:.10},.51)
          .fromTo("."+c.third,{y:"85svh",rotate:-10,opacity:1,scale:1},{y:0,rotate:0,duration:.18},.56)
          .to("."+c.ambient,{opacity:1,duration:.16},.72)
          .to("."+c.lines,{opacity:.16,duration:.18},.72)
          .to("."+c.third,{width:"min(85vw, 105svh)",height:"min(60vw, 64svh)",rotate:0,duration:.18},.74)
          .fromTo("."+c.end,{opacity:0,y:18},{opacity:1,y:0,duration:.12},.86);
      },node);
      cleanup=()=>ctx.revert();
    });
    return ()=>{disposed=true;cleanup?.()};
  },[]);

  return <>
    <div className={c.cover} data-light={light}>
      <div className={c.fluid} aria-hidden="true"><i/><i/><i/></div>
      <header className={c.nav}>
        <a href="#inicio" className={c.brand}><ScanQrCode strokeWidth={2.2}/>ActivaQR</a>
        <LocalTime/>
        <div className={c.links}>
          <button className={c.switch} role="switch" aria-checked={light} aria-label="Fondo claro" onClick={()=>setLight(!light)}><span/></button>
          <a href="#planes">Soluciones <sup>(04)</sup></a>
          <a href="#demo">Probar ahora</a>
          <button type="button" onClick={()=>window.dispatchEvent(new Event("activaqr:open-menu"))}>Menú</button>
        </div>
      </header>
      <div className={c.top}>
        <div className={c.info}>Contacto digital<br/>para profesionales y negocios</div>
        <div className={c.lead}><p>Que tus clientes te encuentren aunque olviden tu nombre. Con ActivaQR pueden guardar tu negocio en el teléfono y volver a escribirte cuando lo necesiten.</p>
        <a href="#demo">Probar cómo me guardarían <ArrowUpRight size={16}/></a></div>
        <button className={c.preview} onClick={openFilm} aria-label="Ver cómo funciona ActivaQR con WhatsApp">
          <Image src={people} alt="Médica, carpintero, dueña de restaurante y mecánico" priority loading="eager" fill unoptimized/>
          <span><Play fill="white" size={24}/></span>
        </button>
      </div>
      <h1 id="contenido"><span><b>Que te</b></span>{" "}<span><b>recuerden<em>.</em></b></span></h1>
      <div className={c.bottom}>
        <a href="#historia" aria-label="Ver la historia al bajar"><ArrowDown size={27}/></a>
        <a href="#planes" className={c.pill}>Ver planes <ArrowUpRight size={16}/></a>
      </div>
    </div>
    <dialog className={c.dialog} onClose={()=>setFilmOpen(false)} ref={dialog} aria-label="ActivaQR y WhatsApp">
      <button className={c.close} onClick={close} aria-label="Cerrar"><X/></button>
      {filmOpen && <div className={c.video}><iframe title={questions[0].question} src={videoUrl(questions[0].id)} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen/></div>}
    </dialog>
    <section id="historia" className={c.reel} ref={reel}>
      <div className={c.sticky}>
        <div className={c.ambient}><Image src={people} fill alt="" unoptimized/></div>
        <div className={c.lines} aria-hidden="true">{sectors.map(names=><p key={names}>{names} · {names} · {names}</p>)}</div>
        <div className={c.first} role="img" aria-label="Carpintero en su taller"/>
        <div className={c.second} role="img" aria-label="Médica en su consultorio"/>
        <div className={c.third} role="img" aria-label="Restaurante, taller, carpintería y consultorio">
          <div/><div/><div/><div/>
        </div>
        <div className={c.end}>Profesionales, comercios y empresas</div>
        <a className={c.jump} href="#demo">Ir a la prueba ↓</a>
      </div>
    </section>
    <section className={c.statement}><small>La próxima vez</small><div>
      <h2 data-reveal>Recuerdan lo que haces. ¿Saben cómo encontrarte?</h2>
      <p>Para pedir otra cita, reparar el auto o encargar el almuerzo, tus clientes necesitan saber a quién escribir. Ayúdales a guardar tu contacto con tu nombre, foto y oficio.</p>
      <a href="#demo">Probar con un ejemplo <ArrowDown size={17}/></a>
    </div></section>
  </>;
}
