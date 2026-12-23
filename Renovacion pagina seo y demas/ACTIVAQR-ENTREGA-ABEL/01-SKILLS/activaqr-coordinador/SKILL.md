---
name: activaqr-coordinador
description: Coordinar el trabajo comercial de ActivaQR cuando cruza estrategia, UX/UI, SEO, enlazado, redes o ventas. Usar para auditorías integrales, nuevas páginas y entregas a Abel.
---

# Coordinación de ActivaQR

Aplica el protocolo de AGENTS.md y las instrucciones más recientes del responsable. Esta skill organiza decisiones en un solo encargo. No requiere delegar ni ejecutar todos los módulos.

## Decisiones comunes

Antes de crear una URL consulta [Mercado](../activaqr-mercado/SKILL.md) y el plan de posicionamiento. Asigna intención y destino con Arquitectura y SEO. Para cualquier texto pasa el alcance confirmado por Ventas a [Redacción](../activaqr-redaccion/SKILL.md) antes del diseño. Cierra cada recorrido con [Analítica](../activaqr-analitica/SKILL.md). Para una consulta puntual usa solo los pasos necesarios. Entrega un único resultado con evidencia, decisión, archivos, pruebas y límites.

## Qué consultar y cuándo

Empieza con una frase que identifique comprador, intención, página, acción y modo de trabajo (planificación, auditoría, implementación local o publicación autorizada). Consulta las skills en este orden según el caso. Cada paso usa el resultado del anterior.

| Pedido | Recorrido de trabajo |
|---|---|
| Home o reforma integral | [Arquitectura](../activaqr-home/SKILL.md) define rutas → [SEO](../activaqr-seo/SKILL.md) asigna consultas → [Ventas](../activaqr-ventas/SKILL.md) verifica promesa y plan → [UX/UI](../activaqr-ux-ui/SKILL.md) diseña estados → [Interlinking](../activaqr-interlinking/SKILL.md) revisa ida y vuelta → SEO comprueba HTML |
| Producto o sector | Ventas define compra o reunión → SEO comprueba si ya existe la página → UX/UI si hay interfaz → Interlinking conecta guías y oferta. Para software consultar la plantilla sectorial indicada en Ventas |
| Guía o fusión | SEO contrasta intención y señales históricas → Interlinking busca solapamientos y entradas → Ventas valida la siguiente acción. Una consulta específica puede entrar directamente al producto |
| Campaña | [Redes](../activaqr-redes/SKILL.md) identifica público y origen → Interlinking escoge guía o página directa → Ventas verifica producto final → Redes conserva atribución y define la medición. Añadir SEO si cambia contenido indexable |
| Cambio aislado | Abrir solo el módulo específico. Si el cambio altera un destino, promesa o superficie pública, comprobar también esa dependencia |

## Cruzar el plan con la realidad

- Para la portada, empezar por [la ficha vigente](../activaqr-home/references/portada.json). Contrastar [rutas](../activaqr-home/references/rutas.json), [artículos por ID](../activaqr-interlinking/references/articulos.json), docs/plan-posicionamiento-seo-y-ventas-activaqr.md y el HTML servido. El prototipo es /nueva-home. La raíz y los dominios de clientes tienen funciones distintas.
- Ante diferencias, separar lo pedido, lo implementado y lo comprobado. Una decisión posterior aprobada actualiza la ficha, la skill y el plan. Una divergencia accidental se registra o corrige según alcance. No mover objetivos para hacer pasar una prueba. El precio y el plan deben coincidir con el cobro vigente.
- Resolver tensiones explícitamente. El titular emocional puede convivir con la categoría visible y el título de búsqueda. Los nombres de oficios animados aportan identificación visual. No justifican páginas repetidas por oficio. Si una animación impide leer, navegar o elegir, ofrecer el recorrido estático. Mantener la ficha directa y el chat de WhatsApp como recorridos distintos.
- No convertir una auditoría en un despliegue. Si no se dispone de Search Console, analítica o dispositivos, avanzar con el código, el HTML y las pruebas posibles. Señalar qué afirmaciones quedan pendientes.

## Cierre de la tarea

1. Desde la raíz, contrastar el mapa mediante `node .agent/skills/activaqr-interlinking/scripts/revisar.cjs`. Para la portada ejecutar la comprobación descrita en la skill SEO. Si falta un recurso, indicar exactamente qué parte no se pudo verificar.
2. Probar al menos una entrada y una salida relevantes. Ejemplo, guía 09 → Catálogo → registro con plan catalogo. Verificar también el enlace de retorno si lo exige el encargo. Distinguir una ruta propuesta de un enlace visible. Nunca cobrar ni enviar un mensaje de prueba a un tercero sin autorización.
3. Para cierre comercial revisar aprobación, rechazo, cancelación, error de red y retorno repetido con datos de prueba. Una pantalla final no confirma un cobro. Comprobar la transacción única en servidor y el origen de campaña sin duplicar ventas.
4. Reportar lo que coincide, lo que difiere, el riesgo, la evidencia, lo cambiado y la siguiente condición para lanzar. Separar “aprobado visualmente”, “verificado en local”, “publicado” e “indexado”. Incluir rutas, comprobaciones reproducibles y archivos requeridos por Abel. El parche de skills no instala el frontend.
