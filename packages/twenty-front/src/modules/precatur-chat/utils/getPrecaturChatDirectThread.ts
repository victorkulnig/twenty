import { PRECATUR_CHAT_DIRECT_TARGET_OBJECT_NAME } from '@/precatur-chat/constants/PrecaturChatDirectTargetObjectName';
import { PRECATUR_CHAT_DIRECT_THREAD_NAMESPACE } from '@/precatur-chat/constants/PrecaturChatDirectThreadNamespace';
import { type PrecaturChatTarget } from '@/precatur-chat/types/PrecaturChatTarget';
import { v5 } from 'uuid';

export const getPrecaturChatDirectMemberPair = (
  workspaceMemberId: string,
  otherWorkspaceMemberId: string,
): [string, string] =>
  workspaceMemberId < otherWorkspaceMemberId
    ? [workspaceMemberId, otherWorkspaceMemberId]
    : [otherWorkspaceMemberId, workspaceMemberId];

// Uma conversa só por par, venha de quem vier a primeira mensagem
export const getPrecaturChatDirectThreadTarget = (
  workspaceMemberId: string,
  otherWorkspaceMemberId: string,
): PrecaturChatTarget & { directMemberIds: [string, string] } => {
  const directMemberIds = getPrecaturChatDirectMemberPair(
    workspaceMemberId,
    otherWorkspaceMemberId,
  );

  return {
    targetObjectNameSingular: PRECATUR_CHAT_DIRECT_TARGET_OBJECT_NAME,
    targetRecordId: v5(
      `${directMemberIds[0]}:${directMemberIds[1]}`,
      PRECATUR_CHAT_DIRECT_THREAD_NAMESPACE,
    ),
    directMemberIds,
  };
};

// A outra pessoa da conversa (a própria, se a conversa for consigo mesmo)
export const getPrecaturChatDirectOtherMemberId = (
  directMemberIds: [string, string],
  currentWorkspaceMemberId: string | undefined,
) =>
  directMemberIds[0] === currentWorkspaceMemberId
    ? directMemberIds[1]
    : directMemberIds[0];
