import { type WorkspacePreQueryHookInstance } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/interfaces/workspace-query-hook.interface';
import { type FindManyResolverArgs } from 'src/engine/api/graphql/workspace-resolver-builder/interfaces/workspace-resolvers-builder.interface';

import { WorkspaceQueryHook } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/decorators/workspace-query-hook.decorator';
import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import { PrecaturChatDirectAccessService } from 'src/modules/precatur-chat/services/precatur-chat-direct-access.service';

// O filtro é trocado no próprio payload: o serviço de hooks faz merge profundo
// do retorno, e um objeto novo misturaria os "and" do filtro original.
@WorkspaceQueryHook(`mensagemChat.findMany`)
export class PrecaturChatDirectFindManyPreQueryHook implements WorkspacePreQueryHookInstance {
  constructor(
    private readonly precaturChatDirectAccessService: PrecaturChatDirectAccessService,
  ) {}

  async execute(
    authContext: WorkspaceAuthContext,
    _objectName: string,
    payload: FindManyResolverArgs,
  ): Promise<FindManyResolverArgs> {
    payload.filter =
      await this.precaturChatDirectAccessService.restrictReadFilter(
        authContext,
        payload.filter,
      );

    return payload;
  }
}
