import { buildPrecaturChatDirectVisibilityFilter } from 'src/modules/precatur-chat/utils/build-precatur-chat-direct-visibility-filter.util';
import { getPrecaturChatDirectMessageError } from 'src/modules/precatur-chat/utils/get-precatur-chat-direct-message-error.util';
import {
  getPrecaturChatDirectMemberPair,
  getPrecaturChatDirectThreadId,
} from 'src/modules/precatur-chat/utils/get-precatur-chat-direct-thread-id.util';

const MEMBER_A = '11111111-1111-4111-8111-111111111111';
const MEMBER_B = '22222222-2222-4222-8222-222222222222';
const OUTSIDER = '33333333-3333-4333-8333-333333333333';

// Mesmo vetor do teste do front (getPrecaturChatDirectThread.test.ts)
const THREAD_ID = 'e9d05bd1-71ad-5450-8776-a80693b456fb';

const buildDirectMessage = (overrides: Record<string, unknown> = {}) => ({
  body: 'oi',
  targetObjectNameSingular: 'conversaDireta',
  targetRecordId: THREAD_ID,
  diretaMembroAId: MEMBER_A,
  diretaMembroBId: MEMBER_B,
  mentionedWorkspaceMemberIds: [],
  ...overrides,
});

describe('getPrecaturChatDirectThreadId', () => {
  it('should give the same id whatever the order of the pair', () => {
    expect(getPrecaturChatDirectThreadId(MEMBER_A, MEMBER_B)).toBe(THREAD_ID);
    expect(getPrecaturChatDirectThreadId(MEMBER_B, MEMBER_A)).toBe(THREAD_ID);
    expect(getPrecaturChatDirectMemberPair(MEMBER_B, MEMBER_A)).toEqual([
      MEMBER_A,
      MEMBER_B,
    ]);
  });
});

describe('getPrecaturChatDirectMessageError', () => {
  it('should accept a message from either member', () => {
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage(),
        workspaceMemberId: MEMBER_A,
      }),
    ).toBeNull();
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage(),
        workspaceMemberId: MEMBER_B,
      }),
    ).toBeNull();
  });

  it('should refuse a message from someone outside the conversation', () => {
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage(),
        workspaceMemberId: OUTSIDER,
      }),
    ).toBe('NOT_PARTICIPANT');
  });

  it('should refuse a thread id that is not the pair one', () => {
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage({
          targetRecordId: getPrecaturChatDirectThreadId(MEMBER_A, OUTSIDER),
        }),
        workspaceMemberId: MEMBER_A,
      }),
    ).toBe('WRONG_THREAD');
  });

  it('should refuse members out of order, repeated or missing', () => {
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage({
          diretaMembroAId: MEMBER_B,
          diretaMembroBId: MEMBER_A,
        }),
        workspaceMemberId: MEMBER_A,
      }),
    ).toBe('INVALID_MEMBERS');
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage({ diretaMembroBId: MEMBER_A }),
        workspaceMemberId: MEMBER_A,
      }),
    ).toBe('INVALID_MEMBERS');
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage({ diretaMembroBId: null }),
        workspaceMemberId: MEMBER_A,
      }),
    ).toBe('MISSING_MEMBERS');
  });

  it('should refuse mentioning someone outside the conversation', () => {
    expect(
      getPrecaturChatDirectMessageError({
        data: buildDirectMessage({ mentionedWorkspaceMemberIds: [OUTSIDER] }),
        workspaceMemberId: MEMBER_A,
      }),
    ).toBe('MENTION_OUTSIDE');
  });

  it('should leave record chat messages alone unless they carry members', () => {
    const recordMessage = {
      body: 'oi',
      targetObjectNameSingular: 'negociacao',
      targetRecordId: 'deal-1',
    };

    expect(
      getPrecaturChatDirectMessageError({
        data: recordMessage,
        workspaceMemberId: OUTSIDER,
      }),
    ).toBeNull();
    expect(
      getPrecaturChatDirectMessageError({
        data: { ...recordMessage, diretaMembroAId: MEMBER_A },
        workspaceMemberId: OUTSIDER,
      }),
    ).toBe('MEMBERS_ON_RECORD_CHAT');
  });
});

describe('buildPrecaturChatDirectVisibilityFilter', () => {
  it('should let a member see record chats and their own direct chats', () => {
    expect(buildPrecaturChatDirectVisibilityFilter(MEMBER_A)).toEqual({
      or: [
        { targetObjectNameSingular: { neq: 'conversaDireta' } },
        { targetObjectNameSingular: { is: 'NULL' } },
        { diretaMembroAId: { eq: MEMBER_A } },
        { diretaMembroBId: { eq: MEMBER_A } },
      ],
    });
  });

  it('should hide every direct chat when there is no member', () => {
    expect(buildPrecaturChatDirectVisibilityFilter(null)).toEqual({
      or: [
        { targetObjectNameSingular: { neq: 'conversaDireta' } },
        { targetObjectNameSingular: { is: 'NULL' } },
      ],
    });
  });
});
