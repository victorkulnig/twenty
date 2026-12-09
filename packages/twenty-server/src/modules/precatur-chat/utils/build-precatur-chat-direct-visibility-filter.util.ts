import { type ObjectRecordFilter } from 'src/engine/api/graphql/workspace-query-builder/interfaces/object-record.interface';

import {
  PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME,
  PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME,
  PRECATUR_CHAT_DIRECT_TARGET_OBJECT_NAME,
} from 'src/modules/precatur-chat/constants/precatur-chat-object-names.constant';

// Mensagem de chat visível para o membro: a de registro (todo mundo vê) ou a
// de conversa direta da qual ele participa. Sem membro (null), só as de
// registro. Usado nas consultas, no tempo real (SSE) e na busca.
export const buildPrecaturChatDirectVisibilityFilter = (
  workspaceMemberId: string | null,
): ObjectRecordFilter => ({
  or: [
    {
      targetObjectNameSingular: {
        neq: PRECATUR_CHAT_DIRECT_TARGET_OBJECT_NAME,
      },
    },
    { targetObjectNameSingular: { is: 'NULL' } },
    ...(workspaceMemberId === null
      ? []
      : [
          {
            [PRECATUR_CHAT_DIRECT_MEMBER_A_FIELD_NAME]: {
              eq: workspaceMemberId,
            },
          },
          {
            [PRECATUR_CHAT_DIRECT_MEMBER_B_FIELD_NAME]: {
              eq: workspaceMemberId,
            },
          },
        ]),
  ],
});

export const combinePrecaturChatFilters = (
  filter: ObjectRecordFilter | undefined | null,
  visibilityFilter: ObjectRecordFilter,
): ObjectRecordFilter =>
  filter === undefined || filter === null || Object.keys(filter).length === 0
    ? visibilityFilter
    : { and: [filter, visibilityFilter] };
