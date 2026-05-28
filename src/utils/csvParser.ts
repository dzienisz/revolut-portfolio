import Papa from 'papaparse';
import type {
  RawTransaction,
  RawRevolutSell,
  RawRevolutDividend,
  Transaction,
  TransactionType,
  ParseResult,
  ValidationError,
} from '../types/transaction';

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
  const cleaned = val.replace(/[^\d.\x2D]/g, '');
  const n = Number(cleaned);
  return isNaN(n) ? 0 : n;
}

function isRevolutPnLFormat(content: string): boolean {
  return content.trimStart().startsWith('Income from Sells');
}

function parseRevolutPnLFormat(content: string): ParseResult {
  const lines = content.split('\n');
  const transactions: Transaction[] = [];
  const errors: ValidationError[] = [];

  let sellsSectionStart = -1;
  let otherSectionStart = -1;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed === 'Income from Sells') sellsSectionStart = i;
    if (trimmed === 'Other income & fees') otherSectionStart = i;
  }

  if (sellsSectionStart >= 0) {
    const sellsEnd = otherSectionStart >= 0 ? otherSectionStart : lines.length;
    const sellsCSV = lines.slice(sellsSectionStart + 1, sellsEnd).join('\n');

    const parsed = Papa.parse<RawRevolutSell>(sellsCSV, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h: string) => h.trim(),
    });

    for (let i = 0; i < parsed.data.length; i++) {
      const row = parsed.data[i];
      const rowNum = sellsSectionStart + 2 + i + 1;

      const dateAcquired = parseDate(row['Date acquired']);
      const dateSold = parseDate(row['Date sold']);
      const symbol = row.Symbol?.trim();
      const securityName = row['Security name']?.trim();
      const isin = row.ISIN?.trim();
      const quantity = parseNumber(row.Quantity);
      const costBasis = parseNumber(row['Cost basis']);
      const grossProceeds = parseNumber(row['Gross proceeds']);
      const grossPnL = parseNumber(row['Gross PnL']);
      const currency = row.Currency?.trim().toUpperCase() || 'USD';

      if (!dateAcquired) {
        errors.push({ row: rowNum, field: 'Date acquired', message: `Invalid date: "${row['Date acquired']}"` });
        continue;
      }
      if (!dateSold) {
        errors.push({ row: rowNum, field: 'Date sold', message: `Invalid date: "${row['Date sold']}"` });
        continue;
      }
      if (!symbol) {
        errors.push({ row: rowNum, field: 'Symbol', message: 'Symbol is empty' });
        continue;
      }

      const pricePerShareBuy = quantity > 0 ? costBasis / quantity : 0;
      const pricePerShareSell = quantity > 0 ? grossProceeds / quantity : 0;

      transactions.push({
        date: dateAcquired,
        ticker: symbol,
        type: 'BUY',
        quantity,
        pricePerShare: pricePerShareBuy,
        totalAmount: costBasis,
        currency,
        fxRate: 1,
        securityName,
        isin,
      });

      transactions.push({
        date: dateSold,
        ticker: symbol,
        type: 'SELL',
        quantity,
        pricePerShare: pricePerShareSell,
        totalAmount: grossProceeds,
        currency,
        fxRate: 1,
        securityName,
        isin,
        dateAcquired,
        grossAmount: grossPnL,
      });
    }
  }

  if (otherSectionStart >= 0) {
    const dividendsCSV = lines.slice(otherSectionStart + 1).join('\n');

    const parsed = Papa.parse<RawRevolutDividend>(dividendsCSV, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h: string) => h.trim(),
    });

    for (let i = 0; i < parsed.data.length; i++) {
      const row = parsed.data[i];
      const rowNum = otherSectionStart + 2 + i + 1;

      const date = parseDate(row.Date);
      const symbol = row.Symbol?.trim();
      const securityName = row['Security name']?.trim();
      const isin = row.ISIN?.trim();
      const grossAmount = parseNumber(row['Gross amount']);
      const withholdingTax = parseNumber(row['Withholding tax']);
      const netAmount = parseNumber(row['Net Amount']);
      const currency = row.Currency?.trim().toUpperCase() || 'PLN';

      if (!date) {
        errors.push({ row: rowNum, field: 'Date', message: `Invalid date: "${row.Date}"` });
        continue;
      }
      if (!symbol) {
        errors.push({ row: rowNum, field: 'Symbol', message: 'Symbol is empty' });
        continue;
      }

      transactions.push({
        date,
        ticker: symbol,
        type: 'DIVIDEND',
        quantity: 0,
        pricePerShare: 0,
        totalAmount: netAmount,
        currency,
        fxRate: 1,
        securityName,
        isin,
        withholdingTax,
        grossAmount,
      });
    }
  }

  transactions.sort((a, b) => a.date.getTime() - b.date.getTime());
  return { transactions, errors };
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

function parseLegacyFormat(csvContent: string): ParseResult {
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

export function parseCSV(csvContent: string): ParseResult {
  if (!csvContent || !csvContent.trim()) {
    return { transactions: [], errors: [] };
  }

  if (isRevolutPnLFormat(csvContent)) {
    return parseRevolutPnLFormat(csvContent);
  }

  return parseLegacyFormat(csvContent);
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
