import { describe, expect, it } from 'vitest';
import { USAGE_NEGATIVE_AT, USAGE_WARNING_AT, usageRingStroke } from '../../web/src/readings/usage-tone.ts';

describe('usageRingStroke', () => {
  it('stays positive below the warning point', () => {
    expect(usageRingStroke(0)).toBe('stroke-positive');
    expect(usageRingStroke(USAGE_WARNING_AT - 1)).toBe('stroke-positive');
  });

  it('turns warning, then negative, from each point on', () => {
    expect(usageRingStroke(USAGE_WARNING_AT)).toBe('stroke-warning');
    expect(usageRingStroke(USAGE_NEGATIVE_AT - 1)).toBe('stroke-warning');
    expect(usageRingStroke(USAGE_NEGATIVE_AT)).toBe('stroke-negative');
    expect(usageRingStroke(100)).toBe('stroke-negative');
  });
});
