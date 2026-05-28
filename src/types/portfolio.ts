export interface FifoLot {
  date: Date;
  quantity: number;
  pricePerShare: number;
  currency: string;
  fxRate: number;
}

export interface Position {
  ticker: string;
  quantity: number;
  avgCostBasis: number;
  totalCostBasis: number;
  currency: string;
  lots: FifoLot[];
  currentPrice: number | null;
  currentValue: number | null;
  unrealizedPnL: number | null;
  unrealizedPnLPercent: number | null;
}

export interface RealizedTrade {
  date: Date;
  ticker: string;
  quantity: number;
  sellPrice: number;
  costBasis: number;
  pnl: number;
  pnlPLN: number;
  currency: string;
  fxRate: number;
  dateAcquired?: Date;
  securityName?: string;
}

export interface DividendRecord {
  date: Date;
  ticker: string;
  amount: number;
  amountPLN: number;
  currency: string;
  fxRate: number;
  withholdingTax?: number;
  grossAmount?: number;
  securityName?: string;
}

export interface PortfolioState {
  positions: Map<string, Position>;
  realizedTrades: RealizedTrade[];
  dividends: DividendRecord[];
  cashFlows: CashFlow[];
}

export interface CashFlow {
  date: Date;
  amount: number;
  amountPLN: number;
  type: 'inflow' | 'outflow' | 'dividend';
}

export interface YearlyTaxSummary {
  year: number;
  realizedGains: number;
  realizedLosses: number;
  netRealizedPnL: number;
  dividends: number;
  totalTaxable: number;
}

export interface CurrencyBreakdown {
  currency: string;
  totalValue: number;
  totalValuePLN: number;
  percentage: number;
}

export interface AllocationItem {
  ticker: string;
  value: number;
  valuePLN: number;
  percentage: number;
}

export interface PortfolioMetrics {
  totalInvested: number;
  totalCurrentValue: number;
  totalReturn: number;
  totalReturnPercent: number;
  xirr: number | null;
  realizedPnL: number;
  unrealizedPnL: number;
  totalDividends: number;
}

export interface BenchmarkDataPoint {
  date: string;
  value: number;
}
