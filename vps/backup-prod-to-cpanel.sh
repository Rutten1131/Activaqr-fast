#!/usr/bin/env bash
set -euo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

LOCAL_DB="activaqr_prod"
CRED_FILE="/root/activaqr-fast/.env.cpanel_backup"
BACKUP_DIR="/root/backups/activaqr/cpanel_mirror"
TS="$(date +%Y%m%d_%H%M%S)"
LOG_TAG="$(date -Is) [backup-prod-to-cpanel]"

mkdir -p "$BACKUP_DIR"

if [ ! -f "$CRED_FILE" ]; then
  echo "$LOG_TAG ERROR: falta $CRED_FILE"
  exit 1
fi

getvar() {
  grep -E "^$1=" "$CRED_FILE" | head -n1 | cut -d= -f2- | tr -d '\r' | sed -E 's/^"(.*)"$/\1/; s/^'\''(.*)'\''$/\1/'
}

R_HOST="$(getvar MYSQL_HOST)"
R_PORT="$(getvar MYSQL_PORT)"
R_USER="$(getvar MYSQL_USER)"
R_PASS="$(getvar MYSQL_PASSWORD)"
R_DB="$(getvar MYSQL_DATABASE)"

if [ -z "$R_HOST" ] || [ -z "$R_USER" ] || [ -z "$R_DB" ]; then
  echo "$LOG_TAG ERROR: credenciales del respaldo cPanel incompletas"
  exit 1
fi

TMP_SQL="$BACKUP_DIR/prod_mirror_${TS}.sql"

# 1) Dump de la base de produccion (MySQL local del VPS)
echo "$LOG_TAG dump local ${LOCAL_DB} -> ${TMP_SQL}"
mysqldump --single-transaction --quick --routines --triggers --hex-blob \
  --default-character-set=utf8mb4 --no-tablespaces --skip-events --add-drop-table \
  "$LOCAL_DB" > "$TMP_SQL"

# 2) Limpiar tablas/vistas existentes en la base de respaldo cPanel para espejo exacto
export MYSQL_PWD="$R_PASS"
REMOTE_ARGS=(-h "$R_HOST" -P "$R_PORT" -u "$R_USER" --default-character-set=utf8mb4)
mysql "${REMOTE_ARGS[@]}" "$R_DB" -N -e "SHOW FULL TABLES" > /tmp/aqr_cpanel_tables.txt
DROP_SQL="SET FOREIGN_KEY_CHECKS=0; "
while IFS=$'\t' read -r tname ttype; do
  [ -z "${tname:-}" ] && continue
  if [ "$ttype" = "VIEW" ]; then
    DROP_SQL+="DROP VIEW IF EXISTS \`$tname\`; "
  else
    DROP_SQL+="DROP TABLE IF EXISTS \`$tname\`; "
  fi
done < /tmp/aqr_cpanel_tables.txt
DROP_SQL+="SET FOREIGN_KEY_CHECKS=1;"
mysql "${REMOTE_ARGS[@]}" "$R_DB" -e "$DROP_SQL"

# 3) Importar el dump a la base de respaldo cPanel
mysql "${REMOTE_ARGS[@]}" "$R_DB" < "$TMP_SQL"

# 4) Verificar conteos clave en ambos lados
LOCAL_COUNTS="$(mysql -N "$LOCAL_DB" -e "SELECT CONCAT((SELECT COUNT(*) FROM registraya_vcard_registros),'/',(SELECT COUNT(*) FROM registraya_payment_orders),'/',(SELECT COUNT(*) FROM vcard_downloads_log));")"
REMOTE_COUNTS="$(mysql "${REMOTE_ARGS[@]}" "$R_DB" -N -e "SELECT CONCAT((SELECT COUNT(*) FROM registraya_vcard_registros),'/',(SELECT COUNT(*) FROM registraya_payment_orders),'/',(SELECT COUNT(*) FROM vcard_downloads_log));")"
unset MYSQL_PWD
echo "$LOG_TAG counts local(registros/pagos/descargas)=$LOCAL_COUNTS remote=$REMOTE_COUNTS"

# 5) Comprimir y rotar (conservar 30 dias)
gzip -f "$TMP_SQL"
find "$BACKUP_DIR" -type f -name 'prod_mirror_*.sql.gz' -mtime +30 -delete
rm -f /tmp/aqr_cpanel_tables.txt
echo "$LOG_TAG OK file=${TMP_SQL}.gz size=$(du -h "${TMP_SQL}.gz" | cut -f1)"
