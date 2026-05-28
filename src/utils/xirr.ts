interface CashFlowEntry {
  date: Date;
  amount: number;
}

function xnpv(rate: number, cashFlows: CashFlowEntry[]): number {
  const d0 = cashFlows[0].date.getTime();
  return cashFlows.reduce((sum, cf) => {
    const years = (cf.date.getTime() - d0) / (365.25 * 24 * 60 * 60 * 1000);
    return sum + cf.amount / Math.pow(1 + rate, years);
  }, 0);
}

function xnpvDerivative(rate: number, cashFlows: CashFlowEntry[]): number {
  const d0 = cashFlows[0].date.getTime();
  return cashFlows.reduce((sum, cf) => {
    const years = (cf.date.getTime() - d0) / (365.25 * 24 * 60 * 60 * 1000);
    return sum - years * cf.amount / Math.pow(1 + rate, years + 1);
  }, 0);
}

export function calculateXIRR(
  cashFlows: CashFlowEntry[],
  guess: number = 0.1,
  maxIterations: number = 1000,
  tolerance: number = 1e-7
): number | null {
  if (cashFlows.length < 2) return null;

  const hasPositive = cashFlows.some(cf => cf.amount > 0);
  const hasNegative = cashFlows.some(cf => cf.amount < 0);
  if (!hasPositive || !hasNegative) return null;

  let rate = guess;
  for (let i = 0; i < maxIterations; i++) {
    const npv = xnpv(rate, cashFlows);
    const derivative = xnpvDerivative(rate, cashFlows);

    if (Math.abs(derivative) < 1e-12) {
      rate += 0.01;
      continue;
    }

    const newRate = rate - npv / derivative;

    if (Math.abs(newRate - rate) < tolerance) {
      return newRate;
    }

    rate = newRate;

    if (rate < -0.999) rate = -0.99;
    if (rate > 100) rate = 10;
  }

  return null;
}

export function prepareXIRRCashFlows(
  cashFlows: { date: Date; amountPLN: number; type: 'inflow' | 'outflow' | 'dividend' }[],
  currentPortfolioValue: number
): CashFlowEntry[] {
  const entries: CashFlowEntry[] = cashFlows
    .filter(cf => cf.type === 'inflow' || cf.type === 'outflow')
    .map(cf => ({
      date: cf.date,
      amount: cf.amountPLN,
    }));

  if (currentPortfolioValue > 0) {
    entries.push({
      date: new Date(),
      amount: currentPortfolioValue,
    });
  }

  return entries.sort((a, b) => a.date.getTime() - b.date.getTime());
}
