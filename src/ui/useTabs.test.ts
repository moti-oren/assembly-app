import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { X86 } from '@/core/x86/architecture';
import { RV32 } from '@/core/rv32/architecture';
import { MOS6502 } from '@/core/mos6502/architecture';
import { serializeProgram } from './programStorage';
import { readRecent } from './recentPrograms';
import { STORAGE_KEYS } from './storageKeys';

const architecture = ref('x86');
// The preferences read the window, which a test has none of.
vi.mock('./usePreferences', async () => {
  const vue = await import('vue');
  return { usePreferences: () => ({ runSpeed: vue.ref('normal'), architecture }) };
});

const items = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (key: string) => items.get(key) ?? null,
  setItem: (key: string, value: string) => void items.set(key, value),
  removeItem: (key: string) => void items.delete(key)
});
// A CPU's run is stopped through the window's timer.
vi.stubGlobal('window', { clearTimeout: () => {}, addEventListener: () => {} });

// Each visit loads the three CPUs again, which a busy machine does not do in the usual five
// seconds.
vi.setConfig({ testTimeout: 30_000 });

/** A fresh visit: the tabs are one for the page, so each test loads the module again. */
async function visit() {
  vi.resetModules();
  return (await import('./useTabs')).useTabs();
}
type Tabs = Awaited<ReturnType<typeof visit>>;

const x86Example = (index: number) => X86.examples[index]!;
const openExample = (tabs: Tabs, index = 0) => {
  const { name, description, program } = x86Example(index);
  return tabs.open({ id: 'x86', program: [...program] }, { source: { name, description } });
};
const openRv32 = (tabs: Tabs) => {
  const { name, description, program } = RV32.examples[0]!;
  return tabs.open({ id: 'rv32', program: [...program] }, { source: { name, description } });
};
const names = (tabs: Tabs) => tabs.tabs.value.map(({ name }) => name.value);
const stored = () => readRecent(items.get(STORAGE_KEYS.recent) ?? null);
/** Runs the first line of an 8086 session. */
function runOne(session: Tabs['shown']['value']): void {
  if (session.architecture === 'x86') session.cpu.run([x86Example(0).program[0]!]);
}

beforeEach(() => {
  items.clear();
  architecture.value = 'x86';
});

describe('a visit', () => {
  it('opens on the start page, with no tabs and a blank CPU of the chosen architecture', async () => {
    architecture.value = 'rv32';
    const tabs = await visit();
    expect(tabs.tabs.value).toEqual([]);
    expect(tabs.onStart.value).toBe(true);
    expect(tabs.shown.value.architecture).toBe('rv32');
    expect(tabs.shown.value.cpu.program.value).toEqual([]);
  });

  it('opens so also with a program from the last visit, which it offers', async () => {
    openExample(await visit());
    const tabs = await visit();
    expect(tabs.tabs.value).toEqual([]);
    expect(tabs.recentPrograms.value.map(({ name }) => name)).toEqual([x86Example(0).name]);
  });
});

describe('the blank CPU', () => {
  it('becomes a tab as the same CPU once it is begun, and another takes its place', async () => {
    const tabs = await visit();
    const blank = tabs.shown.value;
    tabs.keep();
    expect(tabs.shown.value).toBe(blank);
    expect(tabs.onStart.value).toBe(false);
    expect(names(tabs)).toEqual(['Untitled-1']);
    tabs.show(null);
    expect(tabs.shown.value).not.toBe(blank);
  });

  it('becomes one by running an instruction, or by a line of its program', async () => {
    const first = await visit();
    runOne(first.shown.value);
    expect(names(first)).toEqual(['Untitled-1']);
    const second = await visit();
    const { cpu, architecture: id } = second.shown.value;
    if (id === 'x86') cpu.addToProgram([x86Example(0).program[0]!]);
    expect(names(second)).toEqual(['Untitled-1']);
    expect(stored()).toHaveLength(1);
  });

  it('is kept only when it is on show, and once', async () => {
    const tabs = await visit();
    const blank = tabs.shown.value;
    openExample(tabs);
    tabs.keep(blank);
    tabs.keep();
    expect(tabs.tabs.value).toHaveLength(1);
  });
});

