import { describe, expect, it } from 'vitest';
import { computeRecommendedDeparture } from '../features/modes/AppDashboardPage';

describe('computeRecommendedDeparture', () => {
  it('computes departure time including elevator, walk, reentry, and first-visit buffers', () => {
    const res = computeRecommendedDeparture({
      arrivalTimeStr: '17:00',
      transitMin: 30,
      walkToStationMin: 8,
      hasElevator: true,
      reentryBufferMin: 5,
      isFirstVisit: true
    });
    // 30 + 8 + 3 + 5 + 12 = 58 min before 17:00 => 16:02
    expect(res.totalBufferMin).toBe(58);
    expect(res.leaveTimeStr).toBe('16:02');
  });
});
