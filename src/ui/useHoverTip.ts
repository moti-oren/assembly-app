import { ref, shallowRef, type Ref } from 'vue';
import { useEventListener, useMutationObserver, useTimeoutFn } from '@vueuse/core';
import { shownTip, TIP_DELAY } from './hoverTip';

type TippedElement = HTMLElement | SVGElement;

function tipped(target: EventTarget | null): TippedElement | null {
  return target instanceof Element ? target.closest<TippedElement>('[data-tip]') : null;
}

function isInside(box: DOMRect, { clientX: x, clientY: y }: PointerEvent): boolean {
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
}

/**
 * The one tooltip of every element with a tip (hoverTip.ts): which element it is on, what it
 * says and whether it is open. It follows a mouse or a pen, and the focus the keyboard moves; a
 * press, a key, a drag and a scroll put it away. `content` is the open tooltip, which the pointer
 * may rest on.
 */
export function useHoverTip(content: Readonly<Ref<HTMLElement | null>>) {
  const open = ref(false);
  /** Both stay as they were while a closed tooltip fades out. */
  const anchor = shallowRef<TippedElement>();
  const text = ref('');

  /** The element the pointer or the focus is on, whether or not its tip is open. */
  let aimed: TippedElement | null = null;
  let byFocus = false;

  const opening = useTimeoutFn(
    () => {
      const said = aimed?.isConnected ? shownTip(aimed) : null;
      if (!aimed || said === null) return;
      anchor.value = aimed;
      text.value = said;
      open.value = true;
    },
    TIP_DELAY,
    { immediate: false }
  );

  /** Puts the tip away, until something else is aimed at. */
  function dismiss(): void {
    opening.stop();
    open.value = false;
  }

  function aim(element: TippedElement | null, focused = false): void {
    if (element === aimed) return;
    dismiss();
    aimed = element;
    byFocus = focused;
    if (element) opening.start();
  }

  function onPointerMove(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    if (event.buttons !== 0) return dismiss();
    const element = tipped(event.target);
    if (element) return aim(element);
    // The pointer passes through the tooltip to what is under it, which shows its own tip.
    if (open.value && content.value && isInside(content.value.getBoundingClientRect(), event))
      return;
    if (!byFocus) aim(null);
  }

  function onFocusIn({ target }: FocusEvent): void {
    if (target instanceof Element && target.matches('[data-tip]:focus-visible'))
      aim(target as TippedElement, true);
  }

  function onFocusOut({ target }: FocusEvent): void {
    if (target === aimed) aim(null);
  }

  const capture = { capture: true, passive: true };
  useEventListener(document, 'pointermove', onPointerMove, capture);
  useEventListener(document, 'pointerdown', dismiss, capture);
  useEventListener(document, 'keydown', dismiss, capture);
  useEventListener(document, 'focusin', onFocusIn);
  useEventListener(document, 'focusout', onFocusOut);
  useEventListener(document.documentElement, 'pointerleave', () => {
    if (!byFocus) aim(null);
  });
  useEventListener(
    document,
    'scroll',
    ({ target }) => {
      if (open.value && target instanceof Node && target.contains(anchor.value ?? null)) dismiss();
    },
    capture
  );

  // A step may say something else under a pointer at rest, or take the element away. Whether a
  // text is still cut is not asked again: that would lay the page out at every step of a run.
  useMutationObserver(
    () => (open.value ? document.body : null),
    () => {
      const said = anchor.value?.isConnected ? anchor.value.dataset.tip : null;
      if (said) text.value = said;
      else aim(null);
    },
    { childList: true, subtree: true, attributeFilter: ['data-tip'] }
  );

  return { open, anchor, text, dismiss };
}
