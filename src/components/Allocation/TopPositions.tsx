import type { AllocationItem } from '../../types/portfolio';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface TopPositionsProps {
  allocation: AllocationItem[];
}

export function TopPositions({ allocation }: TopPositionsProps) {
  const top5 = allocation.slice(0, 5);
  const totalPercent = top5.reduce((sum, a) => sum + a.percentage, 0);

  if (top5.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-1">Top 5 pozycji</h3>
      <p className="text-sm text-gray-500 mb-4">
        Koncentracja: {formatNumber(totalPercent, 1)}% portfela
      </p>
      <div className="space-y-3">
        {top5.map((item, i) => (
          <div key={item.ticker} className="flex items-center gap-3">
            <span className="text-lg font-bold text-gray-400 w-6">{i + 1}</span>
            <div className="flex-1">
              <div className="flex justify-between items-baseline">
                <span className="font-medium text-gray-900">{item.ticker}</span>
                <span className="text-sm text-gray-600">{formatNumber(item.percentage, 1)}%</span>
              </div>
              <div className="mt-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{ width: `${Math.min(item.percentage, 100)}%` }}
                />
              </div>
            </div>
            <span className="text-sm font-medium text-gray-900 w-28 text-right">
              {formatCurrency(item.valuePLN)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
