import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';

const mode = ref('desktop');
const topic = ref('cpu');
vi.mock('./useLayoutMode', () => ({ useLayoutMode: () => mode }));
vi.mock('./useTopic', () => ({ useTopic: () => ({ topic }) }));

/** A fresh visit: the state is one for the page, so each test loads the module again. */
async function visit() {
  vi.resetModules();
  return import('./useStartPage');
}

beforeEach(() => {
  mode.value = 'desktop';
  topic.value = 'cpu';
});

describe('showsStartPage', () => {
  it('is for a desktop and a tablet, until it is left', async () => {
    const { showsStartPage } = await visit();
    expect(showsStartPage(false, 'desktop')).toBe(true);
    expect(showsStartPage(false, 'tablet')).toBe(true);
    expect(showsStartPage(false, 'phone')).toBe(false);
    expect(showsStartPage(true, 'desktop')).toBe(false);
  });
});

describe('useStartPage', () => {
  it('opens on show and never comes back once left', async () => {
    const { useStartPage } = await visit();
    const { shown, leave } = useStartPage();
    expect(shown.value).toBe(true);
    leave();
    expect(shown.value).toBe(false);
    mode.value = 'tablet';
    expect(useStartPage().shown.value).toBe(false);
  });

  it('is left by another topic, also the one the visit opened on', async () => {
    const first = (await visit()).useStartPage();
    topic.value = 'logic';
    await nextTick();
    expect(first.shown.value).toBe(false);
    expect((await visit()).useStartPage().shown.value).toBe(false);
  });
});

describe('useStartPageEnd', () => {
  it('leaves at once for a program from the last visit', async () => {
    const { useStartPage, useStartPageEnd } = await visit();
    useStartPageEnd(
      () => true,
      () => []
    );
    expect(useStartPage().shown.value).toBe(false);
  });

  it('leaves when the CPU gets something to show, and stays left when it is cleared', async () => {
    const { useStartPage, useStartPageEnd } = await visit();
    const lines = ref(0);
    useStartPageEnd(
      () => lines.value > 0,
      () => []
    );
    const { shown } = useStartPage();
    expect(shown.value).toBe(true);
    lines.value = 2;
    await nextTick();
    expect(shown.value).toBe(false);
    lines.value = 0;
    await nextTick();
    expect(shown.value).toBe(false);
  });

  it('leaves when a panel of the stage is changed, not for one already open', async () => {
    const { useStartPage, useStartPageEnd } = await visit();
    const stack = ref(true);
    useStartPageEnd(
      () => false,
      () => [stack.value]
    );
    const { shown } = useStartPage();
    await nextTick();
    expect(shown.value).toBe(true);
    stack.value = false;
    await nextTick();
    expect(shown.value).toBe(false);
  });
});
