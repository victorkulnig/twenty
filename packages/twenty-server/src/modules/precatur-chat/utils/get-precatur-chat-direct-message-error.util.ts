import {
  PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME,
  PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME,
  PRECATUR_CHAT_DIRECT_TARGET_OBJECT_NAME,
} from 'src/modules/precatur-chat/constants/precatur-chat-object-names.constant';
import { getPrecaturChatDirectThreadId } from 'src/modules/precatur-chat/utils/get-precatur-chat-direct-thread-id.util';

export type PrecaturChatDirectMessageError =
  | 'MEMBERS_ON_RECORD_CHAT'
  | 'MISSING_MEMBERS'
  | 'INVALID_MEMBERS'
  | 'NOT_PARTICIPANT'
  | 'WRONG_THREAD'
  | 'MENTION_OUTSIDE';

// Campos que definem de quem é a conversa: não mudam depois de enviada
export const PRECATUR_CHAT_DIRECT_LOCKED_FIELD_NAMES = [
  'targetObjectNameSingular',
  'targetRecordId',
  PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME,
  PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME,
];

const isFilled = (value: unknown) => value !== undefined && value !== null;

// Mensagem nova enviada por um usuário. Na conversa direta: os dois membros em
// ordem, quem envia é um deles, o id da conversa é o do par (ninguém escreve
// em conversa alheia) e só se menciona quem está nela.
export const getPrecaturChatDirectMessageError = ({
  data,
  workspaceMemberId,
}: {
  data: Record<string, unknown>;
  workspaceMemberId: string;
}): PrecaturChatDirectMessageError | null => {
  const memberAId = data[PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME];
  const memberBId = data[PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME];

  if (
    data.targetObjectNameSingular !== PRECATUR_CHAT_DIRECT_TARGET_OBJECT_NAME
  ) {
    return isFilled(memberAId) || isFilled(memberBId)
      ? 'MEMBERS_ON_RECORD_CHAT'
      : null;
  }

  if (typeof memberAId !== 'string' || typeof memberBId !== 'string') {
    return 'MISSING_MEMBERS';
  }

  if (!(memberAId < memberBId)) {
    return 'INVALID_MEMBERS';
  }

  if (workspaceMemberId !== memberAId && workspaceMemberId !== memberBId) {
    return 'NOT_PARTICIPANT';
  }

  if (
    data.targetRecordId !== getPrecaturChatDirectThreadId(memberAId, memberBId)
  ) {
    return 'WRONG_THREAD';
  }

  const mentionedIds = Array.isArray(data.mentionedWorkspaceMemberIds)
    ? data.mentionedWorkspaceMemberIds
    : [];

  if (mentionedIds.some((id) => id !== memberAId && id !== memberBId)) {
    return 'MENTION_OUTSIDE';
  }

  return null;
};
