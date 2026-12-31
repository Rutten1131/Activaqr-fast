-- Bibliotecario ActivaQR · referencia de permisos para el acceso SQL directo de ALL (Fase 1)
-- NO contiene contraseñas. Ejecutar como administrador de MySQL reemplazando <PASSWORD_FUERTE>
-- y <IP_O_RANGO_DE_ALL> (p. ej. 172.% si ALL corre en el VPS).
--
-- Regla: grants únicamente tabla por tabla sobre las tablas pactadas de activaqr_prod.
-- Nunca GRANT ... ON activaqr_prod.* . Nunca acceso a registraya_vcard_sellers, contratos,
-- consentimientos, registraya_payment_orders (salvo pacto expreso) ni demás tablas internas.

-- CREATE USER 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>' IDENTIFIED BY '<PASSWORD_FUERTE>';

-- Conversaciones y ficha de Contacto Digital (tablas nuevas)
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_contacts TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_contact_identities TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_conversations TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_conversation_turns TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_conversation_messages TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_message_display TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_product_dossiers TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_correction_witnesses TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_cd_card_email_choices TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT ON activaqr_prod.registraya_cd_v_crm_product_dossier TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';

-- Solicitudes de vCard (tablas ya existentes del Bibliotecario)
GRANT SELECT, INSERT ON activaqr_prod.registraya_vcard_requests TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT SELECT, INSERT ON activaqr_prod.registraya_vcard_request_attempts TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';

-- UPDATE solo en columnas puntuales
GRANT UPDATE (state) ON activaqr_prod.registraya_cd_conversation_turns TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
GRANT UPDATE (publish, chosen_at) ON activaqr_prod.registraya_cd_card_email_choices TO 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';

-- Revocación al pasar a Fase 2 (API del Bibliotecario):
-- DROP USER 'all_bibliotecario'@'<IP_O_RANGO_DE_ALL>';
