# Migración de la base de ActivaQR al MySQL del VPS

**Fecha:** 31-dic-2026
**Estado:** completada y verificada.

## Antes

- La app de producción en el VPS (`/root/activaqr-fast/.env`, contenedor `activaqr-app`) usaba la MySQL de StackCP/cPanel:
  `mysql.us.stackcp.com:42755` · base `Activaqrbasededatos-35303936889f`.
- El `.env` local apuntaba a esa misma base.
- El VPS ya tenía MySQL 8.0.46 local en el puerto 3306 (con UFW permitiendo 3306 solo desde contenedores Docker `172.16.0.0/12`).

## Migración realizada

1. **Respaldo de cPanel** con `mysqldump` (27 tablas, ~37 MB):
   - En el VPS: `/root/backups/activaqr/cpanel_Activaqrbasededatos-35303936889f_20261231_111457.sql`
   - Copia local: `_respaldos/cpanel_activaqr_20261231_111457.sql`
   - Conteos base: `/root/backups/activaqr/cpanel_counts_20261231_111606.txt`
2. **Base nueva en el MySQL del VPS:** `activaqr_prod` (utf8mb4), usuario dedicado `activaqr_app` con permisos solo sobre `activaqr_prod.*` y host `172.%` (red Docker).
3. **Importación** del respaldo a `activaqr_prod`: 27 tablas; conteos de todas las tablas comparados contra cPanel → `COUNTS_MATCH=YES`.
4. **Respaldo del `.env` anterior** en el VPS: `.env.bak.pre_vps_db_20261231_111751`.
5. **Nuevo `.env` del VPS:**
   - `MYSQL_HOST=172.21.0.1`
   - `MYSQL_PORT=3306`
   - `MYSQL_USER=activaqr_app`
   - `MYSQL_DATABASE=activaqr_prod`
   - `MYSQL_PASSWORD=<generado, solo en el .env del VPS>`
6. **Contenedor recreado** (`docker compose up -d --force-recreate activaqr`).

## Verificación

- `activaqr-app` toma las nuevas variables (`printenv` confirma host/puerto/base).
- `https://activaqr.com/` y `https://activaqr.com/registro` → HTTP 200.
- `GET /api/admin/registros?limit=1` en el VPS → HTTP 200 con datos.
- `SHOW PROCESSLIST` en el MySQL del VPS muestra conexión `activaqr_app` desde `172.21.0.2` (contenedor) a `activaqr_prod`.
- La base de cPanel quedó intacta como respaldo (conteos siguen 150 vCards / 12 pagos / 671 descargas).

## Deploy actualizado (protección de la DB de producción)

`vps/deploy_activaqr.ps1` fue actualizado:
- `-SyncEnv` ya **no sobrescribe** el `.env` del VPS con el `.env` local.
- Sube el `.env` local como `.env.incoming` y hace un merge conservando siempre las variables `MYSQL_*` del VPS (`MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`).
- El `.env` local sigue apuntando a cPanel (respaldo/consulta).

## Respaldo automático cada 12 horas (producción → cPanel)

- Script en el VPS: `/usr/local/sbin/activaqr-backup-cpanel.sh` (copia en repo: `vps/backup-prod-to-cpanel.sh`).
- Credenciales del respaldo cPanel: `/root/activaqr-fast/.env.cpanel_backup` (solo `MYSQL_*`, permisos 600).
- Cron: `/etc/cron.d/activaqr-cpanel-backup` → ejecuta a las **03:00 y 15:00** (hora del servidor) cada día.
- Log: `/var/log/activaqr-cpanel-backup.log`.
- Copias comprimidas: `/root/backups/activaqr/cpanel_mirror/prod_mirror_YYYYMMDD_HHMMSS.sql.gz` (se conservan 30 días).
- El script dumpea `activaqr_prod` del MySQL local del VPS, limpia las tablas de la base cPanel y las reemplaza con el dump (espejo exacto), verifica conteos clave y comprime el respaldo.
- Primera ejecución manual verificada el 31-dic-2026: conteos `150/12/671` coincidentes en ambos lados.

## Notas importantes

- La base de cPanel/StackCP **queda como respaldo**, no como base activa.
- El `.env` local se dejó apuntando a cPanel como respaldo/consulta.
- No editar a mano las variables `MYSQL_*` del `.env` del VPS para apuntar a cPanel: producción debe usar el MySQL local del VPS (`172.21.0.1`, base `activaqr_prod`).
