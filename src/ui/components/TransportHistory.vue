<script setup lang="ts">
import { computed, nextTick, watch } from 'vue';
import { Redo2, Undo2 } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { spoken } from '@/ui/hebrewText';
import { isApple } from '@/ui/platform';
import { TRANSPORT_ARIA_KEYS, transportKeys } from '@/ui/transportKeys';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import DisabledReason from './DisabledReason.vue';

const props = defineProps<{
  /** How many instructions have run, and how many undone ones could run again. */
  executed: number;
  undone: number;
  /**
   * A phone's bar has room for Undo alone; the rest (Redo and the timeline) is behind its More
   * button.
   */
  parts?: 'all' | 'undo' | 'rest';
  /** On a phone Undo is framed like the bar's other buttons, at their height. */
  framed?: boolean;
}>();

const emit = defineEmits<{ undo: []; redo: []; seek: [position: number] }>();

const keys = transportKeys(isApple);

const total = computed(() => props.executed + props.undone);

const { messages, isHebrew } = useLanguage();
const m = computed(() => messages.value.transport);
const { rtl, ltr } = useLanguageAttrs();

const undoName = computed(() => spoken(m.value.history.undo));
const redoName = computed(() => spoken(m.value.history.redo));

/**
 * Undo and Redo are one element while on and another, which says why, while off: a press that
 * turns one off (or on) would drop the focus with the element it was on, so it moves across.
 */
function keepFocus(off: () => boolean, control: 'undo' | 'redo'): void {
  const selector = `[data-history-control="${control}"]`;
  watch(
    off,
    (isOff) => {
      // Off, the focus is on the wrapper that says why, which holds the disabled button.
      const active = document.activeElement;
      if (!active || !(active.matches(selector) || active.querySelector(selector))) return;
      void nextTick(() => {
        const button = document.querySelector<HTMLElement>(selector);
        (isOff ? button?.closest<HTMLElement>('[tabindex]') : button)?.focus();
      });
    },
    { flush: 'pre' }
  );
}
keepFocus(() => props.executed === 0, 'undo');
keepFocus(() => props.undone === 0, 'redo');

const positionText = computed(() => m.value.history.position(props.executed, total.value));
const positionSpoken = computed(() => spoken(positionText.value));

/** How far along the history the slider is, for the filled part of its track. */
const progress = computed(() =>
  total.value === 0 ? '0%' : `${(props.executed / total.value) * 100}%`
);
</script>

<!-- Moving through what has run: back, forward again, or straight to any point. -->
<template>
  <DisabledReason
    v-if="parts !== 'rest' && executed === 0"
    :reason="m.history.nothingToUndo"
    :label="undoName"
    translated
  >
    <Button
      :variant="framed ? 'outline' : 'ghost'"
      size="icon-sm"
      class="pointer-coarse:size-11"
      :class="{ 'size-11': framed }"
      v-bind="rtl"
      :aria-label="undoName"
      data-history-control="undo"
      disabled
    >
      <Undo2 />
    </Button>
  </DisabledReason>
  <Tooltip v-else-if="parts !== 'rest'">
    <TooltipTrigger as-child>
      <Button
        :variant="framed ? 'outline' : 'ghost'"
        size="icon-sm"
        class="pointer-coarse:size-11"
        :class="{ 'size-11': framed }"
        v-bind="rtl"
        :aria-label="undoName"
        data-history-control="undo"
        :aria-keyshortcuts="TRANSPORT_ARIA_KEYS.undo"
        @click="emit('undo')"
      >
        <Undo2 />
      </Button>
    </TooltipTrigger>
    <TooltipContent v-bind="rtl">
      {{ m.history.undo }}
      <KbdGroup v-bind="ltr"
        ><Kbd v-for="key in keys.undo" :key="key">{{ key }}</Kbd></KbdGroup
      >
    </TooltipContent>
  </Tooltip>
  <template v-if="parts !== 'undo'">
    <DisabledReason
      v-if="undone === 0"
      :reason="m.history.nothingToRedo"
      :label="redoName"
      translated
    >
      <Button
        variant="ghost"
        size="icon-sm"
        class="pointer-coarse:size-11"
        v-bind="rtl"
        :aria-label="redoName"
        data-history-control="redo"
        disabled
      >
        <Redo2 />
      </Button>
    </DisabledReason>
    <Tooltip v-else>
      <TooltipTrigger as-child>
        <Button
          variant="ghost"
          size="icon-sm"
          class="pointer-coarse:size-11"
          v-bind="rtl"
          :aria-label="redoName"
          data-history-control="redo"
          :aria-keyshortcuts="TRANSPORT_ARIA_KEYS.redo"
          @click="emit('redo')"
        >
          <Redo2 />
        </Button>
      </TooltipTrigger>
      <TooltipContent v-bind="rtl">
        {{ m.history.redo }}
        <KbdGroup v-bind="ltr"
          ><Kbd v-for="key in keys.redo" :key="key">{{ key }}</Kbd></KbdGroup
        >
      </TooltipContent>
    </Tooltip>
    <!-- The timeline has nothing to move through before an instruction runs, and says so. -->
    <DisabledReason
      :reason="total === 0 ? m.history.nothingToMove : null"
      :label="spoken(m.history.timeline)"
      fill
      translated
    >
      <input
        type="range"
        class="timeline mx-2 h-4 w-10 min-w-0 flex-1 cursor-pointer disabled:cursor-default disabled:opacity-40 sm:w-16 pointer-coarse:h-11"
        :style="{ '--progress': progress }"
        min="0"
        :max="Math.max(total, 1)"
        :value="executed"
        :disabled="total === 0"
        :dir="isHebrew ? 'ltr' : undefined"
        :aria-label="spoken(m.history.timeline)"
        :aria-valuetext="positionSpoken"
        @input="emit('seek', Number(($event.target as HTMLInputElement).value))"
      />
    </DisabledReason>
    <span
      v-bind="ltr"
      class="min-w-14 shrink-0 text-right font-mono text-xs whitespace-nowrap text-muted-foreground"
      :data-tip="positionText"
      aria-hidden="true"
    >
      <span class="text-foreground">{{ executed }}</span> / {{ total }}
    </span>
  </template>
</template>
