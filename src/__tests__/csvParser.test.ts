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

const REVOLUT_PNL_CSV = `Income from Sells
Date acquired,Date sold,Symbol,Security name,ISIN,Country,Quantity,Cost basis,Gross proceeds,Gross PnL,Currency
2019-09-30,2020-01-17,AKAM,Akamai Technologies,US00971T1016,US,0.10404814,9.51,9.86,0.35,USD
2019-10-07,2019-11-19,TSLA,Tesla,US88160R1014,US,0.09181449,21.48,32.22,10.74,USD
2020-11-05,2020-11-06,INTC,Intel,US4581401001,US,1.08295429,50.00,49.33,-0.67,USD

Other income & fees
Date,Symbol,Security name,ISIN,Country,Gross amount,Withholding tax,Net Amount,Currency
2019-12-13,MSFT,Microsoft dividend,US5949181045,US,0.42,0.07 PLN,0.35 PLN,PLN
2023-09-29,NVDA,NVIDIA dividend,US67066G1040,US,0.13,$0,0.13 PLN,PLN
2025-04-29,853292,LVMH dividend,FR0000121014,FR,46.31,11.56 PLN,34.75 PLN,PLN`;

const REVOLUT_PNL_SELLS_ONLY = `Income from Sells
Date acquired,Date sold,Symbol,Security name,ISIN,Country,Quantity,Cost basis,Gross proceeds,Gross PnL,Currency
2022-01-25,2024-09-27,RKLB,Rocket Lab,US7730511016,US,4.53744783,38.79,45.79,7.00,USD`;

const REVOLUT_PNL_EUR = `Income from Sells
Date acquired,Date sold,Symbol,Security name,ISIN,Country,Quantity,Cost basis,Gross proceeds,Gross PnL,Currency
2025-12-11,2026-05-07,NOV1,Novo-Nordisk AS,DK0062498333,EU,11.40047846,476.54,446.45,-30.09,EUR`;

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

describe('parseCSV — legacy format', () => {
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

describe('parseCSV — Revolut P&L format', () => {
  it('detects Revolut P&L format and parses both sections', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    expect(result.errors).toHaveLength(0);
    // 3 sells → 3 BUY + 3 SELL = 6, plus 3 dividends = 9
    expect(result.transactions).toHaveLength(9);
  });

  it('creates BUY and SELL pairs from sells section', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    const buys = result.transactions.filter(t => t.type === 'BUY');
    const sells = result.transactions.filter(t => t.type === 'SELL');
    expect(buys).toHaveLength(3);
    expect(sells).toHaveLength(3);
  });

  it('correctly parses sell quantities and amounts', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    const akamBuy = result.transactions.find(t => t.type === 'BUY' && t.ticker === 'AKAM');
    const akamSell = result.transactions.find(t => t.type === 'SELL' && t.ticker === 'AKAM');

    expect(akamBuy).toBeDefined();
    expect(akamBuy!.quantity).toBeCloseTo(0.10404814, 5);
    expect(akamBuy!.totalAmount).toBe(9.51);

    expect(akamSell).toBeDefined();
    expect(akamSell!.quantity).toBeCloseTo(0.10404814, 5);
    expect(akamSell!.totalAmount).toBe(9.86);
    expect(akamSell!.dateAcquired).toBeDefined();
  });

  it('calculates price per share from cost basis and quantity', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    const akamBuy = result.transactions.find(t => t.type === 'BUY' && t.ticker === 'AKAM');
    // 9.51 / 0.10404814 = ~91.40
    expect(akamBuy!.pricePerShare).toBeCloseTo(9.51 / 0.10404814, 1);
  });

  it('preserves security name and ISIN', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    const akamBuy = result.transactions.find(t => t.type === 'BUY' && t.ticker === 'AKAM');
    expect(akamBuy!.securityName).toBe('Akamai Technologies');
    expect(akamBuy!.isin).toBe('US00971T1016');
  });

  it('handles negative P&L (loss)', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    const intelSell = result.transactions.find(t => t.type === 'SELL' && t.ticker === 'INTC');
    expect(intelSell).toBeDefined();
    expect(intelSell!.grossAmount).toBe(-0.67);
  });

  it('parses dividends with withholding tax', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    const divs = result.transactions.filter(t => t.type === 'DIVIDEND');
    expect(divs).toHaveLength(3);

    const msftDiv = divs.find(d => d.ticker === 'MSFT');
    expect(msftDiv).toBeDefined();
    expect(msftDiv!.totalAmount).toBe(0.35);
    expect(msftDiv!.withholdingTax).toBe(0.07);
    expect(msftDiv!.grossAmount).toBe(0.42);
  });

  it('handles $0 withholding tax', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    const nvdaDiv = result.transactions.filter(t => t.type === 'DIVIDEND').find(d => d.ticker === 'NVDA');
    expect(nvdaDiv).toBeDefined();
    expect(nvdaDiv!.withholdingTax).toBe(0);
    expect(nvdaDiv!.totalAmount).toBe(0.13);
  });

  it('handles EUR currency in sells', () => {
    const result = parseCSV(REVOLUT_PNL_EUR);
    expect(result.errors).toHaveLength(0);
    const buy = result.transactions.find(t => t.type === 'BUY');
    expect(buy!.currency).toBe('EUR');
    expect(buy!.totalAmount).toBe(476.54);
  });

  it('handles sells-only format (no dividends section)', () => {
    const result = parseCSV(REVOLUT_PNL_SELLS_ONLY);
    expect(result.errors).toHaveLength(0);
    expect(result.transactions).toHaveLength(2); // 1 BUY + 1 SELL
  });

  it('sorts all transactions by date', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    for (let i = 1; i < result.transactions.length; i++) {
      expect(result.transactions[i].date.getTime()).toBeGreaterThanOrEqual(
        result.transactions[i - 1].date.getTime()
      );
    }
  });

  it('sets fxRate to 1 for Revolut P&L format', () => {
    const result = parseCSV(REVOLUT_PNL_CSV);
    for (const tx of result.transactions) {
      expect(tx.fxRate).toBe(1);
    }
  });
});
