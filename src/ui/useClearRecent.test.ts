import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import type { RecentProgram } from './recentPrograms';

const recentPrograms = ref<RecentProgram[]>([]);
const forgetRecent = vi.fn();
const clearRecent = vi.fn();
vi.mock('./useTabs', () => ({ useTabs: () => ({ recentPrograms, forgetRecent, clearRecent }) }));
const focus = { stage: vi.fn(), tab: vi.fn(), row: vi.fn() };
vi.mock('./pageFocus', () => ({
  focusStage: () => focus.stage(),
  focusShownTab: () => focus.tab(),
  focusRecentRow: (place: number) => focus.row(place)
}));

class FakeElement {
  isConnected = true;
  focus = vi.fn();
}
const page = { activeElement: null as FakeElement | null, body: new FakeElement() };
vi.stubGlobal('HTMLElement', FakeElement);
vi.stubGlobal('document', page);

const { useClearRecent } = await import('./useClearRecent');

const entry = (id: string) => ({ id, name: id }) as RecentProgram;

/** Asks from a control, and answers once it is gone or not. */
async function answer(yes: boolean, about?: RecentProgram, removed = false) {
  const opener = new FakeElement();
  page.activeElement = opener;
  const { ask, settle } = useClearRecent();
  ask(about);
  opener.isConnected = !removed;
  settle(yes);
  await nextTick();
  return opener;
}

beforeEach(() => {
  vi.clearAllMocks();
  recentPrograms.value = [entry('a'), entry('b'), entry('c')];
});

describe('settle', () => {
  it('removes nothing on a no, and gives the focus back to what asked', async () => {
    const opener = await answer(false, entry('b'));
    expect(forgetRecent).not.toHaveBeenCalled();
    expect(clearRecent).not.toHaveBeenCalled();
    expect(opener.focus).toHaveBeenCalledOnce();
  });

  it('removes one, and goes to the row that took its place', async () => {
    await answer(true, entry('b'), true);
    expect(forgetRecent).toHaveBeenCalledWith('b');
    expect(clearRecent).not.toHaveBeenCalled();
    expect(focus.row).toHaveBeenCalledWith(1);
  });

  it('goes back to what asked when that is still there, as the button of a sheet is', async () => {
    const opener = await answer(true, entry('b'));
    expect(opener.focus).toHaveBeenCalledOnce();
    expect(focus.row).not.toHaveBeenCalled();
  });

  it('clears the list on a yes to all, and goes to the stage', async () => {
    await answer(true, undefined, true);
    expect(clearRecent).toHaveBeenCalledOnce();
    expect(forgetRecent).not.toHaveBeenCalled();
    expect(focus.stage).toHaveBeenCalledOnce();
  });
});
