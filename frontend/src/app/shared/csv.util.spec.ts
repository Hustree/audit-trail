import { describe, expect, it } from 'vitest';
import { csvCell } from './csv.util';

describe('csvCell', () => {
  it('quotes a value and doubles inner quotes', () => {
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  });

  it('defuses values a spreadsheet would run as a formula', () => {
    for (const value of ['=1+1', '+1', '-1', '@SUM(A1)', '\t=1', '\r=1']) {
      expect(csvCell(value)).toBe(`"'${value}"`);
    }
  });

  it('writes an empty cell for null', () => {
    expect(csvCell(null)).toBe('""');
  });
});
