import { useState } from 'react';

export function ImportInstructions() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
      >
        <h3 className="text-lg font-semibold text-gray-900">
          Jak pobrać dane z Revolut?
        </h3>
        <span className="text-gray-400 text-xl">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="px-6 pb-6 space-y-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">1</span>
              Eksport CSV z aplikacji Revolut
            </h4>
            <div className="ml-8 space-y-2 text-sm text-gray-600">
              <p className="font-medium text-gray-700">Na telefonie (aplikacja mobilna):</p>
              <ol className="list-decimal ml-4 space-y-1">
                <li>Otwórz aplikację Revolut</li>
                <li>Przejdź do sekcji <span className="font-medium text-gray-900">Inwestycje</span> (ikona wykresu na dole)</li>
                <li>Kliknij ikonę <span className="font-medium text-gray-900">zegara (historia)</span> w prawym górnym rogu</li>
                <li>Kliknij <span className="font-medium text-gray-900">ikonę eksportu</span> (strzałka w górę / share)</li>
                <li>Wybierz zakres dat (najlepiej "Od początku")</li>
                <li>Wybierz format <span className="font-medium text-gray-900">CSV</span></li>
                <li>Plik zostanie wysłany na Twój email lub możesz go zapisać</li>
              </ol>
              <p className="font-medium text-gray-700 mt-3">Na komputerze (app.revolut.com):</p>
              <ol className="list-decimal ml-4 space-y-1">
                <li>Zaloguj się na <a href="https://app.revolut.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">app.revolut.com</a></li>
                <li>Przejdź do <span className="font-medium text-gray-900">Wealth → Stocks</span></li>
                <li>Kliknij <span className="font-medium text-gray-900">Statement</span> lub <span className="font-medium text-gray-900">Export</span></li>
                <li>Wybierz zakres dat i format CSV</li>
              </ol>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">2</span>
              Obsługiwane formaty CSV
            </h4>
            <div className="ml-8 space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Format 1: Revolut P&L Statement (zalecany)</p>
                <div className="bg-gray-50 rounded-lg p-3 font-mono text-xs text-gray-700 overflow-x-auto space-y-1">
                  <p className="text-gray-500">Sekcja &quot;Income from Sells&quot;:</p>
                  <p>Date acquired, Date sold, Symbol, Security name, ISIN, Country, Quantity, Cost basis, Gross proceeds, Gross PnL, Currency</p>
                  <p className="text-gray-500 mt-2">Sekcja &quot;Other income &amp; fees&quot;:</p>
                  <p>Date, Symbol, Security name, ISIN, Country, Gross amount, Withholding tax, Net Amount, Currency</p>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Zawiera zrealizowane transakcje sprzedaży z automatycznie obliczonym P&L oraz dywidendy z podatkiem u źródła.
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Format 2: Historia transakcji</p>
                <div className="bg-gray-50 rounded-lg p-3 font-mono text-xs text-gray-700 overflow-x-auto">
                  Date, Ticker, Type, Quantity, Price per share, Total Amount, Currency, FX Rate
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  <p>Obsługiwane typy transakcji:</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-medium">BUY</span>
                    <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded-full text-xs font-medium">SELL</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">DIVIDEND</span>
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">STOCK SPLIT</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <span className="bg-gray-100 text-gray-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">?</span>
              A co z API Revolut?
            </h4>
            <div className="ml-8 text-sm text-gray-600 space-y-2">
              <p>
                Revolut <span className="font-medium text-gray-900">nie udostępnia publicznego API</span> do
                pobierania historii transakcji inwestycyjnych dla kont osobistych.
              </p>
              <p>
                Dostępne opcje automatyzacji:
              </p>
              <ul className="list-disc ml-4 space-y-1">
                <li>
                  <span className="font-medium text-gray-700">Revolut Business API</span> — dostępne
                  tylko dla kont firmowych, nie obejmuje inwestycji
                </li>
                <li>
                  <span className="font-medium text-gray-700">Open Banking (PSD2)</span> — pozwala
                  na odczyt salda i transakcji bankowych, ale <span className="text-red-600">nie obejmuje
                  portfela inwestycyjnego</span>
                </li>
                <li>
                  <span className="font-medium text-gray-700">Revolut Connect (Zapier/IFTTT)</span> —
                  ograniczone integracje, brak dostępu do szczegółów inwestycji
                </li>
              </ul>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3">
                <p className="text-amber-800">
                  <span className="font-medium">Dlatego eksport CSV jest jedyną oficjalną metodą</span> pobrania
                  pełnej historii transakcji inwestycyjnych z Revolut. Ta aplikacja celowo działa
                  w 100% lokalnie — Twoje dane nie opuszczają przeglądarki.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <span className="bg-green-100 text-green-700 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">✓</span>
              Prywatność i bezpieczeństwo
            </h4>
            <div className="ml-8 text-sm text-gray-600 space-y-1">
              <ul className="list-disc ml-4 space-y-1">
                <li>Dane są przetwarzane <span className="font-medium text-gray-900">wyłącznie w Twojej przeglądarce</span></li>
                <li>Żadne dane nie są wysyłane na zewnętrzne serwery</li>
                <li>Stan portfela zapisywany jest w <span className="font-medium text-gray-900">localStorage</span> przeglądarki</li>
                <li>Możesz wyczyścić dane w dowolnym momencie przyciskiem "Wyczyść dane"</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
