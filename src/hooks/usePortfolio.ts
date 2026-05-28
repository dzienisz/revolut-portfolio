import { useState, useMemo, useCallback } from 'react';
import type { Transaction } from '../types/transaction';
import type { PortfolioState } from '../types/portfolio';
import {
  buildPortfolio,
  getYearlyTaxSummary,
  getCurrencyBreakdown,
  getAllocation,
  getPortfolioMetrics,
  updatePositionPrices,
} from '../utils/portfolioEngine';
import { calculateXIRR, prepareXIRRCashFlows } from '../utils/xirr';
import { useLocalStorage } from './useLocalStorage';

export interface SerializedTransaction {
  date: string;
  ticker: string;
  type: string;
  quantity: number;
  pricePerShare: number;
  totalAmount: number;
  currency: string;
  fxRate: number;
  securityName?: string;
  isin?: string;
  dateAcquired?: string;
  withholdingTax?: number;
  grossAmount?: number;
}

function serializeTransactions(txs: Transaction[]): SerializedTransaction[] {
  return txs.map(tx => ({
    ...tx,
    date: tx.date.toISOString(),
    type: tx.type,
    dateAcquired: tx.dateAcquired?.toISOString(),
  }));
}

function deserializeTransactions(data: SerializedTransaction[]): Transaction[] {
  return data.map(d => ({
    ...d,
    date: new Date(d.date),
    type: d.type as Transaction['type'],
    dateAcquired: d.dateAcquired ? new Date(d.dateAcquired) : undefined,
  }));
}

export function usePortfolio() {
  const [savedTransactions, setSavedTransactions] = useLocalStorage<SerializedTransaction[]>('portfolio-transactions', []);
  const [manualPrices, setManualPrices] = useLocalStorage<Record<string, number>>('portfolio-prices', {});

  const [transactions, setTransactionsState] = useState<Transaction[]>(() =>
    deserializeTransactions(savedTransactions)
  );

  const setTransactions = useCallback(
    (txs: Transaction[]) => {
      setTransactionsState(txs);
      setSavedTransactions(serializeTransactions(txs));
    },
    [setSavedTransactions]
  );

  const portfolioState = useMemo<PortfolioState | null>(() => {
    if (transactions.length === 0) return null;
    const state = buildPortfolio(transactions);
    if (Object.keys(manualPrices).length > 0) {
      return updatePositionPrices(state, manualPrices);
    }
    return state;
  }, [transactions, manualPrices]);

  const taxSummary = useMemo(() => {
    if (!portfolioState) return [];
    return getYearlyTaxSummary(portfolioState);
  }, [portfolioState]);

  const currencyBreakdown = useMemo(() => {
    if (!portfolioState) return [];
    return getCurrencyBreakdown(portfolioState);
  }, [portfolioState]);

  const allocation = useMemo(() => {
    if (!portfolioState) return [];
    return getAllocation(portfolioState);
  }, [portfolioState]);

  const metrics = useMemo(() => {
    if (!portfolioState) return null;
    const m = getPortfolioMetrics(portfolioState);

    const xirrFlows = prepareXIRRCashFlows(portfolioState.cashFlows, m.totalCurrentValue);
    m.xirr = calculateXIRR(xirrFlows);

    return m;
  }, [portfolioState]);

  const updatePrice = useCallback(
    (ticker: string, price: number) => {
      setManualPrices(prev => ({ ...prev, [ticker]: price }));
    },
    [setManualPrices]
  );

  const clearData = useCallback(() => {
    setTransactions([]);
    setManualPrices({});
  }, [setTransactions, setManualPrices]);

  return {
    transactions,
    setTransactions,
    portfolioState,
    taxSummary,
    currencyBreakdown,
    allocation,
    metrics,
    manualPrices,
    updatePrice,
    clearData,
  };
}
