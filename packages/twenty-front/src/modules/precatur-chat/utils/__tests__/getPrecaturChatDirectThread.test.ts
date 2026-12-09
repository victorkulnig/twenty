import {
  getPrecaturChatDirectOtherMemberId,
  getPrecaturChatDirectThreadTarget,
} from '@/precatur-chat/utils/getPrecaturChatDirectThread';

const MEMBER_A = '11111111-1111-4111-8111-111111111111';
const MEMBER_B = '22222222-2222-4222-8222-222222222222';

describe('getPrecaturChatDirectThreadTarget', () => {
  it('should match the server id for the same pair, in any order', () => {
    // Mesmo vetor do teste do servidor
    // (get-precatur-chat-direct-message-error.util.spec.ts)
    const expected = {
      targetObjectNameSingular: 'conversaDireta',
      targetRecordId: 'e9d05bd1-71ad-5450-8776-a80693b456fb',
      directMemberIds: [MEMBER_A, MEMBER_B],
    };

    expect(getPrecaturChatDirectThreadTarget(MEMBER_A, MEMBER_B)).toEqual(
      expected,
    );
    expect(getPrecaturChatDirectThreadTarget(MEMBER_B, MEMBER_A)).toEqual(
      expected,
    );
  });
});

describe('getPrecaturChatDirectOtherMemberId', () => {
  it('should return the other person of the conversation', () => {
    expect(
      getPrecaturChatDirectOtherMemberId([MEMBER_A, MEMBER_B], MEMBER_A),
    ).toBe(MEMBER_B);
    expect(
      getPrecaturChatDirectOtherMemberId([MEMBER_A, MEMBER_B], MEMBER_B),
    ).toBe(MEMBER_A);
  });
});
