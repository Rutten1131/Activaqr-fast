# Integración reversible en la copia de Abel

Base comprobada en Git, beadab7afed50cc2d8a949aa0e5b80b50280733b. Los parches son acumulativos. Ejecutar desde la raíz del repositorio en PowerShell, con el ZIP extraído como carpeta hermana llamada ACTIVAQR-ENTREGA-ABEL. Antes de comenzar revisar git status y guardar el trabajo propio aparte. Si la base difiere, comprobar cada parche. No forzar la aplicación sobre modificaciones.

~~~powershell
$kit = (Resolve-Path '..\ACTIVAQR-ENTREGA-ABEL').Path
$pasos = Join-Path $kit '07-IMPLEMENTACION'
git status --short
git rev-parse HEAD
git switch -c codex/activaqr-portada
function Instalar-ParcheActivaQR([string]$nombre) {
    $archivo = Join-Path $pasos $nombre
    git apply --check $archivo
    if ($LASTEXITCODE -ne 0) { throw "Revisar diferencias en $nombre" }
    git apply $archivo
    if ($LASTEXITCODE -ne 0) { throw "No se pudo aplicar $nombre" }
}
Instalar-ParcheActivaQR '01-equipo.patch'
~~~

Si ya están las siete skills anteriores, comparar 01-SKILLS con .agent/skills. Integrar únicamente las carpetas activaqr-* y fusionar la tabla de AGENTS.md. Conservar las instrucciones y módulos propios. No instalar ambas variantes. Copiar los documentos que falten y comparar antes de actualizar los existentes.

~~~powershell
New-Item -ItemType Directory -Force docs | Out-Null
Get-ChildItem "$kit\06-PLANIFICACION" -File | ForEach-Object {
    $destino = Join-Path 'docs' $_.Name
    if (!(Test-Path -LiteralPath $destino)) { Copy-Item -LiteralPath $_.FullName -Destination $destino }
}
Copy-Item "$kit\05-MEDICION\medicion-activaqr.md" docs -Confirm
Copy-Item "$pasos\01-equipo.patch" docs\activaqr-skills-abel.patch -Confirm
Instalar-ParcheActivaQR '02-vista-local.patch'
npm ci
node .agent/skills/activaqr-interlinking/scripts/revisar.cjs 9
npm run dev -- --port 3036
~~~

Usar dependencias instaladas si ya corresponden al lockfile. Usar configuración y base de pruebas. Abrir http://localhost:3036/nueva-home en desarrollo. El paso 02 mantiene el sitio original en /. La vista previa queda fuera de producción. En otra consola desde la raíz comprobar el HTML.

~~~powershell
curl.exe -fsS http://localhost:3036/nueva-home -o "$env:TEMP\vista-activaqr.html"
python .agent/skills/activaqr-seo/scripts/portada.py "$env:TEMP\vista-activaqr.html"
~~~

Detener desarrollo con Ctrl+C. En la consola donde se definió la función continuar con el paso 03. Si hay diferencias, abrir git apply --stat sobre el parche, comparar los archivos y trasladar los cambios equivalentes sin sustituir el enrutamiento de clientes. No eliminar una verificación de Google vigente.

~~~powershell
Instalar-ParcheActivaQR '03-portada-y-seo.patch'
git status --short
npm run build
~~~

Solo si la compilación termina bien ejecutar npm run start -- --port 3036 y en otra consola las pruebas de 03-SEO. No asumir éxito si la configuración del proyecto omite comprobaciones de tipos. Revisar también npx tsc --noEmit y comparar con la base.

## Pruebas manuales

- Probar 320, 390, 768 y 1440 px, teclado, foco, movimiento reducido, menú, cambio de fondo y regreso con Atrás. Verificar un único menú y pie, y que no reaparezca el widget anterior al navegar desde otra página.
- Probar /#editar en acceso directo, menú y pie. Cerrar y volver a abrir. Mantener parámetros de campaña y vendedor. Verificar una ficha y un catálogo con dominios propios en el entorno autorizado y sus metadatos.
- Recorrer QR → WhatsApp → envío del mensaje → respuesta personalizada con ficha y vídeo opcional → Guardar. Separar simulación de pruebas reales en Android y iPhone. Comprobar las seis FAQ y que el audio se detiene al cerrar.
- Probar cada CTA hasta el resumen de compra. Confirmar plan, precio, moneda, periodo y retorno. Comprobar rechazo y reintento con el proveedor de pruebas. Revisar por separado el selector antiguo en constants/planes.tsx y components/PricingSection. No publicar si cambia de oferta.
- Registrar fallos, URL, dispositivo y resultado. Revisar el diff y los archivos nuevos antes de integrar. Usar el proceso de despliegue habitual solo tras autorización.

## Reversión

Si únicamente se aplicaron estos cambios, ejecutar en orden inverso solo para los parches aplicados. Comprobar antes de cada reversión. Si hubo ediciones posteriores, comparar primero y conservarlas. Los documentos copiados por separado no se revierten con Git apply.

~~~powershell
foreach ($nombre in '03-portada-y-seo.patch','02-vista-local.patch','01-equipo.patch') {
    $archivo = Join-Path $pasos $nombre
    git apply -R --check $archivo
    if ($LASTEXITCODE -ne 0) { throw "Revisar cambios en $nombre" }
    git apply -R $archivo
    if ($LASTEXITCODE -ne 0) { throw "Revisar reversión en $nombre" }
}
~~~

Si ya se integró mediante commits, revertir los commits correspondientes en una rama revisada. Ante una incidencia pública volver al despliegue estable y repetir pruebas de dominios, acceso y compra. No revertir datos de ventas junto al frontend.
