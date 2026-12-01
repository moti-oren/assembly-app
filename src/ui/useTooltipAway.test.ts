import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createRenderer, defineComponent, h, KeepAlive, nextTick, ref, shallowRef } from 'vue';
import { useTooltipAway } from './useTooltipAway';

/** Nothing is drawn: only the pages' lifecycle matters here. */
const { createApp } = createRenderer<object, object>({
  createElement: () => ({}),
  createText: () => ({}),
  createComment: () => ({}),
  insert: () => {},
  remove: () => {},
  patchProp: () => {},
  setText: () => {},
  setElementText: () => {},
  parentNode: () => ({}),
  nextSibling: () => null
});

/** A kept-alive page with a tooltip in it, and another page to go to. */
function kept(trigger: HTMLElement | undefined) {
  const shown = ref(true);
  const onClose = vi.fn();
  const tooltip = defineComponent(() => {
    useTooltipAway({ trigger: shallowRef(trigger), onClose });
    return () => null;
  });
  const page = defineComponent(() => () => h('main', [h(tooltip)]));
  const other = defineComponent(() => () => h('main'));
  createApp({ render: () => h(KeepAlive, () => h(shown.value ? page : other)) }).mount({});
  const show = async (value: boolean): Promise<void> => {
    shown.value = value;
    await nextTick();
  };
  return { onClose, show };
}

describe('a tooltip of a kept-alive page', () => {
  // The tests run without a document.
  beforeEach(() => vi.stubGlobal('PointerEvent', Event));

  it('is closed as its page is put away, and only then', async () => {
    const { onClose, show } = kept(undefined);
    expect(onClose).not.toHaveBeenCalled();
    await show(false);
    expect(onClose).toHaveBeenCalledOnce();
    await show(true);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('has its control left by the pointer once the page is back', async () => {
    const control = new EventTarget();
    const left = vi.fn();
    control.addEventListener('pointerleave', left);
    const { show } = kept(control as HTMLElement);
    left.mockClear();
    await show(false);
    expect(left).not.toHaveBeenCalled();
    await show(true);
    expect(left).toHaveBeenCalledOnce();
  });
});
