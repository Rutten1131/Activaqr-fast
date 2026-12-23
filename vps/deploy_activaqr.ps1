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

    Write-Host "Respaldando .env actual en el VPS y subiendo .env local..."
    $backupCmd = "if [ -f $vpsDir/.env ]; then cp $vpsDir/.env $vpsDir/.env.bak.`$(date +%Y%m%d_%H%M%S); fi"
    & ssh -i $keyDst -o StrictHostKeyChecking=no $vpsHost $backupCmd
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    & scp -i $keyDst -o StrictHostKeyChecking=no $localEnv "${vpsHost}:${vpsDir}/.env"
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

& ssh -i $keyDst -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=20 $vpsHost $remoteCmd
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
