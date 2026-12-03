<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { FastForward, Footprints, Pause, RotateCcw, StepForward } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { spoken } from '@/ui/hebrewText';
import { TRANSPORT_ARIA_KEYS } from '@/ui/transportKeys';
import { blockedReason, nextPhaseLabel, phaseButtonLayout } from '@/ui/transportLabels';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import type { PendingInstruction } from '@/ui/usePhaseStepping';
import DisabledReason from './DisabledReason.vue';

const props = defineProps<{
  finished: boolean;
  /** True when the program has no lines, so there is nothing to step or run. */
  empty: boolean;
  /** True while the program is running line by line. */
  running: boolean;
  /** The phase the line at IP has reached when stepping by phase; null between instructions. */
  phase: PendingInstruction<unknown>['phase'] | null;
  /** On a phone: Step takes the room that is left, and Run is its icon alone. */
  compact?: boolean;
}>();

const emit = defineEmits<{ step: []; phase: []; run: []; pause: []; again: [] }>();

const { messages } = useLanguage();
const m = computed(() => messages.value.transport);
const { rtl, ltr } = useLanguageAttrs();

const nextPhase = computed(() => nextPhaseLabel(props.phase, m.value));
const nextPhaseSpoken = computed(() => spoken(nextPhase.value.spoken));

/** A program that ran to its end: running it again is the one way forward. */
const ended = computed(() => props.finished && !props.empty);
const layout = computed(() => phaseButtonLayout(props.compact ?? false, ended.value));

const blocked = computed(() => blockedReason(props.finished, props.empty, m.value));

const again = ref<{ $el: HTMLElement } | null>(null);
const step = ref<{ $el: HTMLElement } | null>(null);

// Step and Run again take each other's place, which removes the one that was pressed: focus
// follows to the other instead of dropping to the page. `pre` reads the focus before the redraw.
// The group is TransportBar's, which marks it with `data-transport-run`.
watch(
  ended,
  (isEnded) => {
    if (!document.activeElement?.closest('[data-transport-run]')) return;
    void nextTick(() => (isEnded ? again : step).value?.$el.focus());
  },
  { flush: 'pre' }
);
</script>

<!-- The buttons that run the program: a line, a phase of a line, or all of it. -->
<template>
  <Button
    v-if="ended"
    ref="again"
    size="sm"
    class="px-3 pointer-coarse:h-11 hover:bg-primary/85"
    :class="{ 'h-11 min-w-0 flex-1': compact }"
    v-bind="rtl"
    :aria-keyshortcuts="TRANSPORT_ARIA_KEYS.run"
    @click="emit('again')"
  >
    <RotateCcw />
    {{ m.run.again }}
  </Button>
  <!-- While the program runs, the filled button is the one that stops it: Step steps back. -->
  <DisabledReason v-else :reason="blocked" :label="spoken(m.step)" :fill="compact" translated>
    <Button
      ref="step"
      :variant="running ? 'outline' : 'default'"
      size="sm"
      class="quiet-disabled w-full px-3 pointer-coarse:h-11 disabled:opacity-100"
      :class="[running ? 'text-muted-foreground' : 'hover:bg-primary/85', { 'h-11': compact }]"
      v-bind="rtl"
      :disabled="finished"
      :aria-keyshortcuts="TRANSPORT_ARIA_KEYS.step"
      @click="emit('step')"
    >
      <StepForward />
      {{ m.step }}
    </Button>
  </DisabledReason>
  <DisabledReason :reason="blocked" :label="nextPhaseSpoken" :hint="m.phase.hint" translated>
    <Button
      variant="outline"
      size="sm"
      class="quiet-disabled justify-start pointer-coarse:h-11 disabled:opacity-100"
      :class="layout.classes"
      v-bind="rtl"
      :aria-label="nextPhaseSpoken"
      :disabled="finished"
      @click="emit('phase')"
    >
      <!-- Once the program has ended a narrow bar gives its room to Run again: a phase is an icon. -->
      <Footprints v-if="layout.icon" />
      <template v-if="layout.place !== 'none'">
        <span
          v-if="layout.place === 'before'"
          v-bind="ltr"
          class="text-muted-foreground tabular-nums"
          >{{ nextPhase.place }}</span
        >
        {{ nextPhase.name }}
        <span v-if="layout.place === 'after'" class="text-muted-foreground tabular-nums"
          >· <span v-bind="ltr">{{ nextPhase.place }}</span></span
        >
      </template>
    </Button>
  </DisabledReason>
  <!-- One button for Run and Pause: it changes its face, so the focus on it is never lost. -->
  <DisabledReason :reason="running ? null : blocked" :label="spoken(m.run.run)" translated>
    <Button
      :variant="running ? 'default' : 'outline'"
      size="sm"
      class="quiet-disabled pointer-coarse:h-11 disabled:opacity-100"
      :class="{ 'size-11': compact, 'hover:bg-primary/85': running }"
      v-bind="rtl"
      :aria-label="spoken(running ? m.run.pause : m.run.run)"
      :aria-keyshortcuts="TRANSPORT_ARIA_KEYS.run"
      :disabled="!running && finished"
      @click="running ? emit('pause') : emit('run')"
    >
      <Pause v-if="running" class="face-swap" />
      <FastForward v-else class="face-swap" />
      <span :class="{ 'sr-only': compact }">{{ running ? m.run.pause : m.run.run }}</span>
    </Button>
  </DisabledReason>
</template>
