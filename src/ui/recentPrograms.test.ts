import { describe, expect, it } from 'vitest';
import { MOS6502 } from '@/core/mos6502/architecture';
import { RV32 } from '@/core/rv32/architecture';
import { X86 } from '@/core/x86/architecture';
import { programKey, serializeProgram } from './programStorage';
import {
  linesText,
  loadRecent,
  offered,
  onlyOpen,
  readRecent,
  removalQuestion,
  removedText,
  RECENT_LIMIT,
  withoutRecent,
  withoutWork,
  withRecent,
  type RecentProgram
} from './recentPrograms';
import { STORAGE_KEYS } from './storageKeys';

const example = (index: number): string => serializeProgram(X86.examples[index]!.program);

const entry = (id: string, program = example(0), over: Partial<RecentProgram> = {}) => ({
  id,
  architecture: 'x86' as const,
  name: id,
  program,
  challenge: null,
  ...over
});

/** A program of its own for each number, so no two are the same. */
const line = (value: number): string =>
  serializeProgram([
    {
      mnemonic: 'mov',
      operands: [
        { type: 'reg', name: 'ax', size: 16 },
        { type: 'imm', value }
      ]
    } as (typeof X86.examples)[number]['program'][number]
  ]);

const ids = (list: readonly RecentProgram[]): string[] => list.map(({ id }) => id);
const none = new Set<string>();

class FakeStorage {
  readonly items = new Map<string, string>();
  full = false;
  getItem = (key: string): string | null => this.items.get(key) ?? null;
  setItem = (key: string, value: string): void => {
    if (this.full) throw new Error('full');
    this.items.set(key, value);
  };
  removeItem = (key: string): void => void this.items.delete(key);
}

const newIds = () => {
  let next = 0;
  return () => `new-${next++}`;
};

describe('readRecent', () => {
  it('reads back what was written', () => {
    const list = [entry('a'), entry('b', example(1), { challenge: 'sum' })];
    expect(readRecent(JSON.stringify(list))).toEqual(list);
  });

  it('drops whatever is not a program its CPU accepts, and keeps the rest', () => {
    const list = [
      null,
      7,
      { ...entry('a'), program: '[{"mnemonic":"nope","operands":[]}]' },
      { ...entry('b'), architecture: 'z80' },
      { ...entry('c'), challenge: 3 },
      { ...entry('d'), program: '[]' },
      entry('e'),
      { ...entry('e'), name: 'the same id again' }
    ];
    expect(ids(readRecent(JSON.stringify(list)))).toEqual(['e']);
  });

  it('gives an empty list for anything that is not a list', () => {
    for (const raw of [null, '', '{', '{}', '"x"', 'null']) expect(readRecent(raw)).toEqual([]);
  });
});

describe('withRecent', () => {
  it('puts the entry first, in place of what it was', () => {
    const list = [entry('a', line(1)), entry('b', line(2))];
    const next = withRecent(list, entry('b', line(3)), none);
    expect(ids(next)).toEqual(['b', 'a']);
    expect(next[0]!.program).toBe(line(3));
  });

  it('drops one that says the same, unless it is open', () => {
    const list = [entry('a', line(1))];
    expect(ids(withRecent(list, entry('b', line(1)), none))).toEqual(['b']);
    expect(ids(withRecent(list, entry('b', line(1)), new Set(['a'])))).toEqual(['b', 'a']);
  });

  it('keeps the same lines apart when they are for different challenges', () => {
    const list = [entry('a', line(1), { challenge: 'sum' })];
    expect(ids(withRecent(list, entry('b', line(1)), none))).toEqual(['b', 'a']);
  });

  it('keeps only so many that are not open, and every open one', () => {
    let list: RecentProgram[] = [];
    const open = new Set(['0', '1']);
    for (let i = 0; i < RECENT_LIMIT + 5; i++)
      list = withRecent(list, entry(`${i}`, line(i)), open);
    expect(list).toHaveLength(RECENT_LIMIT + 2);
    expect(ids(list)).toEqual(expect.arrayContaining(['0', '1']));
    expect(ids(list)).not.toContain('2');
  });
});

describe('withoutRecent and offered', () => {
  it('leave out what was removed, and what is open', () => {
    const list = [entry('a', line(1)), entry('b', line(2))];
    expect(ids(withoutRecent(list, 'a'))).toEqual(['b']);
    expect(ids(offered(list, new Set(['b'])))).toEqual(['a']);
  });
});

