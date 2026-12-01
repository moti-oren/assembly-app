<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  /** Whether the last instruction changed the wrapped value. */
  on: boolean;
  /** Whether it wrote the value, which may have stayed the same; only shown when it did. */
  written?: boolean;
  /** Changes on every execution, so the flash replays even when the same value changes twice. */
  tick: number;
}>();

/**
 * Whether the last instruction or the one before it changed the value, which is when its tint
 * comes or goes. Only these marks answer to a value in flight: a rule for all of them would work
 * out the style of every byte on show, twice a step.
 */
const turn = computed<{ on: boolean; waits: boolean }>((before) => {
  // Worked out again at each instruction, so a mark that went two instructions ago is dropped.
  void props.tick;
  return { on: props.on, waits: props.on || before?.on === true };
});
</script>

<template>
  <span
    class="change-mark"
    :class="{
      'bg-changed text-changed-foreground': on,
      'change-mark-written': written && !on,
      'flight-wait': turn.waits
    }"
  >
    <span v-if="on" :key="tick" class="change-flash" aria-hidden="true" />
    <slot />
    <span v-if="written && !on" class="sr-only">(written, value unchanged)</span>
  </span>
</template>
