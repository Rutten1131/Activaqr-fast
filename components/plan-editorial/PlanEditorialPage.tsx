"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CheckCircle2, ChevronDown } from "lucide-react";
import { pushDataLayer } from "@/components/software-landing/tracking";
import s from "./plan.module.css";

export interface PlanFlowStep {
  step: string;
  title: string;
  description: string;
}

export interface PlanFaqItem {
  question: string;
  answer: string;
}

export interface PlanComparisonLink {
  label: string;
  title: string;
  description: string;
  href: string;
  price: string;
}

export interface PlanEditorialConfig {
  id: "digital" | "business" | "catalogo" | "completo";
  kicker: string;
  headlineStart: string;
  headlineAccent: string;
  lead: string;
  primaryCta: string;
  secondaryCta: string;
  registerPlan: string;
  image: string;
  imageAlt: string;
  planName: string;
  price: string;
  periodLabel: string;
  flowLabel: string;
  flowTitle: string;
  flowIntro: string;
  flowSteps: PlanFlowStep[];
  scopeLabel: string;
  scopeTitle: string;
  scopeIntro: string;
  includes: string[];
  deliverTitle: string;
  deliverIntro: string;
  deliverItems: string[];
  compareTitle: string;
  comparisons: PlanComparisonLink[];
  faqs: PlanFaqItem[];
  footerStart: string;
  footerAccent: string;
}

export default function PlanEditorialPage({ config }: { config: PlanEditorialConfig }) {
  const [light, setLight] = useState(false);
  const checkoutHref = `/registro?plan=${config.registerPlan}`;

  const trackCheckout = (placement: string) => {
    pushDataLayer("begin_checkout", {
      plan: config.registerPlan,
      plan_name: config.planName,
      placement,
    });
  };

  return (
    <main className={s.page}>
      <section className={s.hero} data-light={light}>
        <div className={s.fluid} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className={s.wrap}>
          <div className={s.topBar}>
            <span className={s.kicker}>{config.kicker}</span>
            <button
              type="button"
              className={s.switch}
              role="switch"
              aria-checked={light}
              aria-label="Cambiar entre fondo oscuro y claro"
              onClick={() => setLight((prev) => !prev)}
            >
              <span />
            </button>
          </div>

          <div className={s.heroGrid}>
            <div>
              <h1>
                {config.headlineStart} <em>{config.headlineAccent}</em>
              </h1>
              <p className={s.lead}>{config.lead}</p>
              <div className={s.actions}>
                <Link
                  href={checkoutHref}
                  onClick={() => trackCheckout("hero")}
                  className={s.primary}
                >
                  {config.primaryCta} <ArrowUpRight size={19} />
                </Link>
                <a href="#ejemplo" className={s.secondary}>
                  {config.secondaryCta} <ArrowDown size={17} />
                </a>
              </div>
            </div>

            <div className={s.visualCard}>
              <div className={s.visualImage}>
                <img
                  src={config.image}
                  alt={config.imageAlt}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
              <div className={s.priceStrip}>
                <div>
                  <small>{config.planName}</small>
                  <strong>${config.price} USD</strong>
                </div>
                <span>{config.periodLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="ejemplo" className={s.section}>
        <div className={s.wrap}>
          <span className={s.kicker}>{config.flowLabel}</span>
          <h2>{config.flowTitle}</h2>
          <p className={s.sectionIntro}>{config.flowIntro}</p>
          <div className={s.flowGrid}>
            {config.flowSteps.map((item) => (
              <article key={item.step} className={s.flowCard}>
                <b>{item.step}</b>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="alcance" className={`${s.section} ${s.scope}`}>
        <div className={s.wrap}>
          <span className={s.kicker}>{config.scopeLabel}</span>
          <h2>{config.scopeTitle}</h2>
          <p className={s.sectionIntro}>{config.scopeIntro}</p>

          <div className={s.scopeGrid}>
            <ul className={s.includeList}>
              {config.includes.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={20} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <aside className={s.deliverBox}>
              <h3>{config.deliverTitle}</h3>
              <p>{config.deliverIntro}</p>
              <ul>
                {config.deliverItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Link
                href={checkoutHref}
                onClick={() => trackCheckout("alcance")}
                className={s.primary}
              >
                {config.primaryCta} <ArrowUpRight size={18} />
              </Link>
            </aside>
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.compare}`}>
        <div className={s.wrap}>
          <span className={s.kicker}>Comparativa de soluciones</span>
          <h2>{config.compareTitle}</h2>
          <div className={s.compareGrid}>
            {config.comparisons.map((item) => (
              <Link key={item.href} href={item.href} className={s.compareCard}>
                <div>
                  <small>{item.label}</small>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <span>
                  {item.price} <ArrowUpRight size={17} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="preguntas" className={s.section}>
        <div className={`${s.wrap} ${s.faqWrap}`}>
          <span className={s.kicker}>Dudas frecuentes</span>
          <h2>Lo que necesitas saber antes de activar.</h2>
          <div className={s.faqList}>
            {config.faqs.map((item, i) => (
              <details key={item.question} open={i === 0}>
                <summary>
                  <span>{item.question}</span>
                  <ChevronDown size={20} />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <h2>
            {config.footerStart} <em>{config.footerAccent}</em>
          </h2>
          <Link
            href={checkoutHref}
            onClick={() => trackCheckout("footer")}
            className={s.primary}
          >
            {config.primaryCta} <ArrowUpRight size={19} />
          </Link>
          <nav aria-label="Pie de página">
            <Link href="/">ActivaQR ↑</Link>
            <Link href="/#demo">Cómo funciona</Link>
            <Link href="/blog">Guías</Link>
            <Link href="/#editar">Acceso de clientes</Link>
            <Link href="/privacidad">Privacidad</Link>
            <Link href="/terminos">Términos</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
