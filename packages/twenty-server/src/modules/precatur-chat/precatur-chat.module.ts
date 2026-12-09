import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WorkspaceDomainsModule } from 'src/engine/core-modules/domain/workspace-domains/workspace-domains.module';
import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { WorkspaceManyOrAllFlatEntityMapsCacheModule } from 'src/engine/metadata-modules/flat-entity/services/workspace-many-or-all-flat-entity-maps-cache.module';
import { PrecaturChatMentionNotificationJob } from 'src/modules/precatur-chat/jobs/precatur-chat-mention-notification.job';
import { PrecaturChatMessageListener } from 'src/modules/precatur-chat/listeners/precatur-chat-message.listener';
import { PrecaturChatDirectCreateManyPreQueryHook } from 'src/modules/precatur-chat/query-hooks/precatur-chat-direct.create-many.pre-query-hook';
import { PrecaturChatDirectCreateOnePreQueryHook } from 'src/modules/precatur-chat/query-hooks/precatur-chat-direct.create-one.pre-query-hook';
import { PrecaturChatDirectFindManyPreQueryHook } from 'src/modules/precatur-chat/query-hooks/precatur-chat-direct.find-many.pre-query-hook';
import { PrecaturChatDirectFindOnePreQueryHook } from 'src/modules/precatur-chat/query-hooks/precatur-chat-direct.find-one.pre-query-hook';
import { PrecaturChatDirectGroupByPreQueryHook } from 'src/modules/precatur-chat/query-hooks/precatur-chat-direct.group-by.pre-query-hook';
import { PrecaturChatDirectUpdateManyPreQueryHook } from 'src/modules/precatur-chat/query-hooks/precatur-chat-direct.update-many.pre-query-hook';
import { PrecaturChatDirectUpdateOnePreQueryHook } from 'src/modules/precatur-chat/query-hooks/precatur-chat-direct.update-one.pre-query-hook';
import { PrecaturChatDirectAccessService } from 'src/modules/precatur-chat/services/precatur-chat-direct-access.service';
import { PrecaturChatSystemMessageService } from 'src/modules/precatur-chat/services/precatur-chat-system-message.service';
import { PrecaturMigrationModeModule } from 'src/modules/precatur-migration-mode/precatur-migration-mode.module';

// Precatur: chat interno por registro (avisos de menção) e conversa direta
// entre duas pessoas (visível só para elas)
@Module({
  imports: [
    PrecaturMigrationModeModule,
    WorkspaceDomainsModule,
    WorkspaceManyOrAllFlatEntityMapsCacheModule,
    TypeOrmModule.forFeature([WorkspaceEntity]),
  ],
  providers: [
    PrecaturChatMessageListener,
    PrecaturChatMentionNotificationJob,
    PrecaturChatSystemMessageService,
    PrecaturChatDirectAccessService,
    PrecaturChatDirectFindManyPreQueryHook,
    PrecaturChatDirectFindOnePreQueryHook,
    PrecaturChatDirectGroupByPreQueryHook,
    PrecaturChatDirectCreateOnePreQueryHook,
    PrecaturChatDirectCreateManyPreQueryHook,
    PrecaturChatDirectUpdateOnePreQueryHook,
    PrecaturChatDirectUpdateManyPreQueryHook,
  ],
  exports: [PrecaturChatSystemMessageService],
})
export class PrecaturChatModule {}
