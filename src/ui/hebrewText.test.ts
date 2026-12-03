import { describe, expect, it } from 'vitest';
import {
  code,
  hebrewAttrs,
  isolate,
  isolated,
  spoken,
  textDirection,
  textLanguage
} from './hebrewText';

const A = '\u2066';
const B = '\u2069';

describe('isolate', () => {
  it('sets each Latin run of a Hebrew text in an isolate', () => {
    expect(isolate('חישוב ב-ALU ו-t0')).toBe(`חישוב ב-${A}ALU${B} ו-${A}t0${B}`);
    expect(isolate('13 מחזורים')).toBe(`${A}13${B} מחזורים`);
  });

  it('sets a phrase joined by a space, hyphen or slash in one isolate', () => {
    expect(isolate('branch predictor: החלק')).toBe(`${A}branch predictor${B}: החלק`);
    expect(isolate('ב-RISC-V וב-6502 הוא PC')).toBe(
      `ב-${A}RISC-V${B} וב-${A}6502${B} הוא ${A}PC${B}`
    );
    expect(isolate('Instruction Fetch, השלב הראשון')).toBe(
      `${A}Instruction Fetch${B}, השלב הראשון`
    );
    expect(isolate('little-endian ו-I/O')).toBe(`${A}little-endian${B} ו-${A}I/O${B}`);
  });

  it('ends a run at a plus, a comma or a Hebrew letter, and never on a joiner', () => {
    expect(isolate('4 למילוי ה-pipeline + 2 שאבדו')).toBe(
      `${A}4${B} למילוי ה-${A}pipeline${B} + ${A}2${B} שאבדו`
    );
    expect(isolate('L0, L1 וכן הלאה')).toBe(`${A}L0${B}, ${A}L1${B} וכן הלאה`);
    expect(isolate('MOV, addi או LDA')).toBe(`${A}MOV${B}, ${A}addi${B} או ${A}LDA${B}`);
    expect(isolate('pipeline של')).toBe(`${A}pipeline${B} של`);
    expect(isolate('1.86 מחזורים')).toBe(`${A}1.86${B} מחזורים`);
  });

  it('leaves a text with no Hebrew letter as it is', () => {
    expect(isolate('Pipeline')).toBe('Pipeline');
    expect(isolate('t0 + 1')).toBe('t0 + 1');
  });

  it('does not isolate a piece twice', () => {
    const once = isolate('ה-ALU');
    expect(isolate(once)).toBe(once);
    expect(isolate(`כתובת ${code('L4 (bne t0, zero, L2)')}`)).toBe(
      `כתובת ${A}L4 (bne t0, zero, L2)${B}`
    );
  });

  it('keeps the id of a mark as it stands and isolates its words', () => {
    expect(isolate('ה-[[flush|flush]] כאן')).toBe(`ה-[[flush|${A}flush${B}]] כאן`);
  });
});

describe('code', () => {
  it('wraps the whole piece', () => {
    expect(code('t0')).toBe(`${A}t0${B}`);
  });
});

describe('hebrewAttrs', () => {
  it('is right to left in Hebrew and nothing in English', () => {
    expect(hebrewAttrs(true)).toEqual({ dir: 'rtl', lang: 'he' });
    expect(hebrewAttrs(false)).toEqual({});
  });
});

describe('isolated', () => {
  it('isolates every text of a tree and what its functions return', () => {
    const tree = isolated({ a: 'ה-ALU', nested: { f: (n: number) => `${n} ב-PC` } });
    expect(tree.a).toBe(`ה-${A}ALU${B}`);
    expect(tree.nested.f(2)).toBe(`${A}2${B} ב-${A}PC${B}`);
  });
});

describe('textDirection', () => {
  it('follows the first letter outside an isolate', () => {
    expect(textDirection('the branch was guessed right')).toBe('ltr');
    expect(textDirection(`${A}cycle${B}: פעימה אחת`)).toBe('rtl');
    expect(textDirection(`${A}t0${B} הועבר מ-${A}L0${B}`)).toBe('rtl');
    expect(textDirection('cycle: פעימה')).toBe('ltr');
    expect(textDirection('12 · 3')).toBe('ltr');
  });
});

describe('spoken', () => {
  it('takes the isolates out and leaves the words', () => {
    expect(spoken(`הועבר מ-${A}L0${B} אל ${A}t0${B}`)).toBe('הועבר מ-L0 אל t0');
    expect(spoken('plain')).toBe('plain');
  });
});

describe('textLanguage', () => {
  it('is Hebrew for a text that reads right to left', () => {
    expect(textLanguage(`${A}t0${B} הועבר`)).toBe('he');
    expect(textLanguage('the branch was guessed wrong')).toBe('en');
  });
});
