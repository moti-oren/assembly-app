import { describe, expect, it } from 'vitest';
import { ENGLISH } from './messages';
import { he } from './messages/he';
import { spoken } from './hebrewText';
import { codeButtonLabel } from './programRows';

const DIRECTION = new RegExp(
  `[${['200E', '200F', '202A', '202B', '202C', '202D', '202E', '2066', '2067', '2068', '2069']
    .map((hex) => String.fromCharCode(parseInt(hex, 16)))
    .join('')}]`
);

describe('codeButtonLabel', () => {
  const code = { address: 0, bytes: [0xb8, 0x03, 0x00], problem: null };

  it('names the line and its bytes', () => {
    expect(codeButtonLabel('L2', 'B8 03 00', code, ENGLISH.program.row)).toBe(
      'Take apart the machine code of L2, B8 03 00'
    );
  });

  it('says why a line could not be encoded as written', () => {
    expect(
      codeButtonLabel(
        'L2',
        'EB',
        { ...code, problem: 'the jump is out of range' },
        ENGLISH.program.row
      )
    ).toBe('Take apart EB: the jump is out of range');
  });

  it('says it in Hebrew with nothing but its words for a screen reader once the isolates are taken out', () => {
    const said = spoken(codeButtonLabel('L2', 'B8 03 00', code, he.program.row));
    expect(said).toBe('פירוק קוד המכונה של L2, B8 03 00');
    expect(DIRECTION.test(said)).toBe(false);
  });
});