describe('opening a program', () => {
  it('opens a tab of its own after the one on show, named for it', async () => {
    const tabs = await visit();
    const first = openExample(tabs, 0);
    openExample(tabs, 1);
    tabs.show(first.id);
    openExample(tabs, 2);
    expect(names(tabs)).toEqual([0, 2, 1].map((index) => x86Example(index).name));
    expect(first.cpu.program.value).toEqual(x86Example(0).program);
  });

  it('takes the place of an empty tab', async () => {
    const tabs = await visit();
    tabs.keep();
    const empty = tabs.shown.value;
    openRv32(tabs);
    expect(tabs.tabs.value).toHaveLength(1);
    expect(tabs.shown.value.architecture).toBe('rv32');
    expect(tabs.gone.value).toContain(empty.id);
  });

  it('never takes the place of one that ran something', async () => {
    const tabs = await visit();
    runOne(tabs.shown.value);
    openRv32(tabs);
    expect(tabs.tabs.value).toHaveLength(2);
  });

  it('keeps its name when its program is edited', async () => {
    const tabs = await visit();
    const session = openExample(tabs);
    session.cpu.removeProgramLine(0);
    expect(session.name.value).toBe(x86Example(0).name);
  });
});

describe('two tabs of one architecture', () => {
  it('do not touch each other', async () => {
    const tabs = await visit();
    const first = openExample(tabs, 0);
    const second = openExample(tabs, 0);
    runOne(second);
    second.cpu.removeProgramLine(0);
    expect(first.cpu.history.value).toHaveLength(0);
    expect(first.cpu.program.value).toHaveLength(x86Example(0).program.length);
  });
});

describe('closing', () => {
  it('shows the tab after it, then the one before, then the start page', async () => {
    const tabs = await visit();
    const [a, b, c] = [0, 1, 2].map((index) => openExample(tabs, index));
    tabs.show(b!.id);
    tabs.close(b!.id);
    expect(tabs.shown.value).toBe(c);
    tabs.close(c!.id);
    expect(tabs.shown.value).toBe(a);
    tabs.close(a!.id);
    expect(tabs.onStart.value).toBe(true);
    expect(tabs.recentPrograms.value).toHaveLength(3);
  });

  it('leaves the tab on show alone when another is closed', async () => {
    const tabs = await visit();
    const first = openExample(tabs, 0);
    const second = openExample(tabs, 1);
    tabs.close(first.id);
    expect(tabs.shown.value).toBe(second);
  });

  it('brings a tab back as it was, its history and name too', async () => {
    const tabs = await visit();
    const session = openExample(tabs);
    runOne(session);
    tabs.rename(session.id, 'Mine');
    tabs.close(session.id);
    expect(tabs.gone.value).toContain(session.id);
    tabs.reopen();
    expect(tabs.shown.value).toBe(session);
    expect(session.cpu.history.value).toHaveLength(1);
    expect(names(tabs)).toEqual(['Mine']);
    expect(tabs.gone.value).not.toContain(session.id);
  });

  it('forgets an empty tab, and all but the last five others', async () => {
    const tabs = await visit();
    tabs.keep();
    tabs.close(tabs.shown.value.id);
    expect(tabs.closed.value).toHaveLength(0);
    for (let index = 0; index < 7; index++) {
      const session = openExample(tabs, 0);
      tabs.close(session.id);
    }
    expect(tabs.closed.value).toHaveLength(5);
  });
});

describe('a recent program', () => {
  it('opens with its lines and challenge, in a session of its own', async () => {
    const before = await visit();
    const challenge = X86.challenges[0]!.id;
    const { name, description, program } = x86Example(0);
    before.open({ id: 'x86', program: [...program] }, { source: { name, description }, challenge });
    const tabs = await visit();
    const entry = tabs.recentPrograms.value[0]!;
    tabs.openRecent(entry);
    expect(tabs.shown.value.cpu.program.value).toEqual(program);
    expect(tabs.shown.value.cpu.challengeId.value).toBe(challenge);
    expect(tabs.shown.value.id).not.toBe(entry.id);
    expect(tabs.recentPrograms.value).toEqual([]);
    expect(stored()).toHaveLength(1);
  });

  it('comes back as it was when it was closed in this visit', async () => {
    const tabs = await visit();
    const session = openExample(tabs);
    runOne(session);
    tabs.close(session.id);
    tabs.openRecent(tabs.recentPrograms.value[0]!);
    expect(tabs.shown.value).toBe(session);
  });

  it('follows every edit, and goes when its program is emptied', async () => {
    const tabs = await visit();
    const session = openExample(tabs);
    session.cpu.removeProgramLine(0);
    expect(stored()[0]!.program).toBe(serializeProgram(session.cpu.program.value));
    tabs.rename(session.id, 'Other');
    expect(stored()[0]!.name).toBe('Other');
    session.cpu.clearProgram();
    expect(stored()).toEqual([]);
  });
});

describe('removing one recent program', () => {
  it('forgets that one alone, and nothing that is open', async () => {
    const tabs = await visit();
    const kept = openExample(tabs, 0);
    tabs.close(openExample(tabs, 1).id);
    tabs.close(openExample(tabs, 2).id);
    const [first, second] = tabs.recentPrograms.value;
    tabs.forgetRecent(first!.id);
    expect(tabs.recentPrograms.value.map(({ id }) => id)).toEqual([second!.id]);
    expect(stored().map(({ id }) => id)).toEqual([second!.id, kept.id]);
  });
});

