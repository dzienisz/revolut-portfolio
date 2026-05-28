import Papa from 'papaparse';
import type { RawTransaction, Transaction, TransactionType, ParseResult, ValidationError } from '../types/transaction';

const REQUIRED_COLUMNS = ['Date', 'Ticker', 'Type', 'Quantity', 'Price per share', 'Total Amount', 'Currency', 'FX Rate'];
const VALID_TYPES: TransactionType[] = ['BUY', 'SELL', 'DIVIDEND', 'STOCK SPLIT'];

function normalizeType(raw: string): TransactionType | null {
  const upper = raw.trim().toUpperCase();
  if (upper === 'STOCK SPLIT') return 'STOCK SPLIT';
  const found = VALID_TYPES.find(t => t === upper);
  return found ?? null;
}

function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split(/[/\-T ]/);
  if (parts.length >= 3) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

function parseNumber(val: string): number {
  if (!val || val.trim() === '') return 0;
  const cleaned = val.replace(/[, ]/g, '');
  const n = Number(cleaned);
  return isNaN(n) ? 0 : n;
}

function validateRow(raw: RawTransaction, rowIndex: number): { transaction: Transaction | null; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  const date = parseDate(raw.Date);
  if (!date) {
    errors.push({ row: rowIndex, field: 'Date', message: `Invalid date: "${raw.Date}"` });
  }

  const ticker = raw.Ticker?.trim();
  if (!ticker) {
    errors.push({ row: rowIndex, field: 'Ticker', message: 'Ticker is empty' });
  }

  const type = normalizeType(raw.Type || '');
  if (!type) {
    errors.push({ row: rowIndex, field: 'Type', message: `Invalid type: "${raw.Type}". Expected: ${VALID_TYPES.join(', ')}` });
  }

  const quantity = parseNumber(raw.Quantity);
  const pricePerShare = parseNumber(raw['Price per share']);
  const totalAmount = parseNumber(raw['Total Amount']);
  const fxRate = parseNumber(raw['FX Rate']);
  const currency = raw.Currency?.trim().toUpperCase() || 'USD';

  if (errors.length > 0) {
    return { transaction: null, errors };
  }

  return {
    transaction: {
      date: date!,
      ticker,
      type: type!,
      quantity,
      pricePerShare,
      totalAmount,
      currency,
      fxRate: fxRate || 1,
    },
    errors: [],
  };
}

export function validateColumns(headers: string[]): string[] {
  const normalized = headers.map(h => h.trim());
  return REQUIRED_COLUMNS.filter(col => !normalized.includes(col));
}

export function parseCSV(csvContent: string): ParseResult {
  const parsed = Papa.parse<RawTransaction>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h: string) => h.trim(),
  });

  if (parsed.meta.fields) {
    const missing = validateColumns(parsed.meta.fields);
    if (missing.length > 0) {
      return {
        transactions: [],
        errors: [{ row: 0, field: 'headers', message: `Missing columns: ${missing.join(', ')}` }],
      };
    }
  }

  const transactions: Transaction[] = [];
  const errors: ValidationError[] = [];

  for (let i = 0; i < parsed.data.length; i++) {
    const result = validateRow(parsed.data[i], i + 2);
    if (result.transaction) {
      transactions.push(result.transaction);
    }
    errors.push(...result.errors);
  }

  transactions.sort((a, b) => a.date.getTime() - b.date.getTime());

  return { transactions, errors };
}

export function parseCSVFile(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      resolve(parseCSV(content));
    };
    reader.onerror = () => {
      resolve({
        transactions: [],
        errors: [{ row: 0, field: 'file', message: 'Failed to read file' }],
      });
    };
    reader.readAsText(file);
  });
}
