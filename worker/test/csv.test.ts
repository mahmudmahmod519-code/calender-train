import { describe, expect, it } from 'vitest';
import { buildCsv } from '../src/csv';

describe('buildCsv', () => {
  it('joins headers and rows with commas', () => {
    const csv = buildCsv(['a', 'b'], [
      [1, 2],
      [3, 4],
    ]);
    expect(csv).toBe('a,b\n1,2\n3,4');
  });

  it('quotes values containing commas, quotes or newlines', () => {
    const csv = buildCsv(['h'], [['x,y', 'he"llo', 'line\nbreak']]);
    expect(csv).toBe('h\n"x,y","he""llo","line\nbreak"');
  });

  it('treats null/undefined as empty string', () => {
    const csv = buildCsv(['h'], [[null, undefined]]);
    expect(csv).toBe('h\n,');
  });
});