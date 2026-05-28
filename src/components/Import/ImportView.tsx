import { useState, useCallback } from 'react';
import type { Transaction } from '../../types/transaction';
import type { ValidationError } from '../../types/transaction';
import { parseCSVFile } from '../../utils/csvParser';
import { FileDropZone } from './FileDropZone';
import { ImportInstructions } from './ImportInstructions';
import { TransactionTable } from './TransactionTable';

interface ImportViewProps {
  transactions: Transaction[];
  onImport: (transactions: Transaction[]) => void;
  onClear: () => void;
}

export function ImportView({ transactions, onImport, onClear }: ImportViewProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setIsLoading(true);
      setErrors([]);
      setFileName(file.name);

      const result = await parseCSVFile(file);

      if (result.errors.length > 0) {
        setErrors(result.errors);
      }
      if (result.transactions.length > 0) {
        onImport(result.transactions);
      }
      setIsLoading(false);
    },
    [onImport]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Import danych</h2>
        {transactions.length > 0 && (
          <button
            onClick={onClear}
            className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
          >
            Wyczyść dane
          </button>
        )}
      </div>

      <FileDropZone onFileSelected={handleFile} isLoading={isLoading} />

      <ImportInstructions />

      {fileName && !isLoading && (
        <p className="text-sm text-gray-500">
          Wczytano: <span className="font-medium">{fileName}</span>
        </p>
      )}

      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <h4 className="font-medium text-red-800 mb-2">Błędy walidacji</h4>
          <ul className="space-y-1 text-sm text-red-700">
            {errors.map((err, i) => (
              <li key={i}>
                Wiersz {err.row}: [{err.field}] {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <TransactionTable transactions={transactions} />
    </div>
  );
}
