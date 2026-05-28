import type { YearlyTaxSummary } from '../../types/portfolio';
import { formatCurrency } from '../../utils/formatters';

interface TaxTableProps {
  summary: YearlyTaxSummary[];
}

export function TaxTable({ summary }: TaxTableProps) {
  if (summary.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Brak danych podatkowych
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Tabela podatkowa (PLN)</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Rok</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Zyski zrealizowane</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Straty zrealizowane</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Netto P&L</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Dywidendy</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Razem do opodatkowania</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {summary.map(row => (
              <tr key={row.year} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{row.year}</td>
                <td className="px-4 py-3 text-right text-green-600">{formatCurrency(row.realizedGains)}</td>
                <td className="px-4 py-3 text-right text-red-600">{formatCurrency(row.realizedLosses)}</td>
                <td className={`px-4 py-3 text-right font-medium ${row.netRealizedPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(row.netRealizedPnL)}
                </td>
                <td className="px-4 py-3 text-right text-blue-600">{formatCurrency(row.dividends)}</td>
                <td className={`px-4 py-3 text-right font-bold ${row.totalTaxable >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {formatCurrency(row.totalTaxable)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
