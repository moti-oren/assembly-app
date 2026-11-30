import { shallowRef, type Ref } from 'vue';
import { useResizeObserver } from '@vueuse/core';

/** Whether `box` holds more than it shows, so it scrolls; `content` is the one element in it. */
export function useOverflows(
  box: Readonly<Ref<HTMLElement | null>>,
  content: Readonly<Ref<HTMLElement | null>>
): Readonly<Ref<boolean>> {
  const overflows = shallowRef(false);
  function measure(): void {
    const element = box.value;
    overflows.value = element !== null && element.scrollHeight > element.clientHeight + 1;
  }
  useResizeObserver(box, measure);
  useResizeObserver(content, measure);
  return overflows;
}
