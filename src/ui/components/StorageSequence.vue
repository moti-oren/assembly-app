<script setup lang="ts">
import { computed } from 'vue';
import { Eraser, Workflow } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import {
  SEQUENCE_INPUT,
  SEQUENCE_LESSONS,
  SEQUENCE_WIDTH,
  sequenceChart,
  sequencePress,
  sequenceRows,
  sequenceTold,
  valueText
} from '@/ui/storageSequence';
import { vContextMenu } from '@/ui/contextMenu';
import type { StorageSequence } from '@/ui/useStorageSequence';
import LogicRow from './LogicRow.vue';
import LogicRows from './LogicRows.vue';
import StageSection from './StageSection.vue';
import StorageTiming from './StorageTiming.vue';

const props = defineProps<{ sequence: StorageSequence }>();
defineEmits<{
  /** Open the topic that shows the program counter. */
  control: [];
}>();

const kind = computed(() => props.sequence.kind.value);
const input = computed(() => SEQUENCE_INPUT[kind.value]);
const signals = computed(() => props.sequence.signals.value);
const trace = computed(() => props.sequence.trace.value);
const rows = computed(() => sequenceRows(kind.value, signals.value));
const chart = computed(() => sequenceChart(kind.value, trace.value));
const told = computed(() => sequenceTold(kind.value, trace.value));
const press = computed(() =>
  sequencePress(
    kind.value,
    trace.value,
    props.sequence.pressSteps.value,
    props.sequence.ticks.value
  )
);
</script>

<!--
  Flip-flops whose inputs come from one another's outputs, worked by hand: a shift register and
  a counter, with what each flip-flop will take in at the next tick above what it holds.
-->
<template>
  <StageSection
    v-context-menu="'flipFlops'"
    title="Flip-flops that feed one another"
    place="The flip-flops in a row"
  >
    <template #lesson>{{ SEQUENCE_LESSONS[kind] }}</template>

    <div
      class="flex flex-wrap items-center gap-x-5 gap-y-2 [--cell-height:2.25rem] [--cell:2.25rem] pointer-coarse:[--cell-height:2.75rem] pointer-coarse:[--cell:2.75rem]"
      role="group"
      aria-label="The circuit’s inputs"
    >
      <span class="flex items-center gap-2 text-xs font-medium">
        {{ input.label }}
        <button
          type="button"
          class="logic-bit"
          :data-on="sequence.inputs.value[input.signal] ? '' : undefined"
          :aria-pressed="sequence.inputs.value[input.signal] === 1"
          :aria-label="input.label"
          @click="sequence.flipInput()"
        >
          {{ sequence.inputs.value[input.signal] }}
        </button>
      </span>
      <div class="flex w-full gap-2 @xl:w-auto">
        <Button
          variant="outline"
          size="sm"
          class="pointer-coarse:h-11"
          aria-label="Pulse the clock: raise it and lower it"
          @click="sequence.pulse()"
        >
          Pulse the clock
        </Button>
        <Button
          variant="ghost"
          size="sm"
          class="aria-disabled:cursor-default aria-disabled:text-tertiary-foreground aria-disabled:hover:bg-transparent pointer-coarse:h-11"
          :aria-disabled="trace.length < 2"
          @click="sequence.reset()"
        >
          <Eraser />
          Clear
        </Button>
      </div>
    </div>

    <LogicRows :width="SEQUENCE_WIDTH">
      <LogicRow
        v-for="row in rows"
        :key="row.label"
        :label="row.label"
        :name="row.name"
        :tone="row.tone"
        :bits="row.bits"
      />
    </LogicRows>
    <p class="-mt-2 font-mono text-sm font-semibold tabular-nums">{{ valueText(signals) }}</p>

    <StorageTiming :chart="chart" :told="told" :press="press" />

    <Button
      v-if="kind === 'counter'"
      variant="outline"
      size="sm"
      class="w-max pointer-coarse:h-11"
      @click="$emit('control')"
    >
      <Workflow />
      The counter every CPU has: PC
    </Button>
  </StageSection>
</template>
