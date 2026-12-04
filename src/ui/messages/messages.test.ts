import { describe, expect, it } from 'vitest';
import { ENGLISH } from '.';
import { he } from './he';

const MESSAGES = { en: ENGLISH, he };

type Made = string | Record<string, string>;
type Tree = { [key: string]: Tree | string | ((...args: string[]) => Made) };

function shape(tree: Tree, path = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'object' ? shape(value, `${path}${key}.`) : [`${path}${key}`]
  );
}

function leaves(tree: Tree): (string | ((...args: string[]) => Made))[] {
  return Object.values(tree).flatMap((value) =>
    typeof value === 'object' ? leaves(value) : [value]
  );
}

describe('messages', () => {
  it('has the same keys in Hebrew as in English, deep', () => {
    expect(shape(MESSAGES.he as unknown as Tree).sort()).toEqual(
      shape(MESSAGES.en as unknown as Tree).sort()
    );
  });

  it('is made of non-empty texts and functions that return one', () => {
    for (const language of ['en', 'he'] as const) {
      for (const leaf of leaves(MESSAGES[language] as unknown as Tree)) {
        const made = typeof leaf === 'function' ? leaf('x') : leaf;
        // A note with a tail is the one result that is not a text: each of its parts is one.
        const texts = typeof made === 'string' ? [made] : Object.values(made);
        for (const text of texts) {
          expect(typeof text).toBe('string');
          expect(text.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('puts the query into a text that takes one', () => {
    expect(MESSAGES.en.glossary.noMatch('zz')).toContain('zz');
    expect(MESSAGES.he.glossary.noMatch('zz')).toContain('zz');
  });
});

describe('the shell messages', () => {
  it('count lines and open tabs, one being a word of its own in Hebrew', () => {
    expect(MESSAGES.en.startPage.lines(1)).toBe('1 line');
    expect(MESSAGES.en.startPage.lines(3)).toBe('3 lines');
    expect(MESSAGES.he.startPage.lines(1)).toBe('שורה אחת');
    expect(MESSAGES.he.startPage.lines(3)).toContain('שורות');
    expect(MESSAGES.en.header.tabsOpen(2)).toBe('· 2 open');
    expect(MESSAGES.he.header.tabsOpen(1)).toBe('· אחת פתוחה');
    expect(MESSAGES.he.header.tabsOpen(4)).toContain('פתוחות');
  });

  it('keeps the topics and the phone views in English as the constants have them', () => {
    expect(MESSAGES.en.topics.of.logic.label).toBe('Logic');
    expect(MESSAGES.en.topics.stages.storage).toBe('Flip-flops');
    expect(MESSAGES.en.tabs.views.memory).toBe('Memory & I/O');
  });
});

describe('the history and program messages', () => {
  it('count what ran, with one a sentence of its own in Hebrew', () => {
    expect(MESSAGES.en.history.executed(3)).toBe('3 executed');
    expect(MESSAGES.en.history.position(2, 5)).toBe('At 2 of 5');
    expect(MESSAGES.en.history.hidden(7)).toBe('7 earlier instructions are not shown.');
    expect(MESSAGES.he.history.executed(1)).toBe('הוראה אחת רצה');
    expect(MESSAGES.he.history.executed(3)).toContain('הוראות רצו');
    expect(MESSAGES.he.history.hidden(1)).toBe('הוראה מוקדמת אחת לא מוצגת.');
    expect(MESSAGES.he.history.hidden(250)).toContain('250');
  });

  it('put the line, the bytes and the place into the texts that take them', () => {
    for (const m of [MESSAGES.en.program, MESSAGES.he.program]) {
      expect(m.next('L4')).toContain('L4');
      expect(m.line.more('L2')).toContain('L2');
      expect(m.line.remove('L2')).toContain('L2');
      expect(m.row.takeApartProblem('EB', 'too far')).toContain('too far');
      expect(m.row.codeTip(m.place.offset('0042h'))).toContain('0042h');
      expect(m.place.address('$0600')).toContain('$0600');
    }
    expect(MESSAGES.en.program.place.offset('0042h')).toBe('offset 0042h');
    expect(MESSAGES.en.program.row.codeTip('address 0x00000004')).toBe(
      'Machine code at address 0x00000004. Click to take it apart.'
    );
  });

  it('mark the glossary terms in Hebrew only', () => {
    expect(MESSAGES.he.history.intro).toContain('[[instruction|');
    expect(MESSAGES.he.program.stale.before).toContain('[[return-address|');
    expect(MESSAGES.en.history.intro).not.toContain('[[');
    expect(MESSAGES.en.program.stale.before).not.toContain('[[');
  });
});

describe('the panel chrome messages', () => {
  it('keep the English wording the panels have always had', () => {
    const m = MESSAGES.en.panel;
    expect(m.resize('Program')).toBe('Resize the Program panel');
    expect(m.resizeValue(40)).toBe('40% to the panel above');
    expect(m.resizeTip).toBe('Drag to resize');
    expect(m.moveTip).toBe('Alt+Up or Alt+Down moves the panel; so does dragging its header');
    expect(m.expand('History')).toBe('Expand the History panel');
    expect(m.collapse('History')).toBe('Collapse the History panel');
    expect(m.close('History')).toBe('Close the History panel');
    expect(m.closeTip('History')).toBe('Close History');
  });

  it('put the panel and the share into the Hebrew texts that take them', () => {
    const m = MESSAGES.he.panel;
    for (const text of [m.resize('תוכנית'), m.expand('תוכנית'), m.collapse('תוכנית')]) {
      expect(text).toContain('תוכנית');
    }
    expect(m.close('היסטוריה')).toContain('היסטוריה');
    expect(m.closeTip('היסטוריה')).toContain('היסטוריה');
    expect(m.resizeValue(40)).toContain('40%');
    expect(m.moveTip).toContain('Alt+Up');
  });
});

describe('the builder and grammar messages', () => {
  it('put the line, the label and the words into the texts that take them', () => {
    for (const m of [MESSAGES.en.builder, MESSAGES.he.builder]) {
      expect(m.readyReplace('L2')).toContain('L2');
      expect(m.editing('L2')).toContain('L2');
      expect(m.actions.replace('L2')).toContain('L2');
      expect(m.actions.add('L4')).toContain('L4');
      expect(m.remove('ax', false)).toContain('ax');
      expect(m.remove('ax', true).length).toBeGreaterThan(m.remove('ax', false).length);
    }
    expect(MESSAGES.en.builder.actions.add('L0')).toBe('Add at L0');
    expect(MESSAGES.en.builder.remove('mov', true)).toBe('Remove mov and the words after it');
    expect(MESSAGES.en.builder.remove('mov', false)).toBe('Remove mov');
    expect(MESSAGES.he.builder.actions.add('L0')).toContain('L0');
  });

  it('cover every group of every instruction set in both languages', () => {
    for (const m of [MESSAGES.en.grammar, MESSAGES.he.grammar]) {
      expect(Object.keys(m.x86.categories)).toHaveLength(9);
      expect(Object.keys(m.rv32.categories)).toHaveLength(10);
      expect(Object.keys(m.mos6502.categories)).toHaveLength(10);
      expect(m.rv32.becomes('lui a0, 0x12', 'addi a0, a0, 0x345')).toContain('lui a0, 0x12');
      expect(m.mos6502.cyclesShort(4, true)).toContain('4+');
      expect(m.mos6502.meaning.zp('$10')).toContain('$10');
      expect(m.x86.tooBig('300', 8)).toContain('300');
    }
    expect(MESSAGES.en.grammar.rv32.becomes('a', 'b')).toBe('becomes a, then b');
    expect(MESSAGES.en.grammar.mos6502.modes('absolute', 'zero page')).toBe(
      'Modes: absolute, zero page'
    );
    expect(MESSAGES.he.grammar.mos6502.modes('absolute', 'zero page')).toEqual({
      note: 'שיטות מיעון:',
      tail: 'absolute, zero page'
    });
    expect(MESSAGES.en.grammar.x86.categories.string).toBe('String');
    expect(MESSAGES.he.grammar.x86.categories.string).not.toBe('String');
  });
});
