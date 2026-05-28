import { useState } from 'react';
import { Navigation } from './components/Layout/Navigation';
import { ImportView } from './components/Import/ImportView';
import { PortfolioView } from './components/Portfolio/PortfolioView';
import { HistoryView } from './components/History/HistoryView';
import { AllocationView } from './components/Allocation/AllocationView';
import { MetricsPanel } from './components/Metrics/MetricsPanel';
import { usePortfolio } from './hooks/usePortfolio';

function App() {
  const [activeTab, setActiveTab] = useState('import');
  const {
    transactions,
    setTransactions,
    portfolioState,
    taxSummary,
    currencyBreakdown,
    allocation,
    metrics,
    manualPrices,
    updatePrice,
    clearData,
  } = usePortfolio();

  const hasData = transactions.length > 0;

  const handleTabChange = (tab: string) => {
    if (tab !== 'import' && !hasData) return;
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={handleTabChange} hasData={hasData} />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'import' && (
          <ImportView
            transactions={transactions}
            onImport={(txs) => {
              setTransactions(txs);
              setActiveTab('portfolio');
            }}
            onClear={clearData}
          />
        )}

        {activeTab === 'portfolio' && portfolioState && (
          <PortfolioView
            state={portfolioState}
            currencyBreakdown={currencyBreakdown}
            manualPrices={manualPrices}
            onUpdatePrice={updatePrice}
          />
        )}

        {activeTab === 'history' && portfolioState && (
          <HistoryView
            transactions={transactions}
            state={portfolioState}
            taxSummary={taxSummary}
          />
        )}

        {activeTab === 'allocation' && (
          <AllocationView allocation={allocation} />
        )}

        {activeTab === 'metrics' && metrics && (
          <MetricsPanel metrics={metrics} />
        )}
      </main>
    </div>
  );
}

export default App;
