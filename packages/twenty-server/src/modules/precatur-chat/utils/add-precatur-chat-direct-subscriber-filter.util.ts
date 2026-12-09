import { type RecordGqlOperationFilter } from 'twenty-shared/types';
import { combineFilters } from 'twenty-shared/utils';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';
import { buildPrecaturChatDirectVisibilityFilter } from 'src/modules/precatur-chat/utils/build-precatur-chat-direct-visibility-filter.util';
import { hasPrecaturChatDirectFields } from 'src/modules/precatur-chat/utils/has-precatur-chat-direct-fields.util';

// Precatur: o tempo real (SSE) não passa pelos hooks de consulta, só pelo
// filtro de permissão por linha. Sem isto, quem tem a caixa "Bate-papos"
// aberta receberia as mensagens diretas dos outros.
export const addPrecaturChatDirectSubscriberFilter = ({
  subscriberFilter,
  flatObjectMetadata,
  flatFieldMetadataMaps,
  workspaceMemberId,
}: {
  subscriberFilter: RecordGqlOperationFilter | null;
  flatObjectMetadata: FlatObjectMetadata;
  flatFieldMetadataMaps: FlatEntityMaps<FlatFieldMetadata>;
  workspaceMemberId: string | null;
}): RecordGqlOperationFilter | null => {
  if (
    !hasPrecaturChatDirectFields({ flatObjectMetadata, flatFieldMetadataMaps })
  ) {
    return subscriberFilter;
  }

  const visibilityFilter = buildPrecaturChatDirectVisibilityFilter(
    workspaceMemberId,
  ) as RecordGqlOperationFilter;

  return subscriberFilter === null || Object.keys(subscriberFilter).length === 0
    ? visibilityFilter
    : combineFilters([subscriberFilter, visibilityFilter]);
};
