import { describe, expect, it } from 'vitest';
import { parseCsvMatrix, rowsFromMatrix } from './company-import';

describe('rowsFromMatrix', () => {
  it('maps the three columns regardless of header case/spacing and order', () => {
    const result = rowsFromMatrix([
      ['company category', 'BANK NAME', ' Company  Name '],
      ['Cat A', 'HDFC', 'Acme'],
    ]);
    expect(result.missingColumns).toEqual([]);
    expect(result.rows).toEqual([
      { row: 2, bankName: 'HDFC', companyName: 'Acme', companyCategory: 'Cat A' },
    ]);
  });

  it('accepts the short header names Bank / Company / Category', () => {
    const result = rowsFromMatrix([
      ['Bank', 'Company', 'Category'],
      ['ICICI', 'Beta', 'B'],
    ]);
    expect(result.rows).toHaveLength(1);
  });

  it('reports which required columns are missing', () => {
    const result = rowsFromMatrix([['Bank Name', 'Company Name'], ['HDFC', 'Acme']]);
    expect(result.rows).toEqual([]);
    expect(result.missingColumns).toEqual(['Company Category']);
  });

  it('skips blank rows but keeps original row numbers', () => {
    const result = rowsFromMatrix([
      ['Bank Name', 'Company Name', 'Company Category'],
      ['HDFC', 'Acme', 'A'],
      ['', '', ''],
      [null, null, null],
      ['ICICI', 'Beta', 'B'],
    ]);
    expect(result.rows.map((row) => row.row)).toEqual([2, 5]);
  });

  it('converts numeric Excel cells to text', () => {
    const result = rowsFromMatrix([
      ['Bank Name', 'Company Name', 'Company Category'],
      ['HDFC', 12345, 1],
    ]);
    expect(result.rows[0].companyName).toBe('12345');
    expect(result.rows[0].companyCategory).toBe('1');
  });

  it('flags every column missing for an empty sheet', () => {
    expect(rowsFromMatrix([]).missingColumns).toHaveLength(3);
  });
});

describe('parseCsvMatrix', () => {
  it('handles quoted commas, escaped quotes, CRLF and BOM', () => {
    const csv = '\uFEFFBank Name,Company Name,Company Category\r\n"HDFC, Mumbai","Acme ""Pvt"" Ltd",A\r\n';
    expect(parseCsvMatrix(csv)).toEqual([
      ['Bank Name', 'Company Name', 'Company Category'],
      ['HDFC, Mumbai', 'Acme "Pvt" Ltd', 'A'],
    ]);
  });

  it('handles a final row without a trailing newline', () => {
    expect(parseCsvMatrix('a,b\n1,2')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });
});
