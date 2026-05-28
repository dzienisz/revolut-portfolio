import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { PieLabelRenderProps } from 'recharts';
import type { AllocationItem } from '../../types/portfolio';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface AllocationPieChartProps {
  allocation: AllocationItem[];
}

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
  '#14b8a6', '#e11d48', '#0ea5e9', '#a855f7', '#22c55e',
];

export function AllocationPieChart({ allocation }: AllocationPieChartProps) {
  if (allocation.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Brak danych alokacji
      </div>
    );
  }

  const top10 = allocation.slice(0, 10);
  const restValue = allocation.slice(10).reduce((sum, a) => sum + a.valuePLN, 0);
  const restPercent = allocation.slice(10).reduce((sum, a) => sum + a.percentage, 0);

  const chartData = [
    ...top10.map(a => ({ name: a.ticker, value: a.valuePLN, percentage: a.percentage })),
    ...(restValue > 0 ? [{ name: 'Inne', value: restValue, percentage: restPercent }] : []),
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Alokacja per ticker</h3>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={80}
            outerRadius={140}
            dataKey="value"
            nameKey="name"
            label={(props: PieLabelRenderProps) => {
              const name = String(props.name ?? '');
              const percentage = Number(props.percent ?? 0) * 100;
              return `${name} ${formatNumber(percentage, 1)}%`;
            }}
          >
            {chartData.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [formatCurrency(Number(value)), 'Wartość']}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