describe('clearing the recent programs', () => {
  it('forgets what is not open, and keeps the open tabs', async () => {
    const tabs = await visit();
    const kept = openExample(tabs, 0);
    tabs.close(openExample(tabs, 1).id);
    tabs.clearRecent();
    expect(tabs.recentPrograms.value).toEqual([]);
    expect(stored().map(({ id }) => id)).toEqual([kept.id]);
    expect(tabs.tabs.value).toHaveLength(1);
  });
});

describe('choosing a CPU', () => {
  it('changes the blank one, opening nothing', async () => {
    const tabs = await visit();
    tabs.chooseCpu('mos6502');
    expect(tabs.shown.value.architecture).toBe('mos6502');
    expect(architecture.value).toBe('mos6502');
    expect(tabs.tabs.value).toEqual([]);
  });

  it('changes an empty tab in its place, keeping its name', async () => {
    const tabs = await visit();
    tabs.keep();
    tabs.chooseCpu('rv32');
    expect(names(tabs)).toEqual(['Untitled-1']);
    expect(tabs.shown.value.architecture).toBe('rv32');
  });

  it('opens the start page over a tab with work of another CPU, which stays', async () => {
    const tabs = await visit();
    const first = openExample(tabs);
    tabs.chooseCpu('rv32');
    expect(tabs.onStart.value).toBe(true);
    expect(tabs.shown.value.architecture).toBe('rv32');
    expect(tabs.tabs.value).toEqual([first]);
  });

  it('does not jump to a tab of the CPU chosen', async () => {
    const tabs = await visit();
    openRv32(tabs);
    openExample(tabs);
    tabs.chooseCpu('rv32');
    expect(tabs.onStart.value).toBe(true);
    expect(tabs.tabs.value).toHaveLength(2);
  });

  it('moves nothing when the tab on show is of that CPU, and still remembers the choice', async () => {
    const tabs = await visit();
    const session = openRv32(tabs);
    tabs.chooseCpu('rv32');
    expect(tabs.shown.value).toBe(session);
    expect(architecture.value).toBe('rv32');
  });

  it('is not changed by a tab, whatever its CPU', async () => {
    const tabs = await visit();
    const first = openRv32(tabs);
    expect(architecture.value).toBe('x86');
    openExample(tabs);
    tabs.show(first.id);
    tabs.openRecent({
      id: 'old',
      architecture: 'mos6502',
      name: 'Old',
      program: serializeProgram(MOS6502.examples[0]!.program),
      challenge: null
    });
    expect(tabs.shown.value.architecture).toBe('mos6502');
    expect(architecture.value).toBe('x86');
    tabs.show(null);
    expect(tabs.shown.value.architecture).toBe('x86');
  });

  it('is kept when a tab of another CPU is opened empty', async () => {
    const tabs = await visit();
    openExample(tabs);
    tabs.openEmpty('rv32');
    expect(tabs.shown.value.architecture).toBe('rv32');
    expect(tabs.shown.value.cpu.program.value).toEqual([]);
    expect(tabs.tabs.value).toHaveLength(2);
    expect(names(tabs)[1]).toBe('Untitled-1');
    expect(architecture.value).toBe('x86');
  });
});

describe('moving among the tabs', () => {
  it('steps round them, and stops what is left running', async () => {
    const tabs = await visit();
    const first = openExample(tabs, 0);
    const second = openExample(tabs, 1);
    second.cpu.running.value = true;
    tabs.step(1);
    expect(tabs.shown.value).toBe(first);
    expect(second.cpu.running.value).toBe(false);
    tabs.step(-1);
    expect(tabs.shown.value).toBe(second);
  });

  it('goes back from the start page to the tab that was on show', async () => {
    const tabs = await visit();
    const first = openExample(tabs, 0);
    openExample(tabs, 1);
    tabs.show(first.id);
    tabs.show(null);
    tabs.leaveStart();
    expect(tabs.shown.value).toBe(first);
  });
});

describe('a name', () => {
  it('is free among the open tabs and the recent programs, and is never empty', async () => {
    const tabs = await visit();
    runOne(tabs.shown.value);
    tabs.show(null);
    runOne(tabs.shown.value);
    expect(names(tabs)).toEqual(['Untitled-1', 'Untitled-2']);
    tabs.rename(tabs.shown.value.id, '   ');
    expect(names(tabs)).toEqual(['Untitled-1', 'Untitled-2']);
  });
});
