import { describe, it, expect } from 'vitest';
import { parseCSV, validateColumns } from '../utils/csvParser';

const VALID_CSV = `Date,Ticker,Type,Quantity,Price per share,Total Amount,Currency,FX Rate
2023-01-15,AAPL,BUY,10,150.00,1500.00,USD,4.35
2023-02-20,AAPL,BUY,5,145.00,725.00,USD,4.40
2023-03-10,MSFT,BUY,8,280.00,2240.00,USD,4.38
2023-06-15,AAPL,DIVIDEND,0,0,12.50,USD,4.20
2023-07-01,AAPL,SELL,3,160.00,480.00,USD,4.25
2023-09-01,AAPL,STOCK SPLIT,24,0,0,USD,4.30
2024-01-10,MSFT,SELL,8,350.00,2800.00,USD,4.00`;

const CSV_WITH_MISSING_COLUMNS = `Date,Ticker,Type,Quantity
2023-01-15,AAPL,BUY,10`;

const CSV_WITH_INVALID_TYPES = `Date,Ticker,Type,Quantity,Price per share,Total Amount,Currency,FX Rate
2023-01-15,AAPL,UNKNOWN,10,150.00,1500.00,USD,4.35`;

const CSV_WITH_INVALID_DATE = `Date,Ticker,Type,Quantity,Price per share,Total Amount,Currency,FX Rate
invalid-date,AAPL,BUY,10,150.00,1500.00,USD,4.35`;

describe('validateColumns', () => {
  it('returns empty array for valid columns', () => {
    const headers = ['Date', 'Ticker', 'Type', 'Quantity', 'Price per share', 'Total Amount', 'Currency', 'FX Rate'];
    expect(validateColumns(headers)).toEqual([]);
  });

  it('returns missing columns', () => {
    const headers = ['Date', 'Ticker'];
    const missing = validateColumns(headers);
    expect(missing).toContain('Type');
    expect(missing).toContain('Quantity');
    expect(missing).toContain('Price per share');
    expect(missing).toContain('Total Amount');
    expect(missing).toContain('Currency');
    expect(missing).toContain('FX Rate');
  });
});

describe('parseCSV', () => {
  it('parses valid CSV with all transaction types', () => {
    const result = parseCSV(VALID_CSV);
    expect(result.errors).toHaveLength(0);
    expect(result.transactions).toHaveLength(7);
  });

  it('correctly parses BUY transactions', () => {
    const result = parseCSV(VALID_CSV);
    const buy = result.transactions[0];
    expect(buy.type).toBe('BUY');
    expect(buy.ticker).toBe('AAPL');
    expect(buy.quantity).toBe(10);
    expect(buy.pricePerShare).toBe(150);
    expect(buy.totalAmount).toBe(1500);
    expect(buy.currency).toBe('USD');
    expect(buy.fxRate).toBe(4.35);
  });

  it('correctly parses SELL transactions', () => {
    const result = parseCSV(VALID_CSV);
    const sell = result.transactions.find(t => t.type === 'SELL' && t.ticker === 'AAPL');
    expect(sell).toBeDefined();
    expect(sell!.quantity).toBe(3);
    expect(sell!.pricePerShare).toBe(160);
  });

  it('correctly parses DIVIDEND transactions', () => {
    const result = parseCSV(VALID_CSV);
    const div = result.transactions.find(t => t.type === 'DIVIDEND');
    expect(div).toBeDefined();
    expect(div!.ticker).toBe('AAPL');
    expect(div!.totalAmount).toBe(12.5);
  });

  it('correctly parses STOCK SPLIT transactions', () => {
    const result = parseCSV(VALID_CSV);
    const split = result.transactions.find(t => t.type === 'STOCK SPLIT');
    expect(split).toBeDefined();
    expect(split!.ticker).toBe('AAPL');
    expect(split!.quantity).toBe(24);
  });

  it('sorts transactions by date', () => {
    const result = parseCSV(VALID_CSV);
    for (let i = 1; i < result.transactions.length; i++) {
      expect(result.transactions[i].date.getTime()).toBeGreaterThanOrEqual(
        result.transactions[i - 1].date.getTime()
      );
    }
  });

  it('returns errors for missing columns', () => {
    const result = parseCSV(CSV_WITH_MISSING_COLUMNS);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].field).toBe('headers');
    expect(result.transactions).toHaveLength(0);
  });

  it('returns errors for invalid types', () => {
    const result = parseCSV(CSV_WITH_INVALID_TYPES);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].field).toBe('Type');
  });

  it('returns errors for invalid dates', () => {
    const result = parseCSV(CSV_WITH_INVALID_DATE);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].field).toBe('Date');
  });

  it('handles empty CSV', () => {
    const result = parseCSV('');
    expect(result.transactions).toHaveLength(0);
  });

  it('handles CSV with only headers', () => {
    const result = parseCSV('Date,Ticker,Type,Quantity,Price per share,Total Amount,Currency,FX Rate\n');
    expect(result.transactions).toHaveLength(0);
    expect(result.errors).toHaveLength(0);
  });

  it('sets default FX Rate to 1 when empty', () => {
    const csv = `Date,Ticker,Type,Quantity,Price per share,Total Amount,Currency,FX Rate
2023-01-15,PKO,BUY,100,40.00,4000.00,PLN,`;
    const result = parseCSV(csv);
    expect(result.transactions[0].fxRate).toBe(1);
  });
});
