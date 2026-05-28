export type TransactionType = 'BUY' | 'SELL' | 'DIVIDEND' | 'STOCK SPLIT';

export interface RawTransaction {
  Date: string;
  Ticker: string;
  Type: string;
  Quantity: string;
  'Price per share': string;
  'Total Amount': string;
  Currency: string;
  'FX Rate': string;
}

export interface RawRevolutSell {
  'Date acquired': string;
  'Date sold': string;
  Symbol: string;
  'Security name': string;
  ISIN: string;
  Country: string;
  Quantity: string;
  'Cost basis': string;
  'Gross proceeds': string;
  'Gross PnL': string;
  Currency: string;
}

export interface RawRevolutDividend {
  Date: string;
  Symbol: string;
  'Security name': string;
  ISIN: string;
  Country: string;
  'Gross amount': string;
  'Withholding tax': string;
  'Net Amount': string;
  Currency: string;
}

export interface Transaction {
  date: Date;
  ticker: string;
  type: TransactionType;
  quantity: number;
  pricePerShare: number;
  totalAmount: number;
  currency: string;
  fxRate: number;
  securityName?: string;
  isin?: string;
  dateAcquired?: Date;
  withholdingTax?: number;
  grossAmount?: number;
}

export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

export interface ParseResult {
  transactions: Transaction[];
  errors: ValidationError[];
}
