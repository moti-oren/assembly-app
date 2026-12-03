<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import type { Program } from '@/core/shared/program';
import type { ExecutionRecord } from '@/core/rv32/execute';
import type { Instruction } from '@/core/rv32/instructions';
import { PIPELINE_STAGES, type PipelineTiming } from '@/core/rv32/pipeline';
import type { CpuState } from '@/core/rv32/state';
import { englishAttrs, hebrewAttrs, spoken } from '@/ui/hebrewText';
import { tip } from '@/ui/hoverTip';
import {
  cellTip,
  pipelineGrid,
  pipelineNotes,
  pipelineSummary,
  type PipelineCell
} from '@/ui/rv32Pipeline';
import { describeDecode, describeExecute, describeFetch } from '@/ui/rv32Explain';
import type { PendingInstruction } from '@/ui/usePhaseStepping';
import { useLanguage } from '@/ui/useLanguage';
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
const { messages, isHebrew } = useLanguage();
const m = computed(() => messages.value.rv32Pipeline);
/** A translated panel reads right to left; its chart and the English detail line stay left to right. */
const frame = computed(() => hebrewAttrs(isHebrew.value));
/** What stays English inside it: a stage, a register, a row's code, the Control button. */
const english = computed(() => englishAttrs(isHebrew.value));

const grid = computed(() => pipelineGrid(props.timing, ROWS, m.value));
useScrollEnd(useTemplateRef<HTMLElement>('chart'), () => grid.value.cycles.length);
const notes = computed(() =>
  pipelineNotes(props.timing, grid.value.from, { forwarding: forwarding.value }, m.value)
);
const summary = computed(() => pipelineSummary(props.timing, m.value));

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
  <div v-bind="frame">
    <div class="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1.5">
      <span class="flex items-center gap-1">
        <span class="text-sm font-medium">{{ m.title }}</span>
        <InfoTip :label="spoken(m.about)" :dir="frame.dir" :lang="frame.lang">
          <p>
            <GlossaryText :text="m.intro" />
          </p>
          <p class="mt-2">
            <GlossaryText :text="m.branchIntro" />
          </p>
          <dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
            <template v-for="stage in PIPELINE_STAGES" :key="stage">
              <dt class="stage-chip font-mono" v-bind="english">{{ stage }}</dt>
              <dd class="text-muted-foreground">{{ m.stages[stage] }}</dd>
            </template>
          </dl>
        </InfoTip>
      </span>
      <Rv32PipelineOptions />
      <span class="ms-auto flex items-center gap-3">
        <span v-if="controlUnavailable !== undefined" class="max-sm:hidden" v-bind="english">
          <TopicLinkButton topic="control" :unavailable="controlUnavailable" />
        </span>
        <Rv32CycleToggle />
      </span>
    </div>

    <p
      v-if="grid.rows.length === 0 && !detail"
      class="mt-2.5 text-code leading-5 text-muted-foreground max-sm:mt-1.5"
    >
      {{ m.nothingYet }}
    </p>
    <template v-else-if="grid.rows.length > 0">
      <!-- The newest cycles are at the right: a narrow chart opens there, where it is going on. -->
      <div ref="chart" dir="ltr" class="mt-2 overflow-x-auto">
        <table class="border-separate border-spacing-0.5 font-mono text-2xs">
          <thead>
            <tr class="text-muted-foreground">
              <th
                scope="col"
                class="sticky left-0 z-10 bg-card pr-2 text-left font-sans font-normal"
              >
                {{ m.cycleHeading }}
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
                <span class="text-muted-foreground" v-bind="row.labelIsCode ? english : {}">{{
                  row.label
                }}</span>
                {{ ' ' }}
                <span v-bind="row.textIsCode ? english : {}">{{ row.text }}</span>
                <span v-if="row.flushed" class="sr-only">{{ spoken(m.flushedRow) }}</span>
                <span v-if="row.newest" class="text-pointer" v-bind="tip(m.newestRow)"> ◂ </span>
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
                v-bind="tip(cellTip(cell, m))"
              >
                <span v-if="cell" v-bind="english">{{ cell.stage }}</span>
                <!-- Where a branch decides: whether its predictor had guessed it. -->
                <template v-if="cell?.guess">
                  <span aria-hidden="true">{{ cell.guess === 'right' ? '✓' : '✗' }}</span>
                  <span class="sr-only">{{
                    spoken(cell.guess === 'right' ? m.guessedRight : m.guessedWrong)
                  }}</span>
                </template>
                <span v-if="cell?.kind === 'stall'" class="sr-only">{{ spoken(m.waiting) }}</span>
                <!-- The line a forwarded result takes: down the column, into this EX. -->
                <template v-for="link in cell?.forwarded" :key="link.text">
                  <span
                    v-if="link.rows > 0"
                    class="forward-path"
                    :style="{ '--rows': link.rows }"
                    aria-hidden="true"
                  />
                  <span class="sr-only">({{ spoken(link.text) }})</span>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="grid.forwards" class="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <span class="h-0.5 w-4 rounded-full bg-pointer" aria-hidden="true" />
        <!-- English keeps its plain sentence: its "forwarded" is not a term to mark here. -->
        <span><GlossaryText :text="m.legend" marked-only /></span>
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
      v-bind="english"
      aria-live="polite"
      :aria-busy="running"
    >
      {{ detail }}
    </p>
  </div>
</template>
