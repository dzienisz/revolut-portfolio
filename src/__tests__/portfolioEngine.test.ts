import { describe, it, expect } from 'vitest';
import type { Transaction } from '../types/transaction';
import { buildPortfolio, getYearlyTaxSummary, getAllocation, updatePositionPrices } from '../utils/portfolioEngine';

function tx(overrides: Partial<Transaction> & Pick<Transaction, 'ticker' | 'type'>): Transaction {
  return {
    date: new Date('2023-01-01'),
    quantity: 0,
    pricePerShare: 0,
    totalAmount: 0,
    currency: 'USD',
    fxRate: 4.0,
    ...overrides,
  };
}

describe('buildPortfolio', () => {
  it('handles simple buy', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', quantity: 10, pricePerShare: 150, totalAmount: 1500 }),
    ]);
    const pos = state.positions.get('AAPL');
    expect(pos).toBeDefined();
    expect(pos!.quantity).toBe(10);
    expect(pos!.avgCostBasis).toBe(150);
    expect(pos!.totalCostBasis).toBe(1500);
    expect(pos!.lots).toHaveLength(1);
  });

  it('handles multiple buys and calculates avg cost', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 100, totalAmount: 1000 }),
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-02-01'), quantity: 10, pricePerShare: 200, totalAmount: 2000 }),
    ]);
    const pos = state.positions.get('AAPL');
    expect(pos!.quantity).toBe(20);
    expect(pos!.totalCostBasis).toBe(3000);
    expect(pos!.avgCostBasis).toBe(150);
    expect(pos!.lots).toHaveLength(2);
  });

  it('handles FIFO sell', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 100, totalAmount: 1000 }),
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-02-01'), quantity: 10, pricePerShare: 200, totalAmount: 2000 }),
      tx({ ticker: 'AAPL', type: 'SELL', date: new Date('2023-03-01'), quantity: 5, pricePerShare: 150, totalAmount: 750 }),
    ]);
    const pos = state.positions.get('AAPL');
    expect(pos!.quantity).toBe(15);
    expect(pos!.lots).toHaveLength(2);
    expect(pos!.lots[0].quantity).toBe(5);
    expect(pos!.lots[0].pricePerShare).toBe(100);
    expect(pos!.lots[1].quantity).toBe(10);

    expect(state.realizedTrades).toHaveLength(1);
    expect(state.realizedTrades[0].pnl).toBe(250);
    expect(state.realizedTrades[0].costBasis).toBe(100);
  });

  it('handles partial sell across lots (FIFO)', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 5, pricePerShare: 100, totalAmount: 500 }),
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-02-01'), quantity: 5, pricePerShare: 200, totalAmount: 1000 }),
      tx({ ticker: 'AAPL', type: 'SELL', date: new Date('2023-03-01'), quantity: 7, pricePerShare: 150, totalAmount: 1050 }),
    ]);
    const pos = state.positions.get('AAPL');
    expect(pos!.quantity).toBe(3);
    expect(pos!.lots).toHaveLength(1);
    expect(pos!.lots[0].pricePerShare).toBe(200);
    expect(pos!.lots[0].quantity).toBe(3);

    expect(state.realizedTrades).toHaveLength(2);
    // First lot: 5 shares sold from lot at $100, sell at $150 => P&L = 5 * (150-100) = 250
    expect(state.realizedTrades[0].quantity).toBe(5);
    expect(state.realizedTrades[0].pnl).toBe(250);
    // Second lot: 2 shares sold from lot at $200, sell at $150 => P&L = 2 * (150-200) = -100
    expect(state.realizedTrades[1].quantity).toBe(2);
    expect(state.realizedTrades[1].pnl).toBe(-100);
  });

  it('handles full sell - removes position', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 100, totalAmount: 1000 }),
      tx({ ticker: 'AAPL', type: 'SELL', date: new Date('2023-02-01'), quantity: 10, pricePerShare: 120, totalAmount: 1200 }),
    ]);
    expect(state.positions.has('AAPL')).toBe(false);
    expect(state.realizedTrades).toHaveLength(1);
    expect(state.realizedTrades[0].pnl).toBe(200);
  });

  it('handles stock split - adjusts quantity but not cost basis', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 400, totalAmount: 4000 }),
      tx({ ticker: 'AAPL', type: 'STOCK SPLIT', date: new Date('2023-06-01'), quantity: 40 }),
    ]);
    const pos = state.positions.get('AAPL');
    expect(pos!.quantity).toBe(40);
    expect(pos!.totalCostBasis).toBe(4000);
    expect(pos!.avgCostBasis).toBe(100);
    expect(pos!.lots[0].quantity).toBe(40);
    expect(pos!.lots[0].pricePerShare).toBe(100);
  });

  it('handles dividend - does not change position', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 150, totalAmount: 1500 }),
      tx({ ticker: 'AAPL', type: 'DIVIDEND', date: new Date('2023-06-01'), quantity: 0, totalAmount: 25, fxRate: 4.2 }),
    ]);
    const pos = state.positions.get('AAPL');
    expect(pos!.quantity).toBe(10);
    expect(state.dividends).toHaveLength(1);
    expect(state.dividends[0].amount).toBe(25);
    expect(state.dividends[0].amountPLN).toBe(105);
  });

  it('tracks cash flows correctly', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 100, totalAmount: 1000, fxRate: 4 }),
      tx({ ticker: 'AAPL', type: 'SELL', date: new Date('2023-06-01'), quantity: 5, pricePerShare: 120, totalAmount: 600, fxRate: 4.2 }),
      tx({ ticker: 'AAPL', type: 'DIVIDEND', date: new Date('2023-06-15'), quantity: 0, totalAmount: 10, fxRate: 4.1 }),
    ]);
    expect(state.cashFlows).toHaveLength(3);
    expect(state.cashFlows[0].type).toBe('inflow');
    expect(state.cashFlows[0].amountPLN).toBe(-4000);
    expect(state.cashFlows[1].type).toBe('outflow');
    expect(state.cashFlows[2].type).toBe('dividend');
  });

  it('handles multiple tickers independently', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 150, totalAmount: 1500 }),
      tx({ ticker: 'MSFT', type: 'BUY', date: new Date('2023-01-02'), quantity: 5, pricePerShare: 300, totalAmount: 1500 }),
    ]);
    expect(state.positions.size).toBe(2);
    expect(state.positions.get('AAPL')!.quantity).toBe(10);
    expect(state.positions.get('MSFT')!.quantity).toBe(5);
  });
});

