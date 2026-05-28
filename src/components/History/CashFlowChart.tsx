import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { CashFlow } from '../../types/portfolio';

interface CashFlowChartProps {
  cashFlows: CashFlow[];
}

export function CashFlowChart({ cashFlows }: CashFlowChartProps) {
  const chartData = useMemo(() => {
    const monthMap = new Map<string, { inflows: number; outflows: number; dividends: number }>();

    for (const cf of cashFlows) {
      const key = `${cf.date.getFullYear()}-${String(cf.date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthMap.has(key)) monthMap.set(key, { inflows: 0, outflows: 0, dividends: 0 });
      const entry = monthMap.get(key)!;

      if (cf.type === 'inflow') {
        entry.inflows += Math.abs(cf.amountPLN);
      } else if (cf.type === 'outflow') {
        entry.outflows += Math.abs(cf.amountPLN);
      } else {
        entry.dividends += Math.abs(cf.amountPLN);
      }
    }

    return Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({
        month,
        'Wpłaty': Math.round(data.inflows),
        'Wypłaty': Math.round(data.outflows),
        'Dywidendy': Math.round(data.dividends),
      }));
  }, [cashFlows]);

  if (chartData.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Wpłaty i wypłaty</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
          <Tooltip formatter={(value) => [`${Number(value).toLocaleString('pl-PL')} PLN`]} />
          <Legend />
          <Bar dataKey="Wpłaty" fill="#3b82f6" />
          <Bar dataKey="Wypłaty" fill="#ef4444" />
          <Bar dataKey="Dywidendy" fill="#8b5cf6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
