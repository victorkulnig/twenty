import { PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME } from '@/precatur-chat/constants/PrecaturChatDirectMemberAFieldName';
import { PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME } from '@/precatur-chat/constants/PrecaturChatDirectMemberBFieldName';
import { PRECATUR_CHAT_MESSAGE_RECORD_GQL_FIELDS } from '@/precatur-chat/constants/PrecaturChatMessageRecordGqlFields';
import { useIsPrecaturChatDirectEnabled } from '@/precatur-chat/hooks/useIsPrecaturChatDirectEnabled';
import { useMemo } from 'react';

export const usePrecaturChatMessageRecordGqlFields = () => {
  const isPrecaturChatDirectEnabled = useIsPrecaturChatDirectEnabled();

  return useMemo(
    () =>
      isPrecaturChatDirectEnabled
        ? {
            ...PRECATUR_CHAT_MESSAGE_RECORD_GQL_FIELDS,
            [PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME]: true,
            [PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME]: true,
          }
        : PRECATUR_CHAT_MESSAGE_RECORD_GQL_FIELDS,
    [isPrecaturChatDirectEnabled],
  );
};
