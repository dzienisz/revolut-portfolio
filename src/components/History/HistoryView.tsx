import type { Transaction } from '../../types/transaction';
import type { PortfolioState, YearlyTaxSummary } from '../../types/portfolio';
import { PortfolioChart } from './PortfolioChart';
import { CashFlowChart } from './CashFlowChart';
import { TaxTable } from './TaxTable';
import { DividendTable } from './DividendTable';

interface HistoryViewProps {
  transactions: Transaction[];
  state: PortfolioState;
  taxSummary: YearlyTaxSummary[];
}

export function HistoryView({ transactions, state, taxSummary }: HistoryViewProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Analiza historyczna</h2>
      <PortfolioChart transactions={transactions} />
      <CashFlowChart cashFlows={state.cashFlows} />
      <TaxTable summary={taxSummary} />
      <DividendTable dividends={state.dividends} />
    </div>
  );
}
