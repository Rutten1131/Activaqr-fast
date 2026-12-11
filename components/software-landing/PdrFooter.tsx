import type { SoftwareLandingConfig } from "./types";

export default function PdrFooter({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  return (
    <footer className="pdr-footer">
      <div className="pdr-container pdr-footer__inner">
        <a className="pdr-footer__brand" href="#inicio">
          {config.brand.name} · {config.brand.tagline}
        </a>
        <nav aria-label="Navegación del pie">
          {config.navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a
          className="pdr-footer__phone"
          href={config.whatsapp.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {config.whatsapp.phoneDisplay}
        </a>
      </div>
      <div className="pdr-container pdr-footer__bottom">
        <span>
          © {new Date().getFullYear()} · {config.brand.copyrightName}
        </span>
        <span>{config.brand.footerSummary}</span>
      </div>
    </footer>
  );
}
