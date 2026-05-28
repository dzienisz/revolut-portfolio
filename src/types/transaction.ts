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

export interface Transaction {
  date: Date;
  ticker: string;
  type: TransactionType;
  quantity: number;
  pricePerShare: number;
  totalAmount: number;
  currency: string;
  fxRate: number;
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
