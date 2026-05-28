import { useState, useCallback, useRef } from 'react';

interface FileDropZoneProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

export function FileDropZone({ onFileSelected, isLoading }: FileDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith('.csv')) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer ${
        isDragOver
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-gray-400 bg-gray-50'
      }`}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        onChange={handleFileInput}
        className="hidden"
      />
      {isLoading ? (
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
          <p className="text-gray-600">Przetwarzanie pliku...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <span className="text-5xl">📄</span>
          <p className="text-lg font-medium text-gray-700">
            Przeciągnij plik CSV z Revolut tutaj
          </p>
          <p className="text-sm text-gray-500">
            lub kliknij, aby wybrać plik
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Revolut → Konto → Historia → Eksportuj CSV
          </p>
        </div>
      )}
    </div>
  );
}
