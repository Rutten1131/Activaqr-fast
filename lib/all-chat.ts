export const DEFAULT_ALL_CHAT_URL = 'https://activaqr-chat.178.238.238.158.sslip.io/chat/';

/**
 * URL pública del chat de ALL. El hilo concreto se recupera por la sesión del
 * navegador en ALL (no existe una URL permanente distinta por conversación).
 * Se puede sobrescribir por entorno con ALL_CHAT_URL.
 */
export function getAllChatUrl(): string {
    const configured = process.env.ALL_CHAT_URL || process.env.NEXT_PUBLIC_ALL_CHAT_URL;
    return (configured || DEFAULT_ALL_CHAT_URL).trim();
}
