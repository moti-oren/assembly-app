import { useEventListener } from '@vueuse/core';
import { tabStep } from './tabKeys';
import { useTabs } from './useTabs';

/** The keys that go from tab to tab wherever the focus is; a dialog keeps its keys. */
export function useTabKeys(): void {
  const tabs = useTabs();
  useEventListener(window, 'keydown', (event: KeyboardEvent) => {
    const step = event.defaultPrevented ? null : tabStep(event);
    if (step === null || tabs.tabs.value.length === 0) return;
    if (document.querySelector(':is([role="dialog"], [role="alertdialog"])[data-state="open"]')) {
      return;
    }
    event.preventDefault();
    tabs.step(step);
  });
}
