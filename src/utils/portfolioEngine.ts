import type { Transaction } from '../types/transaction';
import type {
  PortfolioState,
  Position,
  FifoLot,
  RealizedTrade,
  DividendRecord,
  CashFlow,
  YearlyTaxSummary,
  CurrencyBreakdown,
  AllocationItem,
  PortfolioMetrics,
} from '../types/portfolio';

function clonePosition(pos: Position): Position {
  return {
    ...pos,
    lots: pos.lots.map(l => ({ ...l })),
  };
}

function processBuy(positions: Map<string, Position>, tx: Transaction): CashFlow {
  const existing = positions.get(tx.ticker);
  const lot: FifoLot = {
    date: tx.date,
    quantity: tx.quantity,
    pricePerShare: tx.pricePerShare,
    currency: tx.currency,
    fxRate: tx.fxRate,
  };

  if (existing) {
    const pos = clonePosition(existing);
    pos.lots.push(lot);
    pos.quantity += tx.quantity;
    pos.totalCostBasis += Math.abs(tx.totalAmount);
    pos.avgCostBasis = pos.totalCostBasis / pos.quantity;
    positions.set(tx.ticker, pos);
  } else {
    positions.set(tx.ticker, {
      ticker: tx.ticker,
      quantity: tx.quantity,
      avgCostBasis: tx.pricePerShare,
      totalCostBasis: Math.abs(tx.totalAmount),
      currency: tx.currency,
      lots: [lot],
      currentPrice: null,
      currentValue: null,
      unrealizedPnL: null,
      unrealizedPnLPercent: null,
    });
  }

  const amountPLN = Math.abs(tx.totalAmount) * tx.fxRate;
  return { date: tx.date, amount: -Math.abs(tx.totalAmount), amountPLN: -amountPLN, type: 'inflow' };
}

function processSell(
  positions: Map<string, Position>,
  tx: Transaction
): { cashFlow: CashFlow; realizedTrades: RealizedTrade[] } {
  const pos = positions.get(tx.ticker);
  if (!pos) {
    return {
      cashFlow: { date: tx.date, amount: Math.abs(tx.totalAmount), amountPLN: Math.abs(tx.totalAmount) * tx.fxRate, type: 'outflow' },
      realizedTrades: [],
    };
  }

  const updated = clonePosition(pos);
  let remainingQty = tx.quantity;
  const trades: RealizedTrade[] = [];

  while (remainingQty > 0 && updated.lots.length > 0) {
    const lot = updated.lots[0];
    const sellQty = Math.min(remainingQty, lot.quantity);
    const costBasis = sellQty * lot.pricePerShare;
    const sellProceeds = sellQty * tx.pricePerShare;
    const pnl = sellProceeds - costBasis;

    trades.push({
      date: tx.date,
      ticker: tx.ticker,
      quantity: sellQty,
      sellPrice: tx.pricePerShare,
      costBasis: lot.pricePerShare,
      pnl,
      pnlPLN: pnl * tx.fxRate,
      currency: tx.currency,
      fxRate: tx.fxRate,
      dateAcquired: tx.dateAcquired ?? lot.date,
      securityName: tx.securityName,
    });

    lot.quantity -= sellQty;
    remainingQty -= sellQty;

    if (lot.quantity <= 0.0001) {
      updated.lots.shift();
    }
  }

  updated.quantity -= tx.quantity;
  if (updated.quantity <= 0.0001) {
    updated.quantity = 0;
    updated.totalCostBasis = 0;
    updated.avgCostBasis = 0;
  } else {
    updated.totalCostBasis = updated.lots.reduce((sum, l) => sum + l.quantity * l.pricePerShare, 0);
    updated.avgCostBasis = updated.totalCostBasis / updated.quantity;
  }

  if (updated.quantity <= 0.0001) {
    positions.delete(tx.ticker);
  } else {
    positions.set(tx.ticker, updated);
  }

  const amountPLN = Math.abs(tx.totalAmount) * tx.fxRate;
  return {
    cashFlow: { date: tx.date, amount: Math.abs(tx.totalAmount), amountPLN, type: 'outflow' },
    realizedTrades: trades,
  };
}

function processStockSplit(positions: Map<string, Position>, tx: Transaction): void {
  const pos = positions.get(tx.ticker);
  if (!pos) return;

  const updated = clonePosition(pos);
  const newQuantity = tx.quantity;
  const ratio = newQuantity / updated.quantity;

  updated.quantity = newQuantity;
  updated.avgCostBasis = updated.totalCostBasis / newQuantity;

  for (const lot of updated.lots) {
    lot.quantity *= ratio;
    lot.pricePerShare /= ratio;
  }

  positions.set(tx.ticker, updated);
}

function processDividend(tx: Transaction): { dividend: DividendRecord; cashFlow: CashFlow } {
  const amount = Math.abs(tx.totalAmount);
  const amountPLN = amount * tx.fxRate;
  return {
    dividend: {
      date: tx.date,
      ticker: tx.ticker,
      amount,
      amountPLN,
      currency: tx.currency,
      fxRate: tx.fxRate,
      withholdingTax: tx.withholdingTax,
      grossAmount: tx.grossAmount,
      securityName: tx.securityName,
    },
    cashFlow: { date: tx.date, amount, amountPLN, type: 'dividend' },
  };
}

