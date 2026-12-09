import { FieldMetadataType } from 'twenty-shared/types';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';
import { isRecordMatchingRLSRowLevelPermissionPredicate } from 'src/engine/twenty-orm/utils/is-record-matching-rls-row-level-permission-predicate.util';
import { addPrecaturChatDirectSubscriberFilter } from 'src/modules/precatur-chat/utils/add-precatur-chat-direct-subscriber-filter.util';

const MEMBER_A = '11111111-1111-4111-8111-111111111111';
const MEMBER_B = '22222222-2222-4222-8222-222222222222';
const OUTSIDER = '33333333-3333-4333-8333-333333333333';

const buildField = (name: string, type: FieldMetadataType) =>
  ({
    id: `${name}-id`,
    universalIdentifier: `${name}-id`,
    name,
    type,
    objectMetadataId: 'message-object-id',
  }) as unknown as FlatFieldMetadata;

const buildFieldMaps = (
  fields: FlatFieldMetadata[],
): FlatEntityMaps<FlatFieldMetadata> => ({
  byUniversalIdentifier: Object.fromEntries(
    fields.map((field) => [field.universalIdentifier, field]),
  ),
  universalIdentifierById: Object.fromEntries(
    fields.map((field) => [field.id, field.universalIdentifier]),
  ),
  universalIdentifiersByApplicationId: {},
});

const buildObject = (fields: FlatFieldMetadata[], nameSingular: string) =>
  ({
    id: 'message-object-id',
    universalIdentifier: 'message-object-id',
    nameSingular,
    fieldIds: fields.map((field) => field.id),
  }) as unknown as FlatObjectMetadata;

const baseFields = [
  buildField('targetObjectNameSingular', FieldMetadataType.TEXT),
  buildField('targetRecordId', FieldMetadataType.UUID),
  buildField('body', FieldMetadataType.TEXT),
];
const directFields = [
  buildField('diretaMembroAId', FieldMetadataType.UUID),
  buildField('diretaMembroBId', FieldMetadataType.UUID),
];

const directMessage = {
  id: 'message-1',
  deletedAt: null,
  body: 'só para os dois',
  targetObjectNameSingular: 'conversaDireta',
  targetRecordId: 'thread-1',
  diretaMembroAId: MEMBER_A,
  diretaMembroBId: MEMBER_B,
};

const recordMessage = {
  id: 'message-2',
  deletedAt: null,
  body: 'sobre o negócio',
  targetObjectNameSingular: 'negociacao',
  targetRecordId: 'deal-1',
  diretaMembroAId: null,
  diretaMembroBId: null,
};

// Mesmo caminho do ObjectRecordEventPublisher: filtro do assinante avaliado
// em memória contra o registro do evento
const isDelivered = (
  record: Record<string, unknown>,
  workspaceMemberId: string | null,
  fields = [...baseFields, ...directFields],
  nameSingular = 'mensagemChat',
) => {
  const flatObjectMetadata = buildObject(fields, nameSingular);
  const flatFieldMetadataMaps = buildFieldMaps(fields);
  const filter = addPrecaturChatDirectSubscriberFilter({
    subscriberFilter: null,
    flatObjectMetadata,
    flatFieldMetadataMaps,
    workspaceMemberId,
  });

  return (
    filter === null ||
    isRecordMatchingRLSRowLevelPermissionPredicate({
      record,
      filter,
      flatObjectMetadata,
      flatFieldMetadataMaps,
    })
  );
};

describe('addPrecaturChatDirectSubscriberFilter (tempo real)', () => {
  it('should deliver a direct message to both members', () => {
    expect(isDelivered(directMessage, MEMBER_A)).toBe(true);
    expect(isDelivered(directMessage, MEMBER_B)).toBe(true);
  });

  it('should not deliver a direct message to someone outside', () => {
    expect(isDelivered(directMessage, OUTSIDER)).toBe(false);
    expect(isDelivered(directMessage, null)).toBe(false);
  });

  it('should keep delivering record chat messages to everyone', () => {
    expect(isDelivered(recordMessage, OUTSIDER)).toBe(true);
    expect(isDelivered(recordMessage, null)).toBe(true);
  });

  it('should change nothing before the direct fields exist', () => {
    expect(
      addPrecaturChatDirectSubscriberFilter({
        subscriberFilter: null,
        flatObjectMetadata: buildObject(baseFields, 'mensagemChat'),
        flatFieldMetadataMaps: buildFieldMaps(baseFields),
        workspaceMemberId: OUTSIDER,
      }),
    ).toBeNull();
  });

  it('should change nothing for other objects', () => {
    expect(
      addPrecaturChatDirectSubscriberFilter({
        subscriberFilter: null,
        flatObjectMetadata: buildObject(
          [...baseFields, ...directFields],
          'negociacao',
        ),
        flatFieldMetadataMaps: buildFieldMaps([...baseFields, ...directFields]),
        workspaceMemberId: OUTSIDER,
      }),
    ).toBeNull();
  });
});
