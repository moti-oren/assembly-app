<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import type { Program } from '@/core/shared/program';
import type { ExecutionRecord } from '@/core/rv32/execute';
import type { Instruction } from '@/core/rv32/instructions';
import { PIPELINE_STAGES, type PipelineTiming } from '@/core/rv32/pipeline';
import type { CpuState } from '@/core/rv32/state';
import { tip } from '@/ui/hoverTip';
import {
  cellTip,
  pipelineGrid,
  pipelineNotes,
  pipelineSummary,
  STAGE_INFO,
  type PipelineCell
} from '@/ui/rv32Pipeline';
import { describeDecode, describeExecute, describeFetch } from '@/ui/rv32Explain';
import type { PendingInstruction } from '@/ui/usePhaseStepping';
import { useRv32Pipeline } from '@/ui/useRv32Pipeline';
import { useScrollEnd } from '@/ui/useScrollEnd';
import GlossaryText from './GlossaryText.vue';
import InfoTip from './InfoTip.vue';
import Rv32CycleToggle from './Rv32CycleToggle.vue';
import Rv32PipelineOptions from './Rv32PipelineOptions.vue';
import TopicLinkButton from './TopicLinkButton.vue';

const props = defineProps<{
  /** How the instructions that ran flow through the pipeline. */
  timing: PipelineTiming;
  /** The instructions that ran, oldest first. */
  history: readonly ExecutionRecord[];
  program: Program<Instruction>;
  state: CpuState;
  /** The program line being stepped by phase, if any. */
  pending: PendingInstruction<Instruction> | null;
  /** True while the program runs on a timer: the explanation is not announced line by line. */
  running: boolean;
  /** Why the control topic has nothing to show for the last instruction: null when it has. */
  controlUnavailable: string | null | undefined;
}>();

/** The rows on show: enough to see a few instructions overlap, few enough to fit the card. */
const ROWS = 8;

const CELL_CLASSES: Record<PipelineCell['kind'], string> = {
  run: 'stage-chip',
  stall: 'border border-dashed border-foreground/50 text-muted-foreground',
  flushed: 'bg-muted text-tertiary-foreground line-through'
};

const { forwarding } = useRv32Pipeline();

const grid = computed(() => pipelineGrid(props.timing, ROWS));
useScrollEnd(useTemplateRef<HTMLElement>('chart'), () => grid.value.cycles.length);
const notes = computed(() =>
  pipelineNotes(props.timing, grid.value.from, { forwarding: forwarding.value })
);
const summary = computed(() => pipelineSummary(props.timing));

/** What the line on show is doing, in the words the one-by-one view gives it. */
const detail = computed(() => {
  const { pending, history, state, program } = props;
  if (pending?.phase === 'fetch') return describeFetch(pending.line, program);
  if (pending) return describeDecode(pending.instruction);
  const last = history.at(-1);
  return last ? describeExecute(last, state, program) : null;
});
</script>

