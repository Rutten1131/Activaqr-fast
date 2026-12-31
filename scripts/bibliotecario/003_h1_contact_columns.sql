-- H1 · Cliente único: columnas aditivas para registraya_cd_contacts
-- Todas nullable, no modifican ni reutilizan columnas existentes.
-- Nota: MySQL no soporta ADD COLUMN IF NOT EXISTS; la ejecución idempotente la hace
-- scripts/bibliotecario-migrate.mjs (consulta information_schema antes de agregar cada columna)
-- y también lib/bibliotecario-contacto.ts (ensureContactTables) al primer uso.
--
-- Perfil
ALTER TABLE registraya_cd_contacts ADD COLUMN tipo_perfil VARCHAR(20) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN nombre VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN nombres VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN apellidos VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN nombre_negocio VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN empresa VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN ocupacion VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN cargo VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN ciudad VARCHAR(120) NULL;
-- Contacto
ALTER TABLE registraya_cd_contacts ADD COLUMN whatsapp VARCHAR(50) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN email VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN direccion VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN web VARCHAR(500) NULL;
-- Contenido
ALTER TABLE registraya_cd_contacts ADD COLUMN bio LONGTEXT NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN productos_servicios LONGTEXT NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN etiquetas LONGTEXT NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN google_business VARCHAR(500) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN instagram VARCHAR(500) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN facebook VARCHAR(500) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN linkedin VARCHAR(500) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN tiktok VARCHAR(500) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN youtube VARCHAR(500) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN x VARCHAR(500) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN menu_digital LONGTEXT NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN foto_url TEXT NULL;
-- Emisión
ALTER TABLE registraya_cd_contacts ADD COLUMN card_reference VARCHAR(255) NULL;
ALTER TABLE registraya_cd_contacts ADD COLUMN vcard_registro_id CHAR(36) NULL;
ALTER TABLE registraya_cd_contacts ADD UNIQUE KEY uniq_cd_contact_card_reference (card_reference);
