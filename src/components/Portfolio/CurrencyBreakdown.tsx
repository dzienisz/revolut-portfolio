import type { CurrencyBreakdown as CurrencyBreakdownType } from '../../types/portfolio';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface CurrencyBreakdownProps {
  breakdown: CurrencyBreakdownType[];
}

const currencyColors: Record<string, string> = {
  USD: 'bg-green-500',
  EUR: 'bg-blue-500',
  GBP: 'bg-purple-500',
  PLN: 'bg-red-500',
};

export function CurrencyBreakdownView({ breakdown }: CurrencyBreakdownProps) {
  if (breakdown.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Podział walutowy</h3>
      <div className="space-y-3">
        {breakdown.map(item => (
          <div key={item.currency} className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${currencyColors[item.currency] ?? 'bg-gray-400'}`} />
            <span className="font-medium text-gray-900 w-12">{item.currency}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
              <div
                className={`h-full rounded-full ${currencyColors[item.currency] ?? 'bg-gray-400'} opacity-70`}
                style={{ width: `${Math.min(item.percentage, 100)}%` }}
              />
            </div>
            <span className="text-sm text-gray-600 w-20 text-right">
              {formatPercent(item.percentage).replace('+', '')}
            </span>
            <span className="text-sm font-medium text-gray-900 w-32 text-right">
              {formatCurrency(item.totalValuePLN)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
