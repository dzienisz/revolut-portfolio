import type { RealizedTrade } from '../../types/portfolio';
import { formatDate, formatNumber } from '../../utils/formatters';

interface RealizedTradesTableProps {
  trades: RealizedTrade[];
}

export function RealizedTradesTable({ trades }: RealizedTradesTableProps) {
  if (trades.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Brak zrealizowanych transakcji
      </div>
    );
  }

  const hasDateAcquired = trades.some(t => t.dateAcquired);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Zrealizowane transakcje ({trades.length})
        </h3>
      </div>
      <div className="overflow-x-auto max-h-96 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              {hasDateAcquired && (
                <th className="text-left px-4 py-3 font-medium text-gray-600">Data zakupu</th>
              )}
              <th className="text-left px-4 py-3 font-medium text-gray-600">Data sprzedaży</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Ticker</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Ilość</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Cena sprzedaży</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Koszt zakupu</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">P&L</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Waluta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {trades.map((trade, i) => {
              const pnlColor = trade.pnl >= 0 ? 'text-green-600' : 'text-red-600';
              return (
                <tr key={i} className="hover:bg-gray-50">
                  {hasDateAcquired && (
                    <td className="px-4 py-2 text-gray-900">
                      {trade.dateAcquired ? formatDate(trade.dateAcquired) : '—'}
                    </td>
                  )}
                  <td className="px-4 py-2 text-gray-900">{formatDate(trade.date)}</td>
                  <td className="px-4 py-2 font-medium text-gray-900">{trade.ticker}</td>
                  <td className="px-4 py-2 text-right">{formatNumber(trade.quantity, 4)}</td>
                  <td className="px-4 py-2 text-right">{formatNumber(trade.sellPrice)}</td>
                  <td className="px-4 py-2 text-right">{formatNumber(trade.costBasis)}</td>
                  <td className={`px-4 py-2 text-right font-medium ${pnlColor}`}>
                    {formatNumber(trade.pnl)} {trade.currency}
                  </td>
                  <td className="px-4 py-2 text-center text-gray-600">{trade.currency}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
