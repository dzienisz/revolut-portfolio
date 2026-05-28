import type { PortfolioMetrics } from '../../types/portfolio';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface MetricsPanelProps {
  metrics: PortfolioMetrics;
}

interface MetricCardProps {
  label: string;
  value: string;
  subtitle?: string;
  color?: string;
}

function MetricCard({ label, value, subtitle, color = 'text-gray-900' }: MetricCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}

export function MetricsPanel({ metrics }: MetricsPanelProps) {
  const returnColor = metrics.totalReturn >= 0 ? 'text-green-600' : 'text-red-600';
  const realizedColor = metrics.realizedPnL >= 0 ? 'text-green-600' : 'text-red-600';
  const unrealizedColor = metrics.unrealizedPnL >= 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Metryki</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          label="Zainwestowano (PLN)"
          value={formatCurrency(metrics.totalInvested)}
        />
        <MetricCard
          label="Bieżąca wartość (PLN)"
          value={formatCurrency(metrics.totalCurrentValue)}
        />
        <MetricCard
          label="Całkowity zwrot"
          value={formatCurrency(metrics.totalReturn)}
          subtitle={formatPercent(metrics.totalReturnPercent)}
          color={returnColor}
        />
        <MetricCard
          label="Zrealizowany P&L (PLN)"
          value={formatCurrency(metrics.realizedPnL)}
          color={realizedColor}
        />
        <MetricCard
          label="Niezrealizowany P&L (PLN)"
          value={formatCurrency(metrics.unrealizedPnL)}
          color={unrealizedColor}
        />
        <MetricCard
          label="Dywidendy łącznie (PLN)"
          value={formatCurrency(metrics.totalDividends)}
          color="text-blue-600"
        />
        <MetricCard
          label="XIRR (roczna stopa zwrotu)"
          value={metrics.xirr != null ? formatPercent(metrics.xirr * 100) : 'Brak danych'}
          subtitle="Uwzględnia czas wpłat"
          color={metrics.xirr != null ? (metrics.xirr >= 0 ? 'text-green-600' : 'text-red-600') : 'text-gray-400'}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Benchmark S&P 500</h3>
        <p className="text-sm text-gray-500">
          Opcjonalna funkcja: wprowadź ręcznie dane benchmarku S&P 500, aby porównać wyniki portfela z indeksem.
          Ta funkcjonalność będzie dostępna w przyszłej wersji.
        </p>
      </div>
    </div>
  );
}
