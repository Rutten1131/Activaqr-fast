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
                <small>Cocina integral · María Torres</small>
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

      {variant === "memoria" && (
        <>
          <PhoneFrame brandName={brandName}>
            <div className="pdr-notification">
              <span className="pdr-notification__icon">✓</span>
              <div>
                <strong>Observación registrada</strong>
                <span>3.º B · Convivencia · 09:15</span>
              </div>
            </div>
            <div className="pdr-agenda">
              <span>Expediente del estudiante</span>
              <strong>Antecedentes y evidencias</strong>
              <small>Consulta por fecha, curso o estudiante</small>
            </div>
          </PhoneFrame>
          <div className="pdr-floating-card pdr-floating-card--quote">
            <span>Registro confirmado</span>
            <strong>Con contexto</strong>
            <small>Evidencia adjunta y seguimiento abierto</small>
          </div>
        </>
      )}

      {variant === "seguimiento" && (
        <>
          <PhoneFrame brandName={brandName}>
            <div className="pdr-task-phone">
              <span>Seguimiento de compromiso</span>
              <strong>Reunión con representante</strong>
              <small>Responsable: Tutoría · 12:00</small>
              <div className="pdr-task-phone__status">Pendiente</div>
            </div>
          </PhoneFrame>
          <div className="pdr-floating-card pdr-floating-card--check">
            <span>Decisión del acta</span>
            <strong>Verificada</strong>
            <small>Fecha, responsable y resultado</small>
          </div>
        </>
      )}

      {variant === "tiempo" && (
        <>
          <PhoneFrame brandName={brandName}>
            <div className="pdr-agenda">
              <span>Informe docente</span>
              <strong>Listo para revisar</strong>
              <small>Generado desde los registros del período</small>
            </div>
            <div className="pdr-notification">
              <span className="pdr-notification__icon">↑</span>
              <div>
                <strong>Más tiempo para acompañar</strong>
                <span>Menos informes reconstruidos desde cero</span>
              </div>
            </div>
          </PhoneFrame>
          <div className="pdr-floating-card pdr-floating-card--team">
            <span>Juntas de curso</span>
            <strong>Información organizada</strong>
            <small>Decisiones y actas con seguimiento</small>
          </div>
        </>
      )}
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
            <p>Cocina integral · María Torres</p>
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
            <div><span className="pdr-avatar">JR</span><div className="pdr-task-list__text">Preparar cotización<small>José · Obra Norte</small></div><span>En curso</span></div>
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
          <div className="pdr-file-result"><span className="pdr-file-result__icon">IMG</span><div><strong>Entrega-108.jpg</strong><small>María Torres</small></div></div>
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

      {id === "registrar-voz" && (
        <DashboardFrame title="Registrar observación">
          <div className="pdr-voice-note">
            <span className="pdr-voice-note__play">▶</span>
            <div className="pdr-waveform" aria-hidden="true">
              {Array.from({ length: 22 }, (_, index) => (
                <span key={index} style={{ height: `${20 + ((index * 17) % 70)}%` }} />
              ))}
            </div>
            <small>0:22</small>
          </div>
          <div className="pdr-draft">
            <div><span>Observación organizada</span><strong>3.º B</strong></div>
            <p>Curso y estudiante identificados · Confirma antes de guardar</p>
            <span className="pdr-draft__button">Confirmar y guardar</span>
          </div>
        </DashboardFrame>
      )}

      {id === "expediente-estudiante" && (
        <DashboardFrame title="Expediente del estudiante">
          <div className="pdr-task-list">
            <div><span className="pdr-avatar">AN</span><div className="pdr-task-list__text">Antecedentes y observaciones<small>3.º B · Últimos 30 días</small></div><strong>4</strong></div>
            <div><span className="pdr-avatar">EV</span><div className="pdr-task-list__text">Evidencias y versiones<small>Adjuntos y aportes registrados</small></div><span>6</span></div>
            <div><span className="pdr-avatar">SE</span><div className="pdr-task-list__text">Compromisos y evolución<small>Seguimiento en curso</small></div><span>2</span></div>
          </div>
        </DashboardFrame>
      )}

      {id === "seguimiento-compromisos" && (
        <DashboardFrame title="Compromisos">
          <div className="pdr-calendar-row is-active"><span>Hoy</span><div>Reunión con representante<small>Responsable · Verificado</small></div></div>
          <div className="pdr-calendar-row"><span>Vie</span><div>Entrega de informe<small>Tutoría · En curso</small></div></div>
          <div className="pdr-calendar-row"><span>Lun</span><div>Seguimiento en aula<small>Docente · Necesita atención</small></div></div>
          <div className="pdr-inline-alert">2 compromisos requieren atención</div>
        </DashboardFrame>
      )}

      {id === "juntas-curso" && (
        <DashboardFrame title="Junta de curso">
          <div className="pdr-calendar-row is-active"><span>Acta</span><div>Decisiones de la reunión<small>Generada automáticamente</small></div></div>
          <div className="pdr-calendar-row"><span>01</span><div>Acuerdo de acompañamiento<small>Responsable: Tutoría · 12/05</small></div></div>
          <div className="pdr-calendar-row"><span>02</span><div>Revisión de estrategia<small>Seguimiento programado</small></div></div>
          <div className="pdr-inline-alert">Seguimiento listo para la próxima sesión</div>
        </DashboardFrame>
      )}

      {id === "escuchar-a-todos" && (
        <DashboardFrame title="Voces de la comunidad">
          <div className="pdr-task-list">
            <div><span className="pdr-avatar">ES</span><div className="pdr-task-list__text">Estudiante<small>Versión registrada · 10:20</small></div><span>Nuevo</span></div>
            <div><span className="pdr-avatar">DO</span><div className="pdr-task-list__text">Docente<small>Observación con contexto</small></div><strong>Revisada</strong></div>
            <div><span className="pdr-avatar">RE</span><div className="pdr-task-list__text">Representante<small>Respuesta documentada</small></div><span>Recibida</span></div>
          </div>
        </DashboardFrame>
      )}

      {id === "informes-docentes" && (
        <DashboardFrame title="Informe docente">
          <div className="pdr-draft">
            <div><span>Borrador generado</span><strong>Listo</strong></div>
            <p>Informe del período · 3.º B · Basado en los registros existentes</p>
            <span className="pdr-draft__button">Revisar y aprobar</span>
          </div>
          <div className="pdr-inline-alert">El profesor revisa antes de emitir</div>
        </DashboardFrame>
      )}

      {id === "alertas-analisis" && (
        <DashboardFrame title="Alertas y análisis">
          <div className="pdr-metrics">
            <div><span>Observaciones</span><strong>12</strong></div>
            <div><span>Cambio de patrón</span><strong>3</strong></div>
            <div><span>Para revisar</span><strong>2</strong></div>
          </div>
          <div className="pdr-inline-alert">Situación que merece revisión y acompañamiento</div>
        </DashboardFrame>
      )}

      {id === "aprender-resultados" && (
        <DashboardFrame title="Aprender de los resultados">
          <div className="pdr-metrics">
            <div><span>Hipótesis</span><strong>4</strong></div>
            <div><span>Intervenciones</span><strong>4</strong></div>
            <div><span>Mejor resultado</span><strong>3</strong></div>
          </div>
          <div className="pdr-inline-alert">Las estrategias con mejores resultados se identifican y comparan</div>
        </DashboardFrame>
      )}
    </div>
  );
}