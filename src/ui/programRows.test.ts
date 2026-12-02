import { describe, expect, it } from 'vitest';
import { codeButtonLabel } from './programRows';

describe('codeButtonLabel', () => {
  const code = { address: 0, bytes: [0xb8, 0x03, 0x00], problem: null };

  it('names the line and its bytes', () => {
    expect(codeButtonLabel('L2', 'B8 03 00', code)).toBe(
      'Take apart the machine code of L2, B8 03 00'
    );
  });

  it('says why a line could not be encoded as written', () => {
    expect(codeButtonLabel('L2', 'EB', { ...code, problem: 'the jump is out of range' })).toBe(
      'Take apart EB: the jump is out of range'
    );
  });
});
