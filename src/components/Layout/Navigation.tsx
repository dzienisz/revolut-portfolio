interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  hasData: boolean;
}

const tabs = [
  { id: 'import', label: 'Import', icon: '📥' },
  { id: 'portfolio', label: 'Portfel', icon: '💼' },
  { id: 'history', label: 'Historia', icon: '📈' },
  { id: 'allocation', label: 'Alokacja', icon: '🥧' },
  { id: 'metrics', label: 'Metryki', icon: '📊' },
];

export function Navigation({ activeTab, onTabChange, hasData }: NavigationProps) {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <h1 className="text-xl font-bold text-gray-900">Revolut Portfolio Analyzer</h1>
          </div>
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                disabled={tab.id !== 'import' && !hasData}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : hasData || tab.id === 'import'
                    ? 'text-gray-600 hover:bg-gray-100'
                    : 'text-gray-300 cursor-not-allowed'
                }`}
              >
                <span className="mr-1">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
