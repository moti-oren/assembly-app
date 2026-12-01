import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computed, nextTick, ref, shallowRef } from 'vue';

const mode = ref('desktop');
const onStart = ref(true);
const blank = { cpu: { program: ref([]) } };
const other = { cpu: { program: ref([]) } };
const shown = shallowRef(blank);
const keep = vi.fn(() => (onStart.value = false));
vi.mock('./useLayoutMode', () => ({ useLayoutMode: () => mode }));
vi.mock('./useTabs', () => ({
  useTabs: () => ({ onStart, shown: computed(() => shown.value), tabs: ref([]), keep })
}));

const { showsStartPage, useCpuStartPage, useStartPage } = await import('./useStartPage');

beforeEach(() => {
  mode.value = 'desktop';
  onStart.value = true;
  shown.value = blank;
  keep.mockClear();
});

describe('showsStartPage', () => {
  it('is for a desktop and a tablet with no tab on show', () => {
    expect(showsStartPage(true, 'desktop')).toBe(true);
    expect(showsStartPage(true, 'tablet')).toBe(true);
    expect(showsStartPage(true, 'phone')).toBe(false);
    expect(showsStartPage(false, 'desktop')).toBe(false);
  });
});

describe('useStartPage', () => {
  it('is left by making the blank CPU a tab', () => {
    const { shown: startShown, leave } = useStartPage();
    expect(startShown.value).toBe(true);
    leave();
    expect(keep).toHaveBeenCalledOnce();
    expect(startShown.value).toBe(false);
  });
});

describe('useCpuStartPage', () => {
  it('is on show only in the page of the CPU on show', () => {
    expect(useCpuStartPage(blank.cpu.program, () => []).startShown.value).toBe(true);
    expect(useCpuStartPage(other.cpu.program, () => []).startShown.value).toBe(false);
  });

  it('is left by a change to how the stage is drawn, but not from a page out of sight', async () => {
    const asTables = ref(false);
    useCpuStartPage(other.cpu.program, () => [asTables.value]);
    asTables.value = true;
    await nextTick();
    expect(keep).not.toHaveBeenCalled();
    useCpuStartPage(blank.cpu.program, () => [asTables.value]);
    asTables.value = false;
    await nextTick();
    expect(keep).toHaveBeenCalledOnce();
  });
});
