# Alcance de las pruebas

- Diez skills verificadas con quick_validate y control de sus enlaces locales. Se comprobó el inventario contra el código de 27 registros y 52 relaciones propuestas.
- HTML de desarrollo de la portada aprobado por portada.py. Diez alteraciones deliberadas se detectaron y el control de publicación rechazó la vista previa.
- Aplicación y reversión de los tres parches en una copia aislada de los archivos de la base. Comprobación de integridad de los recursos de la vista previa, rutas de dominios de clientes y ausencia del schema genérico en el layout corregido.
- Transpilación de 16 archivos TypeScript. Renderizado React aislado con sustitutos de imagen, enlace, estilos, animación y modal. Verificados H1 único, seis FAQ más selector sectorial, acceso de clientes y ausencia del selector clásico en la raíz propuesta.
- Verificador de 32 rutas probado con respuestas simuladas válidas y una canónica errónea.

Estos controles no certifican una compilación completa de Next, las interacciones de la raíz integrada, las 32 respuestas reales, el pago, la indexación ni el acceso a servicios externos. Usar INSTALAR.md y los manuales 03 y 05 antes de activar la versión pública.
