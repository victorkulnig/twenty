import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';
import { PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME } from '@/precatur-chat/constants/PrecaturChatDirectMemberAFieldName';
import { PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME } from '@/precatur-chat/constants/PrecaturChatDirectMemberBFieldName';
import { PRECATUR_CHAT_MESSAGE_OBJECT_NAME } from '@/precatur-chat/constants/PrecaturChatMessageObjectName';
import { usePrecaturChatMessageRecordGqlFields } from '@/precatur-chat/hooks/usePrecaturChatMessageRecordGqlFields';
import { type PrecaturChatMessage } from '@/precatur-chat/types/PrecaturChatMessage';
import { type PrecaturChatTarget } from '@/precatur-chat/types/PrecaturChatTarget';
import { isDefined } from 'twenty-shared/utils';

const MESSAGE_NAME_MAX_LENGTH = 80;

export type SendPrecaturChatMessageInput = {
  body: string;
  mentionedWorkspaceMemberIds: string[];
  attachmentIds: string[];
};

export const useSendPrecaturChatMessage = ({
  targetObjectNameSingular,
  targetRecordId,
  targetRecordLabel,
  directMemberIds,
}: PrecaturChatTarget & {
  targetRecordLabel: string;
  // Conversa direta: as duas pessoas em ordem (o servidor confere)
  directMemberIds?: [string, string] | null;
}) => {
  const messageRecordGqlFields = usePrecaturChatMessageRecordGqlFields();

  const { createOneRecord, loading } = useCreateOneRecord<PrecaturChatMessage>({
    objectNameSingular: PRECATUR_CHAT_MESSAGE_OBJECT_NAME,
    recordGqlFields: messageRecordGqlFields,
  });

  const sendPrecaturChatMessage = async ({
    body,
    mentionedWorkspaceMemberIds,
    attachmentIds,
  }: SendPrecaturChatMessageInput) => {
    // `name` é o identificador do registro: vira a prévia em buscas e listas
    const preview = body.trim() || 'Anexo';

    return createOneRecord({
      name: preview.slice(0, MESSAGE_NAME_MAX_LENGTH),
      body,
      targetObjectNameSingular,
      targetRecordId,
      targetRecordLabel,
      mentionedWorkspaceMemberIds,
      attachmentIds,
      ...(isDefined(directMemberIds)
        ? {
            [PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME]: directMemberIds[0],
            [PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME]: directMemberIds[1],
          }
        : {}),
    });
  };

  return { sendPrecaturChatMessage, isSending: loading };
};
