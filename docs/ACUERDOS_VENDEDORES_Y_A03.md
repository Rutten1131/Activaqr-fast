# Acuerdos Comerciales de ActivaQR (Vendedores y Comercio Asociado A03)

Este documento respalda los textos vigentes de aceptación digital en `/admin/vendedor` (implementados en `lib/agreements.ts`, `components/vendedor/ContractModal.tsx` y `app/api/seller/accept-terms/route.ts`).

---

## 1. Comercio Asociado A03 (`comercio_a03` · Versión `A03-2026-v1`)

> **Acuerdo de comercio asociado ActivaQR**
>
> Hola, `[nombre]`. Desde `[negocio]` puedes recomendar Contacto Digital a tus clientes. En tu panel podrás consultar las ventas que se atribuyan a tu código y el estado de tus comisiones.
>
> **Cómo recomendar.** Cuando alguien quiera su propio Contacto Digital, comparte tu enlace o QR de recomendación. Para participar como comercio asociado no necesitas formar un equipo ni cumplir una cuota mensual.
>
> **Cuánto recibes.** Por cada alta nueva de Contacto Digital atribuida a tu código y cuyo pago confirme ActivaQR, recibes el 15 % del precio base sin IVA. Con el precio anual de USD 35 más IVA, tu comisión es de USD 5,25 por venta. Esta modalidad no incluye comisiones por renovaciones ni por otros productos.
>
> **Cuándo se paga.** El cliente paga por los canales oficiales de ActivaQR. Una solicitud pendiente todavía no genera comisión. ActivaQR (Regístrame Ya) liquidará las comisiones verificadas de forma quincenal mediante transferencia bancaria a la cuenta registrada. Si una venta se anula o se devuelve, podrás consultar el ajuste de esa operación en tu panel.
>
> **Uso responsable.** Comparte información veraz, respeta los datos de tus clientes y utiliza únicamente tu código asignado. Si detectas una venta faltante o un importe incorrecto, comunícate con Soporte oficial de ActivaQR (WhatsApp +593 96 342 5323 o soporte@activaqr.com) e indica la referencia del pedido.
>
> Puedes consultar el acuerdo y el aviso de privacidad en tu panel (`/privacidad`). Al aceptar, recibirás una copia por correo.
>
> ☐ He leído y acepto el acuerdo de comercio asociado de ActivaQR.
>
> **Aceptar y entrar a mi panel** · Volver sin aceptar

---

## 2. Líder Oficial / Vendedor (`lider` · Versión `LIDER-2026-v2` / `vendedor` · Versión `VENDEDOR-2026-v2`)

El documento de aceptación une el **Acuerdo de Rendimiento Comercial** (Reglas N° 1 y N° 2) con el **Acuerdo de comercio asociado ActivaQR** descrito en la sección 1.

- **Regla N° 1 — Cuota Mínima Acumulativa (Líderes):**
  - Escala de comisiones por ventas confirmadas:
    - 15 %: de 1 a 29 ventas.
    - 30 %: de 30 a 99 ventas (hasta antes de llegar a 100 ventas).
    - 40 %: de 100 a 199 ventas.
    - 50 %: de 200 ventas en adelante.
  - Mínimo requerido: 30 contactos digitales vendidos directamente al mes.
  - Si cumple (`>= 30`): suma ventas de su red de Asesores para subir rango al 40 % o 50 % y cobra el diferencial.
  - Si no cumple (`< 30`): rango limitado a la escala inicial del 15 % (de 1 a 29 ventas) basado únicamente en ventas propias.
- **Regla N° 2 — Flujo Financiero y Ética:**
  - Todos los pagos ingresan a cuentas oficiales de la matriz ("Regístrame Ya" / ActivaQR).
  - Suplantar identidad, registrar clientes falsos o alterar localizaciones es causal de eliminación inmediata sin cobro de comisiones pendientes.
- **Acuerdo de comercio asociado ActivaQR:**
  - Se incluye el mismo texto de recomendación de Contacto Digital, comisión del 15 % sobre la base sin IVA (USD 5,25 sobre USD 35), liquidación quincenal por transferencia bancaria, uso responsable y canal de soporte de la sección 1.

---

## 3. Asesor de Ventas (`asesor` · Versión `ASESOR-2026-v2`)

El documento de aceptación une el **Acuerdo de Rendimiento Comercial** de Asesores con el **Acuerdo de comercio asociado ActivaQR** descrito en la sección 1.

- **Regla N° 1 — Rendimiento de Campo (Asesores):**
  - Cuota semanal: mínimo 20 visitas presenciales validadas vía GPS en la plataforma.
  - Conversión esperada: cierre mínimo de 5 ventas directas mensuales.
  - Auditoría de coordenadas por ActivaQR y el Líder.
- **Regla N° 2 — Flujo Financiero y Ética:**
  - Mismas reglas de transparencia financiera y veracidad de información.
- **Acuerdo de comercio asociado ActivaQR:**
  - Se incluye el mismo texto de la sección 1.

---

## Registro en Base de Datos

Cada aceptación queda guardada en la tabla `registraya_seller_terms_acceptances` con `seller_id`, `modalidad`, `version`, `texto_aceptado`, `accepted_at` y estado del envío por correo (`email_sent`, `email_sent_at`, `email_error`), conservando siempre el historial de aceptaciones anteriores.
