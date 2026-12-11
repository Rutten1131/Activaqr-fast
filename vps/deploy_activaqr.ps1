$ErrorActionPreference = 'Continue'
$keyDst = "$env:USERPROFILE\.ssh\agenda_key_safe"

Write-Host "Aplicando git stash y procediendo al build en el VPS..."
$remoteCmd = @'
cd /root/activaqr-fast
git stash
git pull origin main
BUILDKIT_PROGRESS=plain docker compose up -d --build
docker ps --filter "name=activaqr"
echo "Deploy completado correctamente."
'@ -replace "`r`n", "`n"

& ssh -i $keyDst -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=20 root@178.238.238.158 $remoteCmd
