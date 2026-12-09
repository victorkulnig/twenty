// Objetos custom criados por precatur-build/criar-chat.mjs em cada workspace
export const PRECATUR_CHAT_MESSAGE_OBJECT_NAME = 'mensagemChat';

// Conversa direta entre duas pessoas. Não existe registro: as mensagens usam
// targetObjectNameSingular = 'conversaDireta' e targetRecordId = id derivado
// do par de membros (get-precatur-chat-direct-thread-id.util.ts).
export const PRECATUR_CHAT_DIRECT_TARGET_OBJECT_NAME = 'conversaDireta';

// Os dois participantes, em ordem (A < B), gravados em cada mensagem direta.
// É por eles que o servidor esconde a conversa de quem não participa.
export const PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME = 'diretaMembroAId';
export const PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME = 'diretaMembroBId';
