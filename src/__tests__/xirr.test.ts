import { describe, it, expect } from 'vitest';
import { calculateXIRR } from '../utils/xirr';

describe('calculateXIRR', () => {
  it('returns null for less than 2 cash flows', () => {
    expect(calculateXIRR([{ date: new Date(), amount: -1000 }])).toBeNull();
  });

  it('returns null when all flows are same sign', () => {
    expect(
      calculateXIRR([
        { date: new Date('2023-01-01'), amount: -1000 },
        { date: new Date('2023-06-01'), amount: -500 },
      ])
    ).toBeNull();
  });

  it('calculates correct XIRR for simple investment', () => {
    const result = calculateXIRR([
      { date: new Date('2023-01-01'), amount: -1000 },
      { date: new Date('2024-01-01'), amount: 1100 },
    ]);
    expect(result).not.toBeNull();
    expect(result!).toBeCloseTo(0.1, 2);
  });

  it('calculates correct XIRR for multiple investments', () => {
    const result = calculateXIRR([
      { date: new Date('2023-01-01'), amount: -1000 },
      { date: new Date('2023-07-01'), amount: -1000 },
      { date: new Date('2024-01-01'), amount: 2200 },
    ]);
    expect(result).not.toBeNull();
    expect(result!).toBeGreaterThan(0);
  });

  it('handles negative returns', () => {
    const result = calculateXIRR([
      { date: new Date('2023-01-01'), amount: -1000 },
      { date: new Date('2024-01-01'), amount: 900 },
    ]);
    expect(result).not.toBeNull();
    expect(result!).toBeLessThan(0);
    expect(result!).toBeCloseTo(-0.1, 2);
  });
});
