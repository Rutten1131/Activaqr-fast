# Agentes de ActivaQR2 (Protocolo BeSync Local)

Este proyecto utiliza una arquitectura de agentes coordinados por **Antigravity**. Siguiendo el **Protocolo BeSync**, este archivo actúa como el módulo de ADN local que se conecta a la gobernanza global.

## 🧠 Skill Madre (Fuente de Verdad)

La **Skill Madre** contiene la visión estratégica, terminología oficial y el "Córtex" del negocio. **NIVEL 2 obligatorio** para modificaciones de negocio.

*   **[Master Cortex (Skill Madre)](.agent/skills/master-cortex/SKILL.md)**

## 🛠️ Skills de Identidad y Técnica (Local)

| Habilidad | Ubicación | Función |
| :--- | :--- | :--- |
| **Fable Protocol** | [.agent/skills/fable-protocol/](.agent/skills/fable-protocol/SKILL.md) | Método de trabajo. Punto 0 obligatorio para tareas no-trivial. |
| **ADN ActivaQR** | [.agent/skills/dna/](.agent/skills/dna/SKILL.md) | Precios, escalera de valor y psicología v3. |
| **Branding & UI** | [.agent/skills/branding/](.agent/skills/branding/SKILL.md) | Paleta Tomato/Navy y reglas de estilo. |
| **Hero Standard** | [.agent/skills/hero-ui-standard/](.agent/skills/hero-ui-standard/SKILL.md) | Estándar de proporciones UX para cabeceras. |
| **Frontend Lux** | [.agent/skills/frontend-lux/](.agent/skills/frontend-lux/SKILL.md) | Guía de diseño de lujo y legibilidad premium. |
| **The Architect** | [.agent/skills/the-architect/](.agent/skills/the-architect/SKILL.md) | Generador de Blueprints con ADN ActivaQR. |
| **Contrato Onboarding** | [.agent/skills/contrato-onboarding/](.agent/skills/contrato-onboarding/SKILL.md) | Módulo de Contrato y Onboarding. Firma digital, subida de materiales, metadatos forenses. |

## 🚀 Protocolo de Ejecución ActivaQR

0.  **Fase 0 (Método Fable):** Antes de cualquier tarea no-trivial, aplicar el **[Fable Protocol](.agent/skills/fable-protocol/SKILL.md)**. Es el punto de partida obligatorio.
1.  **Fase 1 (Consulta):** Antes de modificar lógica de negocio, invocar el **Master Cortex** (Nivel 2 BeSync).
2.  **Consistencia de Marca:** Toda nueva UI debe validar contra `hero-ui-standard` y `branding`.
3.  **No Contaminación:** Prohibido usar terminología de otros proyectos (ej: Aquatech) en este repositorio.
4.  **Prioridad Local:** Las skills en `.agent/skills/` sobrescriben cualquier comportamiento global equivalente.
5.  **Header Global Inteligente:** Toda la web pública de ActivaQR usa un único header global tipo hamburguesa ([components/Navbar.tsx](components/Navbar.tsx)) con **estética rectangular/editorial** (sin píldoras redondeadas), visible al inicio en páginas interiores, oculto al bajar y visible nuevamente al hacer scroll hacia arriba o llegar al final de la página.
6.  **Hero Móvil (Imagen Primero):** En todas las páginas públicas (con excepción de la home `/`), en móvil la imagen grande del hero debe mostrarse **primero** y el texto debajo.

## Reforma de ActivaQR · Guía para Abel

Aplicar el protocolo local anterior. Si el encargo combina áreas, es una auditoría integral o prepara una entrega, abrir primero [activaqr-coordinador](.agent/skills/activaqr-coordinador/SKILL.md). Para consultas aisladas usar el módulo pertinente. La [ficha vigente de portada](.agent/skills/activaqr-home/references/portada.json) documenta la versión multisectorial, que sustituye el boceto clásico en la portada principal.

 Las rutas de esta sección son relativas al repositorio. Si una skill no aparece en el selector del asistente, abrir su SKILL.md directamente. Seleccionar solo los módulos pertinentes al encargo. En planificación, entregar la propuesta sin cambiar el frontend. Una solicitud de redacción no autoriza publicación ni mensajes.

| Cuando el pedido trate de… | Consultar | Resultado esperado |
|---|---|---|
| Demanda, consultas y país | [activaqr-mercado](.agent/skills/activaqr-mercado/SKILL.md) | Evidencia e intención |
| Textos, lenguaje regional y FAQ | [activaqr-redaccion](.agent/skills/activaqr-redaccion/SKILL.md) | Mensaje natural y acción comprobable |
| CRM, Search Console, Zernio y compras | [activaqr-analitica](.agent/skills/activaqr-analitica/SKILL.md) | Embudo y ventas conciliadas |
| Arquitectura de portada, productos, sectores y guías | [activaqr-home](.agent/skills/activaqr-home/SKILL.md) | Bloques, mensajes, ejemplos y destinos |
| Producto, precio, contratación o piloto | [activaqr-ventas](.agent/skills/activaqr-ventas/SKILL.md) | Promesa comprobable y cierre correcto |
| Interfaz, comportamiento móvil o animación | [activaqr-ux-ui](.agent/skills/activaqr-ux-ui/SKILL.md) | Estados visuales, accesibilidad y pruebas |
| Intención, URL, metadatos, Schema y rastreo | [activaqr-seo](.agent/skills/activaqr-seo/SKILL.md) | Ficha de búsqueda y diagnóstico técnico |
| Artículos, enlaces internos o fusiones | [activaqr-interlinking](.agent/skills/activaqr-interlinking/SKILL.md) | Enlaces con contexto y regreso a la oferta |
| Redes, guiones, UTM y medición comercial | [activaqr-redes](.agent/skills/activaqr-redes/SKILL.md) | Borrador, URL de campaña y resultado medible |

**Ejemplo para empezar sin historial.** «Planifica una pieza sobre el segundo pedido de un restaurante. Traza los enlaces de la guía 09, prepara su ficha SEO y comprueba que conduce al plan correcto. No publiques». Combinar redes, interlinking, SEO y ventas. Entregar la secuencia con enlaces, evidencia y pendientes. Si se cambia la interfaz, añadir UX/UI. Para rediseñar la portada iniciar el recorrido de la coordinadora.

**Fuentes compartidas.** El [mapa de ofertas](.agent/skills/activaqr-home/references/rutas.json) y las [decisiones editoriales](.agent/skills/activaqr-interlinking/references/articulos.json) son propuestas mantenibles. Los IDs editoriales son estables. Verificar rutas, precios y funciones contra la versión local y la publicación correspondiente. Ejecutar desde la raíz `node .agent/skills/activaqr-interlinking/scripts/revisar.cjs 9` para inspeccionar un recorrido, o sin número para revisar el inventario completo. Requiere TypeScript del proyecto.

Para el contexto de la reforma consultar el [mapa visual](docs/mapa-intenciones-activaqr.html), el [plan visual y editorial](docs/plan-visual-y-blog.pdf) y la [estrategia](docs/plan-posicionamiento-seo-y-ventas-activaqr.md) si están disponibles. Para transferir las instrucciones a otra copia incluir este AGENTS.md y las carpetas .agent/skills/activaqr-* junto a las skills locales existentes.
