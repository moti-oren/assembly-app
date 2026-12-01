import { onActivated, onDeactivated, type Ref } from 'vue';

/** What a tooltip of a kept-alive page is closed by. */
interface OpenTooltip {
  /** The control it explains. */
  trigger: Readonly<Ref<HTMLElement | undefined>>;
  /** Closes it, and drops an opening that waits for the delay of a hover. */
  onClose: () => void;
}

/**
 * Closes a tooltip as its page is put away: the page is kept alive out of sight, and the tooltip,
 * drawn outside of it, would stay on show over the next one. A control that is taken out of the
 * document is never left by the pointer, so it is told so as the page is back, or the next hover
 * of it would count as the one that opened the tooltip before.
 */
export function useTooltipAway({ trigger, onClose }: OpenTooltip): void {
  onDeactivated(onClose);
  onActivated(() => trigger.value?.dispatchEvent(new PointerEvent('pointerleave')));
}
