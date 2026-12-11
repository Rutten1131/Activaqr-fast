import { navigation, WHATSAPP_URL } from "../../pdr-content";

export default function PdrFooter() {
  return (
    <footer className="pdr-footer">
      <div className="pdr-container pdr-footer__inner">
        <a className="pdr-footer__brand" href="#inicio">
          all · Sistema de gestión por Voz
        </a>
        <nav aria-label="Navegación del pie">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a
          className="pdr-footer__phone"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          +593 96 341 0409
        </a>
      </div>
      <div className="pdr-container pdr-footer__bottom">
        <span>© {new Date().getFullYear()} · all</span>
        <span>Cotizaciones · Citas · Tareas · Producción</span>
      </div>
    </footer>
  );
}