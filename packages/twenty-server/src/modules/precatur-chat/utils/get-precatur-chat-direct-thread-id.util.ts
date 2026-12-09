import { v5 } from 'uuid';

// Mesmo valor em twenty-front (PrecaturChatDirectThreadNamespace.ts): os dois
// lados precisam chegar ao mesmo id para o mesmo par de pessoas.
export const PRECATUR_CHAT_DIRECT_THREAD_NAMESPACE =
  '3b0f5d1e-8c2a-4f6e-9d7b-5a1c2e3f4b6d';

export const getPrecaturChatDirectMemberPair = (
  workspaceMemberId: string,
  otherWorkspaceMemberId: string,
): [string, string] =>
  workspaceMemberId < otherWorkspaceMemberId
    ? [workspaceMemberId, otherWorkspaceMemberId]
    : [otherWorkspaceMemberId, workspaceMemberId];

// Uma conversa só por par, venha de quem vier a primeira mensagem
export const getPrecaturChatDirectThreadId = (
  workspaceMemberId: string,
  otherWorkspaceMemberId: string,
) => {
  const [memberAId, memberBId] = getPrecaturChatDirectMemberPair(
    workspaceMemberId,
    otherWorkspaceMemberId,
  );

  return v5(`${memberAId}:${memberBId}`, PRECATUR_CHAT_DIRECT_THREAD_NAMESPACE);
};
