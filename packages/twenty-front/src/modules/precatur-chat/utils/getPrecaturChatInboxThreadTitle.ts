import { type PrecaturChatInboxThread } from '@/precatur-chat/types/PrecaturChatInboxThread';
import { getPrecaturChatDirectOtherMemberId } from '@/precatur-chat/utils/getPrecaturChatDirectThread';
import { getPrecaturChatMemberName } from '@/precatur-chat/utils/getPrecaturChatMemberName';
import { type PartialWorkspaceMember } from '@/settings/roles/types/RoleWithPartialMembers';
import { isDefined } from 'twenty-shared/utils';

// Conversa direta: o nome da outra pessoa (cada um vê o do outro).
// Conversa de registro: o nome do registro.
export const getPrecaturChatInboxThreadTitle = ({
  thread,
  currentWorkspaceMemberId,
  workspaceMembersById,
}: {
  thread: Pick<
    PrecaturChatInboxThread,
    'directMemberIds' | 'targetRecordLabel'
  >;
  currentWorkspaceMemberId: string | undefined;
  workspaceMembersById: Map<string, PartialWorkspaceMember>;
}) => {
  if (!isDefined(thread.directMemberIds)) {
    return thread.targetRecordLabel;
  }

  const otherMember = workspaceMembersById.get(
    getPrecaturChatDirectOtherMemberId(
      thread.directMemberIds,
      currentWorkspaceMemberId,
    ),
  );

  return isDefined(otherMember)
    ? getPrecaturChatMemberName(otherMember)
    : 'Conversa direta';
};