describe('offered', () => {
  it('offers one of two that say the same, the later', () => {
    const list = [entry('a', line(1)), entry('b', line(2)), entry('c', line(1))];
    expect(ids(offered(list, none))).toEqual(['a', 'b']);
    expect(ids(offered(list, new Set(['a'])))).toEqual(['b', 'c']);
  });
});

describe('withoutWork', () => {
  it('takes the one, and those that say the same, which would be offered in its place', () => {
    const list = [entry('a', line(1)), entry('b', line(2)), entry('c', line(1))];
    expect(ids(withoutWork(list, 'a', none))).toEqual(['b']);
  });

  it('keeps one that is open, also when it says the same', () => {
    const list = [entry('a', line(1)), entry('b', line(1))];
    expect(ids(withoutWork(list, 'a', new Set(['b'])))).toEqual(['b']);
  });

  it('changes nothing for an id that is not there', () => {
    const list = [entry('a', line(1))];
    expect(ids(withoutWork(list, 'x', none))).toEqual(['a']);
  });
});

describe('removalQuestion', () => {
  it('names the one program, or counts them all', () => {
    expect(removalQuestion(entry('Sum'), 3).title).toBe('Remove “Sum”?');
    expect(removalQuestion(null, 3).title).toBe('Clear the recent programs?');
    expect(removalQuestion(null, 3).description).toContain('3 programs are removed');
  });
});

describe('removedText', () => {
  it('says how many programs go', () => {
    expect(removedText(1)).toBe('1 program is removed from this browser.');
    expect(removedText(3)).toBe('3 programs are removed from this browser.');
  });
});

describe('onlyOpen', () => {
  it('keeps what is open, and nothing else, also what is not offered', () => {
    const list = [entry('a', line(1)), entry('b', line(2)), entry('c', line(2))];
    expect(ids(onlyOpen(list, new Set(['b'])))).toEqual(['b']);
    expect(onlyOpen(list, none)).toEqual([]);
  });
});

describe('linesText', () => {
  it('counts the lines', () => {
    expect(linesText(entry('a', line(1)))).toBe('1 line');
    expect(linesText(entry('a', example(0)))).toBe(`${X86.examples[0]!.program.length} lines`);
  });
});

describe('loadRecent', () => {
  const old = (): FakeStorage => {
    const storage = new FakeStorage();
    storage.setItem(programKey('x86'), example(0));
    storage.setItem(programKey('rv32'), serializeProgram(RV32.examples[0]!.program));
    storage.setItem(programKey('mos6502'), serializeProgram(MOS6502.examples[0]!.program));
    storage.setItem(STORAGE_KEYS.challenge, JSON.stringify({ rv32: 'sum' }));
    return storage;
  };

  it('takes over the programs of an older version, with their challenge', () => {
    const storage = old();
    const list = loadRecent(storage, newIds());
    expect(list.map(({ architecture }) => architecture)).toEqual(['x86', 'rv32', 'mos6502']);
    expect(list.map(({ challenge }) => challenge)).toEqual([null, 'sum', null]);
    expect(new Set(ids(list)).size).toBe(3);
    expect([...storage.items.keys()]).toEqual([STORAGE_KEYS.recent]);
    // And it is done once: the next visit reads the list itself.
    expect(loadRecent(storage, newIds())).toEqual(list);
  });

  it('leaves them where they were when the list cannot be written', () => {
    const storage = old();
    storage.full = true;
    expect(loadRecent(storage, newIds())).toHaveLength(3);
    expect(storage.items.size).toBe(4);
    expect(storage.items.has(STORAGE_KEYS.recent)).toBe(false);
  });

  it('leaves out an old program its CPU does not accept, without removing it', () => {
    const storage = new FakeStorage();
    storage.setItem(programKey('x86'), '[{"mnemonic":"nope","operands":[]}]');
    storage.setItem(programKey('rv32'), '[]');
    expect(loadRecent(storage, newIds())).toEqual([]);
    expect(storage.items.size).toBe(2);
  });

  it('never brings the old programs back over a list that was emptied', () => {
    const storage = old();
    storage.setItem(STORAGE_KEYS.recent, '[]');
    expect(loadRecent(storage, newIds())).toEqual([]);
  });
});
