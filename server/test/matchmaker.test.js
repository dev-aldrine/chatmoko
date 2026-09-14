import { describe, it, expect, beforeEach } from 'vitest';
import { Matchmaker } from '../src/matchmaker.js';

describe('Matchmaker Engine', () => {
  let mm;

  beforeEach(() => {
    mm = new Matchmaker();
  });

  it('should enqueue user when queue is empty', () => {
    const res = mm.enqueue('user_1', ['gaming']);
    expect(res.matched).toBe(false);
    expect(mm.getStats().waitingCount).toBe(1);
  });

  it('should match two users randomly without tags', () => {
    const res1 = mm.enqueue('user_1');
    expect(res1.matched).toBe(false);

    const res2 = mm.enqueue('user_2');
    expect(res2.matched).toBe(true);
    expect(res2.partnerId).toBe('user_1');
    expect(res2.roomId).toBeDefined();
    expect(mm.getPartner('user_1')).toBe('user_2');
    expect(mm.getPartner('user_2')).toBe('user_1');
    expect(mm.getStats().waitingCount).toBe(0);
    expect(mm.getStats().activeConversationsCount).toBe(1);
  });

  it('should prioritize users with matching tags', () => {
    // Both user_1 and user_2 enqueue with distinct interests
    mm.waitingQueue.set('user_1', { socketId: 'user_1', tags: new Set(['music']), joinedAt: Date.now() });
    mm.waitingQueue.set('user_2', { socketId: 'user_2', tags: new Set(['coding']), joinedAt: Date.now() });
    
    // user_3 joins with 'coding' tag -> should match with user_2 instead of user_1
    const res = mm.enqueue('user_3', ['coding']);
    expect(res.matched).toBe(true);
    expect(res.partnerId).toBe('user_2');
    expect(res.commonTags).toContain('coding');
  });

  it('should clean up state on leave', () => {
    mm.enqueue('user_1');
    mm.enqueue('user_2');
    
    const leaveRes = mm.leave('user_1');
    expect(leaveRes.partnerId).toBe('user_2');
    expect(mm.getPartner('user_1')).toBeUndefined();
    expect(mm.getPartner('user_2')).toBeUndefined();
    expect(mm.getStats().activeConversationsCount).toBe(0);
  });
});