<template>
  <div>
    <div class="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1.5">
      <span class="flex items-center gap-1">
        <span class="text-sm font-medium">Pipeline</span>
        <InfoTip label="About the pipeline">
          <p>
            <GlossaryText
              text="A pipelined CPU works on five instructions at once, each in a different stage. Step or run the program: every instruction shows up here, cycle by cycle, with the stalls and flushes the overlap costs."
            />
          </p>
          <p class="mt-2">
            <GlossaryText
              text="A branch decides in EX, two cycles after it was fetched. What is fetched behind it until then is a guess: a ✓ on its EX is a guess that was right, a ✗ one that flushed two instructions."
            />
          </p>
          <dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
            <template v-for="stage in PIPELINE_STAGES" :key="stage">
              <dt class="stage-chip font-mono">{{ stage }}</dt>
              <dd class="text-muted-foreground">{{ STAGE_INFO[stage] }}</dd>
            </template>
          </dl>
        </InfoTip>
      </span>
      <Rv32PipelineOptions />
      <span class="ml-auto flex items-center gap-3">
        <span v-if="controlUnavailable !== undefined" class="max-sm:hidden">
          <TopicLinkButton topic="control" :unavailable="controlUnavailable" />
        </span>
        <Rv32CycleToggle />
      </span>
    </div>

    <p
      v-if="grid.rows.length === 0 && !detail"
      class="mt-2.5 text-code leading-5 text-muted-foreground max-sm:mt-1.5"
    >
      Nothing has run yet.
    </p>
    <template v-else-if="grid.rows.length > 0">
      <!-- The newest cycles are at the right: a narrow chart opens there, where it is going on. -->
      <div ref="chart" class="mt-2 overflow-x-auto">
        <table class="border-separate border-spacing-0.5 font-mono text-2xs">
          <thead>
            <tr class="text-muted-foreground">
              <th
                scope="col"
                class="sticky left-0 z-10 bg-card pr-2 text-left font-sans font-normal"
              >
                Cycle
              </th>
              <th
                v-for="cycle in grid.cycles"
                :key="cycle"
                scope="col"
                class="min-w-9 text-center font-normal"
              >
                {{ cycle }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in grid.rows" :key="row.key">
              <th
                scope="row"
                class="sticky left-0 z-10 max-w-48 truncate bg-card pr-2 text-left font-normal"
                :class="row.flushed ? 'text-muted-foreground line-through' : 'text-foreground'"
              >
                <span class="text-muted-foreground">{{ row.label }}</span>
                {{ row.text }}
                <span v-if="row.flushed" class="sr-only">(flushed)</span>
                <span
                  v-if="row.newest"
                  class="text-pointer"
                  v-bind="tip('The last instruction run')"
                >
                  ◂
                </span>
              </th>
              <td
                v-for="(cell, index) in row.cells"
                :key="index"
                class="relative h-5 rounded-sm text-center"
                :class="[
                  cell ? CELL_CLASSES[cell.kind] : '',
                  cell?.kind === 'run' && row.newest && 'stage-chip-active',
                  { 'inset-ring-2 inset-ring-pointer': cell?.forwarded || cell?.source },
                  // Room for EX and its mark inside the ring a forwarded EX also gets.
                  { 'min-w-11': cell?.guess }
                ]"
                v-bind="tip(cellTip(cell))"
              >
                {{ cell?.stage }}
                <!-- Where a branch decides: whether its predictor had guessed it. -->
                <template v-if="cell?.guess">
                  <span aria-hidden="true">{{ cell.guess === 'right' ? '✓' : '✗' }}</span>
                  <span class="sr-only">(guessed {{ cell.guess }})</span>
                </template>
                <span v-if="cell?.kind === 'stall'" class="sr-only">(waiting)</span>
                <!-- The line a forwarded result takes: down the column, into this EX. -->
                <template v-for="link in cell?.forwarded" :key="link.text">
                  <span
                    v-if="link.rows > 0"
                    class="forward-path"
                    :style="{ '--rows': link.rows }"
                    aria-hidden="true"
                  />
                  <span class="sr-only">({{ link.text }})</span>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="grid.forwards" class="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <span class="h-0.5 w-4 rounded-full bg-pointer" aria-hidden="true" />
        Forwarded: a result handed straight to the EX below it, before it is written back.
      </p>
      <ul v-if="notes.length" class="mt-2 space-y-1 text-xs leading-4 text-muted-foreground">
        <li v-for="note in notes" :key="note"><GlossaryText :text="note" /></li>
      </ul>
      <p v-if="summary" class="mt-2 text-xs text-foreground">
        <GlossaryText :text="summary" />
      </p>
    </template>
    <!-- The chart says when; this says what the last instruction did, as the other view does. -->
    <p
      v-if="detail"
      class="mt-2 text-code leading-5 text-muted-foreground"
      aria-live="polite"
      :aria-busy="running"
    >
      {{ detail }}
    </p>
  </div>
</template>
