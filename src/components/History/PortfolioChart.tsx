import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Transaction } from '../../types/transaction';
import { buildPortfolio } from '../../utils/portfolioEngine';

interface PortfolioChartProps {
  transactions: Transaction[];
}

interface ChartDataPoint {
  date: string;
  invested: number;
  costBasis: number;
}

export function PortfolioChart({ transactions }: PortfolioChartProps) {
  const chartData = useMemo(() => {
    if (transactions.length === 0) return [];

    const sorted = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());
    const dataPoints: ChartDataPoint[] = [];
    const dateGroups = new Map<string, Transaction[]>();

    for (const tx of sorted) {
      const key = tx.date.toISOString().split('T')[0];
      if (!dateGroups.has(key)) dateGroups.set(key, []);
      dateGroups.get(key)!.push(tx);
    }

    let cumulativeTxs: Transaction[] = [];
    let totalInvested = 0;

    for (const [dateStr, txs] of dateGroups) {
      cumulativeTxs = [...cumulativeTxs, ...txs];

      for (const tx of txs) {
        if (tx.type === 'BUY') {
          totalInvested += Math.abs(tx.totalAmount) * tx.fxRate;
        } else if (tx.type === 'SELL') {
          totalInvested -= Math.abs(tx.totalAmount) * tx.fxRate;
        }
      }

      const state = buildPortfolio(cumulativeTxs);
      let portfolioCostBasis = 0;
      for (const pos of state.positions.values()) {
        portfolioCostBasis += pos.totalCostBasis * (pos.lots[0]?.fxRate ?? 1);
      }

      dataPoints.push({
        date: dateStr,
        invested: Math.round(totalInvested * 100) / 100,
        costBasis: Math.round(portfolioCostBasis * 100) / 100,
      });
    }

    return dataPoints;
  }, [transactions]);

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Brak danych do wykresu
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Wartość portfela w czasie</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            tickFormatter={(v: string) => {
              const d = new Date(v);
              return `${d.getMonth() + 1}/${d.getFullYear().toString().slice(2)}`;
            }}
          />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            formatter={(value, name) => [
              `${Number(value).toLocaleString('pl-PL')} PLN`,
              name === 'invested' ? 'Wpłacone netto' : 'Koszt pozycji',
            ]}
            labelFormatter={(label) => new Date(String(label)).toLocaleDateString('pl-PL')}
          />
          <Line type="monotone" dataKey="invested" stroke="#3b82f6" strokeWidth={2} dot={false} name="invested" />
          <Line type="monotone" dataKey="costBasis" stroke="#10b981" strokeWidth={2} dot={false} name="costBasis" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
