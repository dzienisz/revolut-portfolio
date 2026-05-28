import type { Position } from '../../types/portfolio';
import { formatNumber, formatPercent } from '../../utils/formatters';

interface PositionsTableProps {
  positions: Map<string, Position>;
  manualPrices: Record<string, number>;
  onUpdatePrice: (ticker: string, price: number) => void;
}

export function PositionsTable({ positions, manualPrices, onUpdatePrice }: PositionsTableProps) {
  const positionList = Array.from(positions.values()).sort(
    (a, b) => (b.currentValue ?? b.totalCostBasis) - (a.currentValue ?? a.totalCostBasis)
  );

  if (positionList.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Brak otwartych pozycji
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Obecne pozycje</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Ticker</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Ilość</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Śr. cena zakupu</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Koszt</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Cena bieżąca</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Wartość</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">P&L</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">P&L %</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Waluta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {positionList.map(pos => {
              const pnlColor = (pos.unrealizedPnL ?? 0) >= 0 ? 'text-green-600' : 'text-red-600';
              return (
                <tr key={pos.ticker} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{pos.ticker}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(pos.quantity, 4)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(pos.avgCostBasis)}</td>
                  <td className="px-4 py-3 text-right">{formatNumber(pos.totalCostBasis)}</td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      step="0.01"
                      value={manualPrices[pos.ticker] ?? ''}
                      placeholder="—"
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) onUpdatePrice(pos.ticker, val);
                      }}
                      className="w-24 text-right border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {pos.currentValue != null ? formatNumber(pos.currentValue) : '—'}
                  </td>
                  <td className={`px-4 py-3 text-right font-medium ${pnlColor}`}>
                    {pos.unrealizedPnL != null ? formatNumber(pos.unrealizedPnL) : '—'}
                  </td>
                  <td className={`px-4 py-3 text-right ${pnlColor}`}>
                    {pos.unrealizedPnLPercent != null ? formatPercent(pos.unrealizedPnLPercent) : '—'}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-600">{pos.currency}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
