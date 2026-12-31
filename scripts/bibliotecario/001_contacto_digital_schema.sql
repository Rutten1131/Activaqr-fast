-- Bibliotecario ActivaQR · tablas nuevas de conversación y ficha de Contacto Digital
-- Motor: MySQL 8 (base activaqr_prod). Solo crea tablas NUEVAS con prefijo registraya_cd_.
-- No modifica ni duplica tablas existentes (registraya_vcard_registros, registraya_payment_orders,
-- vcard_downloads_log, registraya_vcard_requests, registraya_whatsapp_*, etc.).
-- Sin llaves foráneas hacia tablas de ALL ni hacia tablas existentes de ActivaQR.

CREATE TABLE IF NOT EXISTS registraya_cd_contacts (
    id CHAR(36) NOT NULL PRIMARY KEY,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    external_ref VARCHAR(191) NULL,
    display_name VARCHAR(255) NULL,
    metadata LONGTEXT NULL,
    tipo_perfil VARCHAR(20) NULL,
    nombre VARCHAR(255) NULL,
    nombres VARCHAR(255) NULL,
    apellidos VARCHAR(255) NULL,
    nombre_negocio VARCHAR(255) NULL,
    empresa VARCHAR(255) NULL,
    ocupacion VARCHAR(255) NULL,
    cargo VARCHAR(255) NULL,
    ciudad VARCHAR(120) NULL,
    whatsapp VARCHAR(50) NULL,
    email VARCHAR(255) NULL,
    direccion VARCHAR(255) NULL,
    web VARCHAR(500) NULL,
    bio LONGTEXT NULL,
    productos_servicios LONGTEXT NULL,
    etiquetas LONGTEXT NULL,
    google_business VARCHAR(500) NULL,
    instagram VARCHAR(500) NULL,
    facebook VARCHAR(500) NULL,
    linkedin VARCHAR(500) NULL,
    tiktok VARCHAR(500) NULL,
    youtube VARCHAR(500) NULL,
    x VARCHAR(500) NULL,
    menu_digital LONGTEXT NULL,
    foto_url TEXT NULL,
    card_reference VARCHAR(255) NULL,
    vcard_registro_id CHAR(36) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_cd_contact_external (company_id, product_id, external_ref),
    UNIQUE KEY uniq_cd_contact_card_reference (card_reference),
    KEY idx_cd_contact_scope (company_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_contact_identities (
    id CHAR(36) NOT NULL PRIMARY KEY,
    contact_id CHAR(36) NOT NULL,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    channel VARCHAR(40) NOT NULL,
    identity_value VARCHAR(191) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_cd_identity (company_id, product_id, channel, identity_value),
    KEY idx_cd_identity_contact (contact_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_conversations (
    id CHAR(36) NOT NULL PRIMARY KEY,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    contact_id CHAR(36) NULL,
    connection_id VARCHAR(120) NOT NULL,
    provider VARCHAR(40) NOT NULL,
    external_conversation_id VARCHAR(191) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'open',
    opened_at DATETIME NULL,
    closed_at DATETIME NULL,
    metadata LONGTEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_cd_conversation_external (connection_id, provider, external_conversation_id),
    KEY idx_cd_conversation_scope (company_id, product_id),
    KEY idx_cd_conversation_contact (contact_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_conversation_turns (
    id CHAR(36) NOT NULL PRIMARY KEY,
    conversation_id CHAR(36) NOT NULL,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    turn_key VARCHAR(191) NULL,
    input_event_id CHAR(36) NULL,
    trace_id CHAR(36) NULL,
    state VARCHAR(40) NOT NULL DEFAULT 'received',
    turn_at DATETIME NULL,
    metadata LONGTEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_cd_turn_key (conversation_id, turn_key),
    KEY idx_cd_turn_conversation (conversation_id, created_at),
    KEY idx_cd_turn_scope (company_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_conversation_messages (
    id CHAR(36) NOT NULL PRIMARY KEY,
    conversation_id CHAR(36) NOT NULL,
    turn_id CHAR(36) NULL,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    role VARCHAR(20) NOT NULL,
    raw_text LONGTEXT NOT NULL,
    message_key VARCHAR(191) NULL,
    metadata LONGTEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_cd_message_key (conversation_id, message_key),
    KEY idx_cd_message_conversation (conversation_id, created_at),
    KEY idx_cd_message_scope (company_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_message_display (
    id CHAR(36) NOT NULL PRIMARY KEY,
    message_id CHAR(36) NOT NULL,
    conversation_id CHAR(36) NOT NULL,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    display_key VARCHAR(191) NULL,
    shown_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_cd_display_message (message_id),
    KEY idx_cd_display_conversation (conversation_id),
    KEY idx_cd_display_scope (company_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_product_dossiers (
    id CHAR(36) NOT NULL PRIMARY KEY,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    contact_id CHAR(36) NULL,
    card_reference VARCHAR(255) NOT NULL,
    finalidad TEXT NULL,
    titular VARCHAR(255) NULL,
    origen_resolucion VARCHAR(120) NULL,
    doubt_id VARCHAR(120) NULL,
    evidence_chain LONGTEXT NOT NULL,
    version INT NOT NULL DEFAULT 1,
    is_current TINYINT(1) NOT NULL DEFAULT 1,
    witness_id CHAR(36) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_cd_dossier_scope (company_id, product_id, card_reference, is_current),
    KEY idx_cd_dossier_contact (contact_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_correction_witnesses (
    id CHAR(36) NOT NULL PRIMARY KEY,
    dossier_id CHAR(36) NOT NULL,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    previous_version INT NULL,
    new_version INT NOT NULL,
    changed_fields LONGTEXT NULL,
    previous_values LONGTEXT NULL,
    new_values LONGTEXT NULL,
    reason VARCHAR(500) NULL,
    evidence_ref VARCHAR(255) NULL,
    actor VARCHAR(191) NULL,
    witnessed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_cd_witness_dossier (dossier_id),
    KEY idx_cd_witness_scope (company_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registraya_cd_card_email_choices (
    id CHAR(36) NOT NULL PRIMARY KEY,
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    contact_id CHAR(36) NULL,
    card_reference VARCHAR(255) NOT NULL,
    email VARCHAR(255) NULL,
    publish TINYINT(1) NOT NULL DEFAULT 0,
    chosen_at DATETIME NULL,
    decision_key VARCHAR(191) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_cd_email_choice (company_id, product_id, card_reference),
    KEY idx_cd_email_choice_contact (contact_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW registraya_cd_v_crm_product_dossier AS
SELECT
    id,
    company_id,
    product_id,
    contact_id,
    card_reference,
    finalidad,
    titular,
    origen_resolucion,
    doubt_id,
    evidence_chain,
    version,
    witness_id,
    created_at,
    updated_at
FROM registraya_cd_product_dossiers
WHERE is_current = 1;

CREATE TABLE IF NOT EXISTS bibliotecario_access_log (
    id CHAR(36) NOT NULL PRIMARY KEY,
    trace_id CHAR(36) NOT NULL,
    operation VARCHAR(80) NOT NULL,
    company_id CHAR(36) NULL,
    product_id CHAR(36) NULL,
    result_status VARCHAR(20) NOT NULL,
    code VARCHAR(80) NULL,
    http_status INT NULL,
    detail TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_bal_trace (trace_id),
    KEY idx_bal_operation (operation, created_at),
    KEY idx_bal_scope (company_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
