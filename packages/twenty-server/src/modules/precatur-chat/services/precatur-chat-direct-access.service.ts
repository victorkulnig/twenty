import { Injectable } from '@nestjs/common';

import { msg } from '@lingui/core/macro';
import { isDefined } from 'twenty-shared/utils';

import { type ObjectRecordFilter } from 'src/engine/api/graphql/workspace-query-builder/interfaces/object-record.interface';

import {
  CommonQueryRunnerException,
  CommonQueryRunnerExceptionCode,
} from 'src/engine/api/common/common-query-runners/errors/common-query-runner.exception';
import { isUserAuthContext } from 'src/engine/core-modules/auth/guards/is-user-auth-context.guard';
import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import { WorkspaceManyOrAllFlatEntityMapsCacheService } from 'src/engine/metadata-modules/flat-entity/services/workspace-many-or-all-flat-entity-maps-cache.service';
import { findFlatEntityByIdInFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-id-in-flat-entity-maps.util';
import { buildObjectIdByNameMaps } from 'src/engine/metadata-modules/flat-object-metadata/utils/build-object-id-by-name-maps.util';
import { PRECATUR_CHAT_MESSAGE_OBJECT_NAME } from 'src/modules/precatur-chat/constants/precatur-chat-object-names.constant';
import {
  buildPrecaturChatDirectVisibilityFilter,
  combinePrecaturChatFilters,
} from 'src/modules/precatur-chat/utils/build-precatur-chat-direct-visibility-filter.util';
import {
  getPrecaturChatDirectMessageError,
  PRECATUR_CHAT_DIRECT_LOCKED_FIELD_NAMES,
} from 'src/modules/precatur-chat/utils/get-precatur-chat-direct-message-error.util';
import { hasPrecaturChatDirectFields } from 'src/modules/precatur-chat/utils/has-precatur-chat-direct-fields.util';

// Sistema, chave de API e aplicações (integrações, rodízio, automações) veem e
// gravam tudo, como no resto do CRM. A trava vale para pessoas logadas.
const isRestrictedAuthContext = (authContext: WorkspaceAuthContext) =>
  authContext.type !== 'system' &&
  authContext.type !== 'apiKey' &&
  authContext.type !== 'application';

// Precatur: conversa direta (só as duas pessoas leem e escrevem nela)
@Injectable()
export class PrecaturChatDirectAccessService {
  constructor(
    private readonly flatEntityMapsCacheService: WorkspaceManyOrAllFlatEntityMapsCacheService,
  ) {}

  async restrictReadFilter<Filter extends ObjectRecordFilter>(
    authContext: WorkspaceAuthContext,
    filter: Filter | undefined,
  ): Promise<ObjectRecordFilter | undefined> {
    if (!isRestrictedAuthContext(authContext)) {
      return filter;
    }

    if (!(await this.isDirectChatProvisioned(authContext.workspace.id))) {
      return filter;
    }

    return combinePrecaturChatFilters(
      filter,
      buildPrecaturChatDirectVisibilityFilter(
        isUserAuthContext(authContext) ? authContext.workspaceMemberId : null,
      ),
    );
  }

  validateCreate(
    authContext: WorkspaceAuthContext,
    records: Record<string, unknown>[],
  ): void {
    if (!isRestrictedAuthContext(authContext)) {
      return;
    }

    for (const record of records) {
      const error = getPrecaturChatDirectMessageError({
        data: record,
        workspaceMemberId: isUserAuthContext(authContext)
          ? authContext.workspaceMemberId
          : '',
      });

      if (isDefined(error)) {
        throw new CommonQueryRunnerException(
          `Invalid direct chat message: ${error}`,
          CommonQueryRunnerExceptionCode.INVALID_QUERY_INPUT,
          {
            userFriendlyMessage: msg`Não foi possível enviar a mensagem nesta conversa.`,
          },
        );
      }
    }
  }

  validateUpdate(
    authContext: WorkspaceAuthContext,
    data: Record<string, unknown>,
  ): void {
    if (!isRestrictedAuthContext(authContext)) {
      return;
    }

    const lockedFieldName = PRECATUR_CHAT_DIRECT_LOCKED_FIELD_NAMES.find(
      (fieldName) => fieldName in data,
    );

    if (isDefined(lockedFieldName)) {
      throw new CommonQueryRunnerException(
        `Chat message field ${lockedFieldName} cannot be changed`,
        CommonQueryRunnerExceptionCode.INVALID_QUERY_INPUT,
        {
          userFriendlyMessage: msg`A conversa de uma mensagem não pode ser trocada.`,
        },
      );
    }
  }

  private async isDirectChatProvisioned(workspaceId: string) {
    const { flatObjectMetadataMaps, flatFieldMetadataMaps } =
      await this.flatEntityMapsCacheService.getOrRecomputeManyOrAllFlatEntityMaps(
        {
          workspaceId,
          flatMapsKeys: ['flatObjectMetadataMaps', 'flatFieldMetadataMaps'],
        },
      );

    const objectId = buildObjectIdByNameMaps(flatObjectMetadataMaps)
      .idByNameSingular[PRECATUR_CHAT_MESSAGE_OBJECT_NAME];

    const flatObjectMetadata = isDefined(objectId)
      ? findFlatEntityByIdInFlatEntityMaps({
          flatEntityId: objectId,
          flatEntityMaps: flatObjectMetadataMaps,
        })
      : undefined;

    return (
      isDefined(flatObjectMetadata) &&
      hasPrecaturChatDirectFields({ flatObjectMetadata, flatFieldMetadataMaps })
    );
  }
}
