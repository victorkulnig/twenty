import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME } from '@/precatur-chat/constants/PrecaturChatDirectMemberAFieldName';
import { PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME } from '@/precatur-chat/constants/PrecaturChatDirectMemberBFieldName';
import { PRECATUR_CHAT_MESSAGE_OBJECT_NAME } from '@/precatur-chat/constants/PrecaturChatMessageObjectName';

// Conversa direta só existe depois que o criar-chat.mjs cria os campos dos
// participantes. Antes disso nada muda (e os campos não entram nas consultas,
// senão o chat inteiro deixaria de carregar).
export const useIsPrecaturChatDirectEnabled = () => {
  const { objectMetadataItems } = useObjectMetadataItems();

  const messageMetadata = objectMetadataItems.find(
    (objectMetadataItem) =>
      objectMetadataItem.nameSingular === PRECATUR_CHAT_MESSAGE_OBJECT_NAME,
  );

  const hasField = (fieldName: string) =>
    messageMetadata?.fields.some(
      (field) => field.name === fieldName && field.isActive,
    ) ?? false;

  return (
    hasField(PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME) &&
    hasField(PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME)
  );
};
