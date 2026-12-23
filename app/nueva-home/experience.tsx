"use client";

import { useEffect, useRef, useState } from "react";
import { questions, videoUrl } from "./questions";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Menu as Bars, X, ScanQrCode, RotateCcw, CheckCheck, Contact, Send, Check, Play, CircleCheck, ChevronDown } from "lucide-react";
import { loadMotion } from "@/components/software-landing/motion";
import { pushDataLayer } from "@/components/software-landing/tracking";

import s from "./home.module.css";

export function Menu() {
  const [open,setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return <div className={s.navigation} onKeyDown={e=>{
    if(open && e.key === "Escape"){setOpen(false);toggle.current?.focus()}
  }}>
    <nav aria-label="Principal" id="nav-home" data-open={open} onClick={()=>setOpen(false)}>
      <a href="#demo">Cómo funciona</a>
      <a href="#planes">Soluciones</a>
      <a href="#guias">Guías</a>
      <a href="#preguntas">Preguntas</a>
      <Link className={s.access} prefetch={false} href="/#editar">Acceso de clientes</Link>
    </nav>
    <a className={s.topButton} href="#planes" onClick={()=>setOpen(false)}>Ver planes <ArrowUpRight size={19}/></a>
    <button ref={toggle} aria-expanded={open} aria-controls="nav-home" aria-label={open?"Cerrar menú":"Abrir menú"} onClick={()=>setOpen(!open)}>{open?<X/>:<Bars/>}</button>
  </div>
}

export function Motion(){
  useEffect(()=>{
    const container = document.getElementById("inicio");
    if(!container) return;
    const onSelectSolution = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("#planes a[data-plan]");
      if (!anchor) return;
      pushDataLayer("select_solution", {
        plan: anchor.dataset.plan,
        position: Number(anchor.dataset.position || 0),
        destination: anchor.getAttribute("href") || "",
      });
    };
    container.addEventListener("click", onSelectSolution);
    let disposed = false;
    let cleanup: (()=>void) | undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => container.removeEventListener("click", onSelectSolution);
    }
    loadMotion().then(({gsap})=>{
      if(disposed) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)",()=>{
        const ctx=gsap.context(()=>{
          gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(el=>{
            gsap.from(el,{ y:32, duration:.68, ease:"power3.out",clearProps:"transform",
              scrollTrigger:{trigger:el,start:"top 95%",once:true}});
          });
          if (!container.querySelector("."+s.visual)) return;
          gsap.to("."+s.portrait,{scale:1.085, yPercent:3, ease:"none",
            scrollTrigger:{trigger:"."+s.visual,start:"top top",end:"bottom top",scrub:true}});
          gsap.to("."+s.contact,{y:-48,rotate:-3,ease:"none",
            scrollTrigger:{trigger:"."+s.visual,start:"center 45%",end:"bottom top",scrub:true}});
        }, container);
        return ()=>ctx.revert();
      });
      cleanup=()=>mm.revert();
    });
    return ()=>{disposed=true;cleanup?.();container.removeEventListener("click", onSelectSolution)};
  },[]);
  return null;
}

const scenes = [
  ["Escanea el código QR", "Tu cliente apunta la cámara al QR de tu negocio y toca el aviso para abrir WhatsApp."],
  ["Envía el mensaje tal como aparece", "WhatsApp abre el chat con el mensaje preparado. Tu cliente solo tiene que pulsar Enviar."],
  ["Recibe tu respuesta y tu contacto", "El saludo reconoce al cliente por su nombre y le comparte tu ficha. También puedes incluir un vídeo de bienvenida."],
  ["Guarda el contacto", "Tu cliente abre la ficha, toca Guardar y confirma en el teléfono. Los botones pueden variar entre Android y iPhone."]
];

