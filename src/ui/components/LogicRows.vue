<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { leftEdge, rightEdge } from '@/ui/hiddenBits';
import { useBitScroll } from '@/ui/useBitScroll';
import LogicBitNumbers from './LogicBitNumbers.vue';

const props = withDefaults(
  defineProps<{
    width: number;
    /** Whether the rows have a column on the right, for a bit that falls off. */
    tailed?: boolean;
    /** Whether the circuit is slowed down: its bits settle as their gates do. */
    timed?: boolean;
    /** Whether each bit is a switch that gets a finger's room on a phone. */
    touchCells?: boolean;
    /** What stands left of the top bit, when something does: `carry`. */
    lead?: string | null;
    /** Another instruction, or whatever else the rows should open anew for. */
    moment?: unknown;
    /** A bit that has to be in sight when they open, with those above it. */
    bit?: number | null;
  }>(),
  { tailed: false, timed: false, touchCells: false, lead: null, moment: undefined, bit: null }
);

const { hidden, show } = useBitScroll(useTemplateRef<HTMLElement>('rows'), {
  changed: () => [props.width, props.moment],
  bit: () => props.bit
});

const left = computed(() => leftEdge(hidden.value, props.width, props.lead));
const right = computed(() => rightEdge(hidden.value));

/*
 * A button stays in place, and keeps the focus, at the end it leads to: one that disabled itself
 * as it was pressed would leave the keyboard on a dead control.
 */
const EDGE_CLASS =
  'text-xs text-muted-foreground tabular-nums aria-disabled:cursor-default aria-disabled:text-tertiary-foreground aria-disabled:hover:bg-transparent pointer-coarse:h-11';
</script>

<!--
  Rows of bits that share their columns, under the numbers of their bits. Where they are wider than
  their place they scroll, and a button at each end says which bits are out of sight.
-->
<template>
  <div>
    <div
      ref="rows"
      class="logic-rows"
      :data-width="width"
      :data-tailed="tailed ? '' : undefined"
      :data-timed="timed ? '' : undefined"
      :data-touch-cells="touchCells ? '' : undefined"
    >
      <slot name="over" />
      <LogicBitNumbers :width="width" :tailed="tailed" />
      <slot />
    </div>
    <div
      v-if="hidden.scrolls"
      class="flex justify-between gap-2"
      role="group"
      aria-label="Bits out of sight"
    >
      <Button
        variant="ghost"
        size="sm"
        :class="EDGE_CLASS"
        :aria-disabled="!left.leads"
        :aria-label="left.label"
        @click="left.leads && show('left')"
      >
        <ChevronLeft />
        {{ left.text }}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        :class="EDGE_CLASS"
        :aria-disabled="!right.leads"
        :aria-label="right.label"
        @click="right.leads && show('right')"
      >
        {{ right.text }}
        <ChevronRight />
      </Button>
    </div>
  </div>
</template>
