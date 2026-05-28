import type { Transaction } from '../../types/transaction';
import { formatDate, formatNumber } from '../../utils/formatters';

interface TransactionTableProps {
  transactions: Transaction[];
}

const typeColors: Record<string, string> = {
  BUY: 'bg-green-100 text-green-800',
  SELL: 'bg-red-100 text-red-800',
  DIVIDEND: 'bg-blue-100 text-blue-800',
  'STOCK SPLIT': 'bg-purple-100 text-purple-800',
};

export function TransactionTable({ transactions }: TransactionTableProps) {
  if (transactions.length === 0) return null;

  const hasSecurityNames = transactions.some(tx => tx.securityName);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Wczytane transakcje ({transactions.length})
        </h3>
      </div>
      <div className="overflow-x-auto max-h-96 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Data</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Ticker</th>
              {hasSecurityNames && (
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nazwa</th>
              )}
              <th className="text-left px-4 py-3 font-medium text-gray-600">Typ</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Ilość</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Cena/szt.</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Kwota</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Waluta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((tx, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-gray-900">{formatDate(tx.date)}</td>
                <td className="px-4 py-2 font-medium text-gray-900">{tx.ticker}</td>
                {hasSecurityNames && (
                  <td className="px-4 py-2 text-gray-600 max-w-48 truncate">{tx.securityName ?? ''}</td>
                )}
                <td className="px-4 py-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[tx.type] ?? 'bg-gray-100 text-gray-800'}`}>
                    {tx.type}
                  </span>
                </td>
                <td className="px-4 py-2 text-right text-gray-900">{formatNumber(tx.quantity, 4)}</td>
                <td className="px-4 py-2 text-right text-gray-900">{formatNumber(tx.pricePerShare)}</td>
                <td className="px-4 py-2 text-right text-gray-900">{formatNumber(tx.totalAmount)}</td>
                <td className="px-4 py-2 text-center text-gray-600">{tx.currency}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