export function Demo(){
  const [index,setIndex]=useState(0);
  const trackedRef = useRef({ started: false, completed: false });
  const advanceDemo = (nextIndex: number) => {
    if (!trackedRef.current.started) {
      trackedRef.current.started = true;
      pushDataLayer("demo_start", { source: "portada_demo" });
    }
    if (nextIndex === 4 && !trackedRef.current.completed) {
      trackedRef.current.completed = true;
      pushDataLayer("demo_complete", { source: "portada_demo" });
    }
    setIndex(nextIndex);
  };
  const step=Math.min(3,index);
  const message="Hola, quiero guardar el contacto de Taller Rivera.";
  return <section className={s.demo} id="demo" aria-label="Demostración de WhatsApp">
    <div className={s.block}>
      <div className={s.story}>
        <div className={s.label}>Cómo funciona</div>
        <h2>Del QR a WhatsApp.<br/>De WhatsApp a la agenda.</h2>
        <div className={s.steps}>{scenes.map(([name],i)=>
          <button key={name} aria-current={step===i?"step":undefined} aria-label={name} onClick={()=>advanceDemo(i)}>0{i+1}</button>)}</div>
        <div aria-live="polite"><h3>{scenes[step][0]}</h3><p>{scenes[step][1]}</p></div>
      </div>
      <div className={s.stage}>
        <div className={s.screen}>
          <div className={s.chatTitle}><div className={s.face}/>Taller Rivera</div>
          <div className={s.chat} aria-live="polite">
            {index===0 && <div className={s.scan}><ScanQrCode size={115} strokeWidth={1.3}/><b>QR de ejemplo</b></div>}
            {index===1 && <><small>Mensaje listo para enviar</small><p className={s.draft}>{message}</p></>}
            {index===2 && <>
              <p className={s.sent}>{message} <CheckCheck size={15}/></p>
              <p className={s.received}>¡Hola, Ana! Gracias por visitar Taller Rivera. Aquí tienes nuestro contacto para tu próxima revisión.</p>
              <div className={s.received}><Contact size={20}/> <b>Taller Rivera · Mecánica</b></div>
            </>}
            {index>=3 && <div className={s.saved}>
              <div className={s.face}/><b>Taller Rivera · Mecánica</b><span>Servicio automotriz</span>
              {index===4 && <strong><Check size={18}/> Contacto guardado</strong>}
            </div>}
          </div>
          <button className={s.primary} onClick={()=>advanceDemo((index+1)%5)}>
            {["Simular escaneo","Enviar","Abrir contacto","Guardar","Repetir la prueba"][index]}
            {index===1?<Send size={17}/>:index===4?<RotateCcw size={17}/>:<ArrowRight size={18}/>}
          </button>
          {index===4 && <a className={s.textlink} href="#planes">Elegir mi solución <ArrowUpRight size={18}/></a>}
        </div>
        <small>Simulación · No se envían mensajes ni se guardan datos.</small>
      </div>
    </div>
  </section>;
}

export function VideoFAQs(){
  const [active,setActive]=useState<number|null>(0);
  return <section className={s.block+" "+s.answers} id="preguntas">
    <div className={s.label}>Preguntas frecuentes</div>
    <h2>Contacto digital, QR y WhatsApp.</h2>
    {questions.map((item,i)=>
      <details key={item.id} open={active===i} onToggle={event=>{
        if(event.currentTarget.open) setActive(i);
        else setActive(previous=>previous===i?null:previous);
      }}>
        <summary>
          <span className={s.play}><Play size={18} fill="currentColor"/></span>
          <span><small>{item.category}</small>{item.question}</span><ChevronDown/>
        </summary>
        <div className={s.answer}>
          <div>
            <p>{item.answer}</p>
            <ul>{item.details.map(line=><li key={line}><CircleCheck size={18}/>{line}</li>)}</ul>
            <a className={s.primary} href={item.link}>{item.action} <ArrowUpRight size={18}/></a>
          </div>
          <div className={s.device}>
            {active===i && <iframe loading="lazy" src={videoUrl(item.id)} title={item.question} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>}
          </div>
        </div>
      </details>)}
  </section>;
}