describe('getYearlyTaxSummary', () => {
  it('groups realized P&L and dividends by year in PLN', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 100, totalAmount: 1000, fxRate: 4 }),
      tx({ ticker: 'AAPL', type: 'SELL', date: new Date('2023-06-01'), quantity: 5, pricePerShare: 120, totalAmount: 600, fxRate: 4 }),
      tx({ ticker: 'AAPL', type: 'DIVIDEND', date: new Date('2023-07-01'), quantity: 0, totalAmount: 10, fxRate: 4 }),
      tx({ ticker: 'AAPL', type: 'SELL', date: new Date('2024-01-15'), quantity: 5, pricePerShare: 80, totalAmount: 400, fxRate: 4 }),
    ]);
    const summary = getYearlyTaxSummary(state);
    expect(summary).toHaveLength(2);
    expect(summary[0].year).toBe(2023);
    expect(summary[0].realizedGains).toBe(400); // 5 * (120-100) * 4
    expect(summary[0].dividends).toBe(40); // 10 * 4
    expect(summary[1].year).toBe(2024);
    expect(summary[1].realizedLosses).toBe(-400); // 5 * (80-100) * 4
  });
});

describe('getAllocation', () => {
  it('calculates percentages correctly', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 100, totalAmount: 1000, fxRate: 4 }),
      tx({ ticker: 'MSFT', type: 'BUY', date: new Date('2023-01-02'), quantity: 10, pricePerShare: 100, totalAmount: 1000, fxRate: 4 }),
    ]);
    const alloc = getAllocation(state);
    expect(alloc).toHaveLength(2);
    expect(alloc[0].percentage).toBeCloseTo(50, 0);
    expect(alloc[1].percentage).toBeCloseTo(50, 0);
  });
});

describe('updatePositionPrices', () => {
  it('calculates unrealized P&L with manual prices', () => {
    const state = buildPortfolio([
      tx({ ticker: 'AAPL', type: 'BUY', date: new Date('2023-01-01'), quantity: 10, pricePerShare: 100, totalAmount: 1000 }),
    ]);
    const updated = updatePositionPrices(state, { AAPL: 120 });
    const pos = updated.positions.get('AAPL')!;
    expect(pos.currentPrice).toBe(120);
    expect(pos.currentValue).toBe(1200);
    expect(pos.unrealizedPnL).toBe(200);
    expect(pos.unrealizedPnLPercent).toBeCloseTo(20);
  });
});
