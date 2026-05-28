import type { PortfolioState, CurrencyBreakdown as CurrencyBreakdownType } from '../../types/portfolio';
import { PositionsTable } from './PositionsTable';
import { CurrencyBreakdownView } from './CurrencyBreakdown';
import { RealizedTradesTable } from './RealizedTradesTable';

interface PortfolioViewProps {
  state: PortfolioState;
  currencyBreakdown: CurrencyBreakdownType[];
  manualPrices: Record<string, number>;
  onUpdatePrice: (ticker: string, price: number) => void;
}

export function PortfolioView({ state, currencyBreakdown, manualPrices, onUpdatePrice }: PortfolioViewProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Portfel</h2>
      <PositionsTable
        positions={state.positions}
        manualPrices={manualPrices}
        onUpdatePrice={onUpdatePrice}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CurrencyBreakdownView breakdown={currencyBreakdown} />
      </div>
      <RealizedTradesTable trades={state.realizedTrades} />
    </div>
  );
}
