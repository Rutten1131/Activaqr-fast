-- Reversa de la migración 2027-01-01 · whatsapp_continuity (DOWN)
-- Solo elimina la tabla nueva; no afecta registraya_cd_contacts ni registraya_cd_conversations.

DROP TABLE IF EXISTS whatsapp_continuity;
