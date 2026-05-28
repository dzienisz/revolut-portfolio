import { useMemo } from 'react';
import type { DividendRecord } from '../../types/portfolio';
import { formatCurrency } from '../../utils/formatters';

interface DividendTableProps {
  dividends: DividendRecord[];
}

interface DividendSummary {
  ticker: string;
  byYear: Record<number, { gross: number; tax: number; net: number }>;
  totalGross: number;
  totalTax: number;
  totalNet: number;
}

export function DividendTable({ dividends }: DividendTableProps) {
  const { summaries, years, grandTotalGross, grandTotalTax, grandTotalNet, hasWithholdingTax } = useMemo(() => {
    const tickerMap = new Map<string, DividendSummary>();
    const yearSet = new Set<number>();
    let hasWht = false;

    for (const div of dividends) {
      const year = div.date.getFullYear();
      yearSet.add(year);

      if (div.withholdingTax && div.withholdingTax > 0) hasWht = true;

      if (!tickerMap.has(div.ticker)) {
        tickerMap.set(div.ticker, { ticker: div.ticker, byYear: {}, totalGross: 0, totalTax: 0, totalNet: 0 });
      }
      const summary = tickerMap.get(div.ticker)!;
      if (!summary.byYear[year]) {
        summary.byYear[year] = { gross: 0, tax: 0, net: 0 };
      }
      const gross = div.grossAmount ?? div.amountPLN;
      const tax = div.withholdingTax ?? 0;
      const net = div.amountPLN;

      summary.byYear[year].gross += gross;
      summary.byYear[year].tax += tax;
      summary.byYear[year].net += net;
      summary.totalGross += gross;
      summary.totalTax += tax;
      summary.totalNet += net;
    }

    const years = Array.from(yearSet).sort();
    const summaries = Array.from(tickerMap.values()).sort((a, b) => b.totalNet - a.totalNet);
    const grandTotalGross = summaries.reduce((sum, s) => sum + s.totalGross, 0);
    const grandTotalTax = summaries.reduce((sum, s) => sum + s.totalTax, 0);
    const grandTotalNet = summaries.reduce((sum, s) => sum + s.totalNet, 0);

    return { summaries, years, grandTotalGross, grandTotalTax, grandTotalNet, hasWithholdingTax: hasWht };
  }, [dividends]);

  if (summaries.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Brak dywidend
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Dywidendy (PLN) — netto: {formatCurrency(grandTotalNet)}
          {hasWithholdingTax && (
            <span className="text-sm font-normal text-gray-500 ml-2">
              (brutto: {formatCurrency(grandTotalGross)}, podatek: {formatCurrency(grandTotalTax)})
            </span>
          )}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Ticker</th>
              {years.map(y => (
                <th key={y} className="text-right px-4 py-3 font-medium text-gray-600">{y}</th>
              ))}
              <th className="text-right px-4 py-3 font-medium text-gray-600">Razem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {summaries.map(s => (
              <tr key={s.ticker} className="hover:bg-gray-50">
                <td className="px-4 py-2 font-medium text-gray-900">{s.ticker}</td>
                {years.map(y => (
                  <td key={y} className="px-4 py-2 text-right text-blue-600">
                    {s.byYear[y] ? formatCurrency(s.byYear[y].net) : '—'}
                  </td>
                ))}
                <td className="px-4 py-2 text-right font-medium text-blue-700">
                  {formatCurrency(s.totalNet)}
                </td>
              </tr>
            ))}
            <tr className="bg-gray-50 font-bold">
              <td className="px-4 py-2 text-gray-900">Razem</td>
              {years.map(y => {
                const yearTotal = summaries.reduce((sum, s) => sum + (s.byYear[y]?.net ?? 0), 0);
                return (
                  <td key={y} className="px-4 py-2 text-right text-blue-700">
                    {formatCurrency(yearTotal)}
                  </td>
                );
              })}
              <td className="px-4 py-2 text-right text-blue-800">{formatCurrency(grandTotalNet)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
