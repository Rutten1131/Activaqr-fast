import type { ReactNode } from "react";

function PhoneFrame({
  children,
  brandName = "all",
}: {
  children: ReactNode;
  brandName?: string;
}) {
  return (
    <div className="pdr-phone">
      <div className="pdr-phone__speaker" aria-hidden="true" />
      <div className="pdr-phone__screen">
        <div className="pdr-phone__status" aria-hidden="true">
          <span>09:41</span>
          <span>● ● ▰</span>
        </div>
        <div className="pdr-phone__appbar">
          <strong>{brandName}</strong>
          <span>•••</span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function HeroVisual({
  variant,
  brandName = "all",
}: {
  variant: string;
  brandName?: string;
}) {
  return (
    <div className={`pdr-scene pdr-scene--${variant}`} aria-hidden="true">
      <div className="pdr-scene__halo" />
      {variant === "cotizaciones" && (
        <>
          <PhoneFrame brandName={brandName}>
            <div className="pdr-quote-phone">
              <div className="pdr-quote-phone__voice">
                <span className="pdr-quote-phone__play">▶</span>
                <div>
                  <strong>Nota de voz</strong>
                  <small>“Cotiza una cocina integral…”</small>
                </div>
                <span>0:18</span>
              </div>
              <div className="pdr-quote-phone__draft">
                <span>Borrador #024</span>
                <strong>USD 480,00</strong>
                <small>Cocina integral · Cliente de prueba</small>
                <span className="pdr-quote-phone__button">Aprobar y enviar</span>
              </div>
            </div>
          </PhoneFrame>
          <div className="pdr-floating-card pdr-floating-card--quote">
            <span>Lista para revisar</span>
            <strong>USD 480,00</strong>
            <small>Tú apruebas antes de enviar</small>
          </div>
        </>
      )}

      {variant === "visitas" && (
        <>
          <PhoneFrame brandName={brandName}>
            <div className="pdr-notification">
              <span className="pdr-notification__icon">20</span>
              <div>
                <strong>En 20 min · Visita a cliente</strong>
                <span>Medición en domicilio · 10:00</span>
              </div>
            </div>
            <div className="pdr-agenda">
              <span>Agenda de hoy</span>
              <strong>Visita a cliente</strong>
              <small>10:00 · Confirmada por WhatsApp</small>
            </div>
          </PhoneFrame>
          <div className="pdr-floating-card pdr-floating-card--check">
            <span>Recordatorio enviado</span>
            <strong>Visita confirmada</strong>
            <small>A quien tiene que ir</small>
          </div>
        </>
      )}

      {variant === "tareas" && (
        <>
          <PhoneFrame brandName={brandName}>
            <div className="pdr-task-phone">
              <span>Tu tarea de hoy</span>
              <strong>Confirmar entrega</strong>
              <small>Cliente · Pedido #108</small>
              <div className="pdr-task-phone__status">Pendiente</div>
            </div>
          </PhoneFrame>
          <div className="pdr-floating-card pdr-floating-card--team">
            <span>Encargo asignado</span>
            <strong>María · Entrega</strong>
            <small>El dueño puede ver el estado</small>
          </div>
        </>
      )}
      <span className="pdr-scene__caption">Datos ficticios</span>
    </div>
  );
}

function DashboardFrame({
  title,
  brandName = "all",
  children,
}: {
  title: string;
  brandName?: string;
  children: ReactNode;
}) {
  return (
    <div className="pdr-dashboard">
      <div className="pdr-dashboard__bar" aria-hidden="true">
        <span />
        <span />
        <span />
        <small>Vista de demostración</small>
      </div>
      <div className="pdr-dashboard__body">
        <aside className="pdr-dashboard__sidebar" aria-hidden="true">
          <span className="is-active" />
          <span />
          <span />
          <span />
          <span />
        </aside>
        <div className="pdr-dashboard__main">
          <div className="pdr-dashboard__heading">
            <span>{brandName}</span>
            <strong>{title}</strong>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function FramedImageVisual({
  src,
  alt,
  title,
  brandName,
  caption = "Vista del sistema",
  priority = false,
}: {
  src: string;
  alt: string;
  title: string;
  brandName: string;
  caption?: string;
  priority?: boolean;
}) {
  return (
    <div className="pdr-scene">
      <div className="pdr-scene__halo" />
      <DashboardFrame title={title} brandName={brandName}>
        <img
          src={src}
          alt={alt}
          className="pdr-visual-image"
          loading={priority ? "eager" : "lazy"}
        />
      </DashboardFrame>
      <span className="pdr-scene__caption">{caption}</span>
    </div>
  );
}

export function DemoVisual({
  id,
  brandName = "all",
}: {
  id: string;
  brandName?: string;
}) {
  return (
    <div className={`pdr-demo-visual pdr-demo-visual--${id}`}>
      {id === "ventas" && (
        <DashboardFrame title="Ventas y caja">
          <div className="pdr-metrics">
            <div><span>Ventas hoy</span><strong>USD 1.284</strong></div>
            <div><span>Por cobrar</span><strong>USD 420</strong></div>
            <div><span>Cierre de caja</span><strong>USD 960</strong></div>
          </div>
          <div className="pdr-bars" aria-hidden="true">
            <span style={{ height: "38%" }} />
            <span style={{ height: "64%" }} />
            <span style={{ height: "48%" }} />
            <span style={{ height: "82%" }} />
            <span style={{ height: "70%" }} />
            <span style={{ height: "92%" }} />
          </div>
        </DashboardFrame>
      )}

      {id === "cotizaciones" && (
        <DashboardFrame title="Nueva cotización">
          <div className="pdr-voice-note">
            <span className="pdr-voice-note__play">▶</span>
            <div className="pdr-waveform" aria-hidden="true">
              {Array.from({ length: 22 }, (_, index) => (
                <span key={index} style={{ height: `${20 + ((index * 17) % 70)}%` }} />
              ))}
            </div>
            <small>0:18</small>
          </div>
          <div className="pdr-draft">
            <div><span>Borrador preparado</span><strong>USD 480,00</strong></div>
            <p>Cocina integral · Cliente de prueba</p>
            <span className="pdr-draft__button">Aprobar y enviar</span>
          </div>
        </DashboardFrame>
      )}

      {id === "citas" && (
        <DashboardFrame title="Agenda">
          <div className="pdr-calendar-row"><span>09:00</span><div>Revisión de pedido<small>Completada</small></div></div>
          <div className="pdr-calendar-row is-active"><span>10:00</span><div>Visita a cliente<small>Recordatorio enviado</small></div></div>
          <div className="pdr-calendar-row"><span>12:30</span><div>Llamada de seguimiento<small>Confirmada</small></div></div>
          <div className="pdr-inline-alert">En 20 min · Visita a cliente</div>
        </DashboardFrame>
      )}

      {id === "tareas" && (
        <DashboardFrame title="Tareas del equipo">
          <div className="pdr-task-list">
            <div><span className="pdr-avatar">MG</span><div className="pdr-task-list__text">Confirmar entrega<small>María · Pedido #108</small></div><strong>Hecha</strong></div>
            <div><span className="pdr-avatar">JR</span><div className="pdr-task-list__text">Preparar cotización<small>José · Cliente de prueba</small></div><span>En curso</span></div>
            <div><span className="pdr-avatar">AL</span><div className="pdr-task-list__text">Revisar material<small>Ana · Orden #042</small></div><span>Pendiente</span></div>
          </div>
        </DashboardFrame>
      )}

      {id === "produccion" && (
        <DashboardFrame title="Orden #042">
          <div className="pdr-production">
            <div className="is-done"><span>01</span><strong>Corte</strong><small>Completado</small></div>
            <div className="is-active"><span>02</span><strong>Armado</strong><small>Responsable actual</small></div>
            <div><span>03</span><strong>Entrega</strong><small>Siguiente paso</small></div>
          </div>
          <div className="pdr-inline-alert">La orden pasó al siguiente responsable</div>
        </DashboardFrame>
      )}

      {id === "materiales" && (
        <DashboardFrame title="Inventario">
          <div className="pdr-stock">
            <div><span>Cable 2.5 mm</span><strong>8 m</strong><small>Mínimo: 20 m</small></div>
            <div className="pdr-stock__alert">Stock bajo</div>
          </div>
          <div className="pdr-stock-row"><span>Conectores</span><strong>46 unidades</strong></div>
          <div className="pdr-stock-row"><span>Cinta aislante</span><strong>12 unidades</strong></div>
        </DashboardFrame>
      )}

      {id === "archivos" && (
        <DashboardFrame title="Archivos de clientes">
          <div className="pdr-search-voice">“Busca el comprobante de Distribuidora Norte”</div>
          <div className="pdr-file-result">
            <span className="pdr-file-result__icon">PDF</span>
            <div><strong>Comprobante-024.pdf</strong><small>Distribuidora Norte · Encontrado</small></div>
            <span>Abrir</span>
          </div>
          <div className="pdr-file-result"><span className="pdr-file-result__icon">IMG</span><div><strong>Entrega-108.jpg</strong><small>Cliente de prueba</small></div></div>
        </DashboardFrame>
      )}

      {id === "permisos" && (
        <DashboardFrame title="Permisos del equipo">
          <div className="pdr-permissions">
            <div><span>Dueño</span><strong>Acceso completo</strong><small>Ventas, caja, equipo y configuración</small></div>
            <div><span>Colaborador</span><strong>Acceso limitado</strong><small>Solo sus tareas y consultas autorizadas</small></div>
          </div>
          <div className="pdr-inline-alert">Cada persona ve únicamente lo que le corresponde</div>
        </DashboardFrame>
      )}
    </div>
  );
}