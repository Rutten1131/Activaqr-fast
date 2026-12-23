---
name: activaqr-interlinking
description: "Relacionar guías de ActivaQR por intención, detectar artículos huérfanos, decidir actualizaciones o fusiones y conducir al producto apropiado."
---

# Interlinking y blog

Usar [articulos.json](references/articulos.json) como propuesta editorial con identificadores estables y [rutas.json](../activaqr-home/references/rutas.json) para destinos. El estado real sale de lib/blog-data.ts, app/blog/page.tsx, app/blog/[slug]/page.tsx, componentes y HTML. Ejecutar desde la raíz con Node y las dependencias instaladas:

```sh
node .agent/skills/activaqr-interlinking/scripts/revisar.cjs
node .agent/skills/activaqr-interlinking/scripts/revisar.cjs 9
```

El script revisa el plan frente al código local, no demuestra qué enlaces están publicados. Con cada alta, añadir ID nuevo, slug, decisión, asunto, intervención, destino y enlaces. No reutilizar IDs. Para cambiar una ruta revisar las entradas que recibe. Actualizar los ejemplos si se retira una guía.

## Cómo construir los enlaces

- El índice conecta con cada guía. Las páginas de venta enlazan a la guía que resuelve su objeción y ofrecen retorno directo al producto. La home destaca 23, 14 y 09. Conservar enlaces que ya sean útiles. En artículos, elegir un siguiente paso comercial claro y dos lecturas que respondan preguntas distintas cuando proceda. Sustituir la selección por orden de publicación de relatedPosts por afinidad editorial. Cuidar que la navegación primaria no dependa de JS.
- Entregar origen, pregunta, texto de enlace natural, ubicación, URL final, enlace de vuelta y evento. Para 09, después del ejemplo de la bolsa, «ver cómo llega un pedido por WhatsApp» conduce a Catálogo. Relacionar 18 para el chat y 19 para diferenciar el pago. En Catálogo, junto a «¿cómo vuelven a pedir?», devolver a 09. Evitar enlaces «aquí», UTM internos, enlaces a sí misma y cadenas de redirecciones.
- Priorizar la precisión de 03, 06 y 21 y la reescritura de 23, 14, 22 y 09. La propuesta de Feria 01 redirige y queda fuera del circuito editorial. Revisar 04/21, 05/07 y 16/08 con consultas, enlaces y conversiones antes de fusionar. Conservar ambas si sirven necesidades distintas. Si se autoriza consolidar, integrar lo útil, redirigir permanentemente, actualizar índice, relacionados y mapa, preservar parámetros válidos y probar la URL antigua.
- Verificar enlaces reales en HTML servido, canonical y respuesta final, enlaces rotos, páginas sin entradas útiles y ruta hacia conversión. En informes separar sugerencias del JSON de implementación efectiva. Medir clics hacia producto y compras o reuniones asistidas. Los clics de redes se etiquetan en origen según ../activaqr-redes/SKILL.md.
