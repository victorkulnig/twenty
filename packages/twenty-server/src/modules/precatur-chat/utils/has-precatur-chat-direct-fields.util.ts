import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { buildFieldMapsFromFlatObjectMetadata } from 'src/engine/metadata-modules/flat-field-metadata/utils/build-field-maps-from-flat-object-metadata.util';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';
import {
  PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME,
  PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME,
  PRECATUR_CHAT_MESSAGE_OBJECT_NAME,
} from 'src/modules/precatur-chat/constants/precatur-chat-object-names.constant';

// Os campos da conversa direta só existem depois do criar-chat.mjs. Antes
// disso não há conversa direta para esconder, e citar um campo inexistente no
// filtro derrubaria toda consulta ao chat.
export const hasPrecaturChatDirectFields = ({
  flatObjectMetadata,
  flatFieldMetadataMaps,
}: {
  flatObjectMetadata: FlatObjectMetadata;
  flatFieldMetadataMaps: FlatEntityMaps<FlatFieldMetadata>;
}): boolean => {
  if (flatObjectMetadata.nameSingular !== PRECATUR_CHAT_MESSAGE_OBJECT_NAME) {
    return false;
  }

  const { fieldIdByName } = buildFieldMapsFromFlatObjectMetadata(
    flatFieldMetadataMaps,
    flatObjectMetadata,
  );

  return (
    PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME in fieldIdByName &&
    PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME in fieldIdByName &&
    'targetObjectNameSingular' in fieldIdByName
  );
};
