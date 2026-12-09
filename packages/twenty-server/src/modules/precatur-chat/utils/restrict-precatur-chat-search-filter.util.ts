import { type ObjectRecordFilter } from 'src/engine/api/graphql/workspace-query-builder/interfaces/object-record.interface';

import { isUserAuthContext } from 'src/engine/core-modules/auth/guards/is-user-auth-context.guard';
import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';
import {
  buildPrecaturChatDirectVisibilityFilter,
  combinePrecaturChatFilters,
} from 'src/modules/precatur-chat/utils/build-precatur-chat-direct-visibility-filter.util';
import { hasPrecaturChatDirectFields } from 'src/modules/precatur-chat/utils/has-precatur-chat-direct-fields.util';

// Precatur: a busca geral (Ctrl+K) lê o banco direto, sem os hooks de
// consulta. Mensagem direta só aparece para quem participa da conversa.
export const restrictPrecaturChatSearchFilter = ({
  filter,
  flatObjectMetadata,
  flatFieldMetadataMaps,
  authContext,
}: {
  filter: ObjectRecordFilter;
  flatObjectMetadata: FlatObjectMetadata;
  flatFieldMetadataMaps: FlatEntityMaps<FlatFieldMetadata>;
  authContext: WorkspaceAuthContext | undefined;
}): ObjectRecordFilter => {
  if (
    !hasPrecaturChatDirectFields({ flatObjectMetadata, flatFieldMetadataMaps })
  ) {
    return filter;
  }

  const isUnrestricted =
    authContext?.type === 'system' ||
    authContext?.type === 'apiKey' ||
    authContext?.type === 'application';

  if (isUnrestricted) {
    return filter;
  }

  return combinePrecaturChatFilters(
    filter,
    buildPrecaturChatDirectVisibilityFilter(
      authContext !== undefined && isUserAuthContext(authContext)
        ? authContext.workspaceMemberId
        : null,
    ),
  );
};
