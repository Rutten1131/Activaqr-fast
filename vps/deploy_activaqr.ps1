param(
    [switch]$SyncEnv,
    [switch]$SkipMigrations
)

$ErrorActionPreference = 'Stop'
$keyDst = "$env:USERPROFILE\.ssh\agenda_key_safe"
$vpsHost = "root@178.238.238.158"
$vpsDir = "/root/activaqr-fast"

if (-not (Test-Path $keyDst)) {
    Write-Error "No se encontro la llave SSH en $keyDst"
    exit 1
}

if ($SyncEnv) {
    $localEnv = Join-Path (Get-Location) ".env"
    if (-not (Test-Path $localEnv)) {
        Write-Error "No se encontro .env local en $localEnv"
        exit 1
    }

    Write-Host "Respaldando .env actual en el VPS y sincronizando variables NO-DB..."
    Write-Host "IMPORTANTE: las variables MYSQL_* del VPS se conservan (produccion usa la MySQL local del VPS)."
    $backupCmd = "if [ -f $vpsDir/.env ]; then cp $vpsDir/.env $vpsDir/.env.bak.`$(date +%Y%m%d_%H%M%S); fi"
    & ssh -i $keyDst -o StrictHostKeyChecking=no $vpsHost $backupCmd
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    # Subimos el .env local como archivo temporal (NO sobrescribe directo el .env del VPS)
    & scp -i $keyDst -o StrictHostKeyChecking=no $localEnv "${vpsHost}:${vpsDir}/.env.incoming"
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    $mergeTemplate = @'
set -e
cd __VPS_DIR__
python3 - <<'PY'
import re, pathlib
envp = pathlib.Path('.env')
incp = pathlib.Path('.env.incoming')
keep = {'MYSQL_HOST', 'MYSQL_PORT', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DATABASE'}
def key_of(line):
    m = re.match(r'^([A-Za-z_][A-Za-z0-9_]*)=' , line)
    return m.group(1) if m else None
current_lines = envp.read_text(encoding='utf-8', errors='replace').replace('\r\n', '\n').replace('\r', '\n').split('\n')
incoming_lines = incp.read_text(encoding='utf-8', errors='replace').replace('\r\n', '\n').replace('\r', '\n').split('\n')
incoming_map = {}
incoming_order = []
for line in incoming_lines:
    k = key_of(line)
    if k:
        incoming_map[k] = line
        if k not in incoming_order:
            incoming_order.append(k)
out = []
seen = set()
for line in current_lines:
    k = key_of(line)
    if not k:
        out.append(line)
        continue
    if k in keep:
        out.append(line)
    elif k in incoming_map:
        out.append(incoming_map[k])
    else:
        out.append(line)
    seen.add(k)
for k in incoming_order:
    if k in keep or k in seen:
        continue
    out.append(incoming_map[k])
    seen.add(k)
# Quitar lineas vacias duplicadas al final y cerrar con un solo newline
text = '\n'.join(out).rstrip('\n') + '\n'
envp.write_text(text, encoding='utf-8', newline='\n')
incp.unlink()
print('Env merge OK. MYSQL_* del VPS conservados:', ', '.join(sorted(k for k in keep if any(key_of(l) == k for l in out))))
PY
'@
    $mergeCmd = $mergeTemplate.Replace('__VPS_DIR__', $vpsDir) -replace "`r`n", "`n"
    $mergeB64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($mergeCmd))
    & ssh -i $keyDst -o StrictHostKeyChecking=no $vpsHost "echo $mergeB64 | base64 -d | bash"
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "Aplicando git stash, pull y build Docker en el VPS..."
$skipMigFlag = if ($SkipMigrations) { "1" } else { "0" }

$remoteTemplate = @'
set -e
cd __VPS_DIR__

if [ ! -f .env ]; then
  echo "ERROR: No existe __VPS_DIR__/.env en el VPS. Ejecuta con -SyncEnv para subirlo."
  exit 1
fi

git stash || true
git pull origin main
BUILDKIT_PROGRESS=plain docker compose up -d --build
docker ps --filter "name=activaqr"

if [ "__SKIP_MIG__" = "0" ]; then
  echo "Esperando a que la app responda en http://127.0.0.1:3001..."
  for i in $(seq 1 30); do
    if curl -sf http://127.0.0.1:3001/ >/dev/null 2>&1; then
      break
    fi
    sleep 2
  done

  ADMIN_KEY=$(grep -E '^ADMIN_API_KEY=' .env | head -n1 | cut -d'=' -f2- | tr -d '"' | tr -d "'" | tr -d '\r')
  echo "Ejecutando migraciones idempotentes de BD..."
  for ep in a03-commerce-and-orders add-mensaje add-hero-slides expand-json-override; do
    code=$(curl -s -o /tmp/mig_$ep.json -w "%{http_code}" -H "x-admin-key: $ADMIN_KEY" "http://127.0.0.1:3001/api/admin/migrations/$ep")
    echo " -> $ep : HTTP $code"
  done
fi

echo "Deploy completado correctamente."
'@

$remoteCmd = $remoteTemplate.Replace('__VPS_DIR__', $vpsDir).Replace('__SKIP_MIG__', $skipMigFlag) -replace "`r`n", "`n"
# Enviar por base64 para evitar que PowerShell rompa las comillas del script remoto
$remoteB64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($remoteCmd))

& ssh -i $keyDst -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=20 $vpsHost "echo $remoteB64 | base64 -d | bash"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