export function buildPortfolio(transactions: Transaction[]): PortfolioState {
  const positions = new Map<string, Position>();
  const realizedTrades: RealizedTrade[] = [];
  const dividends: DividendRecord[] = [];
  const cashFlows: CashFlow[] = [];

  const sorted = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());

  for (const tx of sorted) {
    switch (tx.type) {
      case 'BUY': {
        const cf = processBuy(positions, tx);
        cashFlows.push(cf);
        break;
      }
      case 'SELL': {
        const result = processSell(positions, tx);
        cashFlows.push(result.cashFlow);
        realizedTrades.push(...result.realizedTrades);
        break;
      }
      case 'STOCK SPLIT': {
        processStockSplit(positions, tx);
        break;
      }
      case 'DIVIDEND': {
        const result = processDividend(tx);
        dividends.push(result.dividend);
        cashFlows.push(result.cashFlow);
        break;
      }
    }
  }

  return { positions, realizedTrades, dividends, cashFlows };
}

export function getYearlyTaxSummary(state: PortfolioState): YearlyTaxSummary[] {
  const yearMap = new Map<number, YearlyTaxSummary>();

  for (const trade of state.realizedTrades) {
    const year = trade.date.getFullYear();
    if (!yearMap.has(year)) {
      yearMap.set(year, { year, realizedGains: 0, realizedLosses: 0, netRealizedPnL: 0, dividends: 0, totalTaxable: 0 });
    }
    const summary = yearMap.get(year)!;
    if (trade.pnlPLN >= 0) {
      summary.realizedGains += trade.pnlPLN;
    } else {
      summary.realizedLosses += trade.pnlPLN;
    }
    summary.netRealizedPnL += trade.pnlPLN;
  }

  for (const div of state.dividends) {
    const year = div.date.getFullYear();
    if (!yearMap.has(year)) {
      yearMap.set(year, { year, realizedGains: 0, realizedLosses: 0, netRealizedPnL: 0, dividends: 0, totalTaxable: 0 });
    }
    yearMap.get(year)!.dividends += div.amountPLN;
  }

  for (const summary of yearMap.values()) {
    summary.totalTaxable = summary.netRealizedPnL + summary.dividends;
  }

  return Array.from(yearMap.values()).sort((a, b) => a.year - b.year);
}

export function getCurrencyBreakdown(state: PortfolioState): CurrencyBreakdown[] {
  const currMap = new Map<string, number>();
  let total = 0;

  for (const pos of state.positions.values()) {
    const value = pos.currentValue ?? pos.totalCostBasis;
    const valuePLN = value * (pos.lots[0]?.fxRate ?? 1);
    const curr = pos.currency;
    currMap.set(curr, (currMap.get(curr) ?? 0) + valuePLN);
    total += valuePLN;
  }

  return Array.from(currMap.entries()).map(([currency, totalValuePLN]) => ({
    currency,
    totalValue: totalValuePLN,
    totalValuePLN,
    percentage: total > 0 ? (totalValuePLN / total) * 100 : 0,
  })).sort((a, b) => b.totalValuePLN - a.totalValuePLN);
}

export function getAllocation(state: PortfolioState): AllocationItem[] {
  const items: AllocationItem[] = [];
  let total = 0;

  for (const pos of state.positions.values()) {
    const value = pos.currentValue ?? pos.totalCostBasis;
    const valuePLN = value * (pos.lots[0]?.fxRate ?? 1);
    items.push({ ticker: pos.ticker, value, valuePLN, percentage: 0 });
    total += valuePLN;
  }

  for (const item of items) {
    item.percentage = total > 0 ? (item.valuePLN / total) * 100 : 0;
  }

  return items.sort((a, b) => b.valuePLN - a.valuePLN);
}

export function getPortfolioMetrics(state: PortfolioState): PortfolioMetrics {
  let totalInvested = 0;
  let totalCurrentValue = 0;
  let unrealizedPnL = 0;

  for (const pos of state.positions.values()) {
    totalInvested += pos.totalCostBasis * (pos.lots[0]?.fxRate ?? 1);
    const cv = pos.currentValue ?? pos.totalCostBasis;
    totalCurrentValue += cv * (pos.lots[0]?.fxRate ?? 1);
    unrealizedPnL += (pos.unrealizedPnL ?? 0) * (pos.lots[0]?.fxRate ?? 1);
  }

  const realizedPnL = state.realizedTrades.reduce((sum, t) => sum + t.pnlPLN, 0);
  const totalDividends = state.dividends.reduce((sum, d) => sum + d.amountPLN, 0);
  const totalReturn = realizedPnL + unrealizedPnL + totalDividends;
  const totalReturnPercent = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

  return {
    totalInvested,
    totalCurrentValue,
    totalReturn,
    totalReturnPercent,
    xirr: null,
    realizedPnL,
    unrealizedPnL,
    totalDividends,
  };
}

export function updatePositionPrices(
  state: PortfolioState,
  prices: Record<string, number>
): PortfolioState {
  const newPositions = new Map<string, Position>();
  for (const [ticker, pos] of state.positions) {
    const price = prices[ticker];
    if (price !== undefined) {
      const currentValue = pos.quantity * price;
      const unrealizedPnL = currentValue - pos.totalCostBasis;
      const unrealizedPnLPercent = pos.totalCostBasis > 0 ? (unrealizedPnL / pos.totalCostBasis) * 100 : 0;
      newPositions.set(ticker, {
        ...pos,
        lots: pos.lots.map(l => ({ ...l })),
        currentPrice: price,
        currentValue,
        unrealizedPnL,
        unrealizedPnLPercent,
      });
    } else {
      newPositions.set(ticker, { ...pos, lots: pos.lots.map(l => ({ ...l })) });
    }
  }
  return { ...state, positions: newPositions };
}
