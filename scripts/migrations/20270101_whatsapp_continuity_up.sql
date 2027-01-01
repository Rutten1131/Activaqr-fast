-- Migración 2027-01-01 · whatsapp_continuity (UP)
-- Tabla nueva: relación contacto + producto + conversación (continuidad WhatsApp).
-- No modifica registraya_cd_contacts ni registraya_cd_conversations.
-- Tipos verificados en information_schema: id/company_id/product_id/contact_id/conversation_id CHAR(36)
-- utf8mb4_unicode_ci; motor InnoDB; collation de registraya_cd_contacts = utf8mb4_unicode_ci.

CREATE TABLE IF NOT EXISTS whatsapp_continuity (
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    contact_id CHAR(36) NOT NULL,
    conversation_id CHAR(36) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (company_id, product_id, contact_id),
    UNIQUE KEY uniq_wc_product_conversation (company_id, product_id, conversation_id),
    KEY idx_wc_contact (contact_id),
    KEY idx_wc_conversation (conversation_id),
    CONSTRAINT fk_wc_contact
        FOREIGN KEY (contact_id) REFERENCES registraya_cd_contacts (id)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_wc_conversation
        FOREIGN KEY (conversation_id) REFERENCES registraya_cd_conversations (id)
        ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
