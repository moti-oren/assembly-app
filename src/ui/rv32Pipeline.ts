import { formatLabel } from '@/core/shared/program';
import type { PredictorKind } from '@/core/rv32/branchPredictor';
import { formatRegister } from '@/core/rv32/operands';
import type {
  PipelineOptions,
  PipelineRow,
  PipelineStage,
  PipelineTiming
} from '@/core/rv32/pipeline';
import type { Messages } from './messages';

/** The panel's texts in the language on show. */
export type PipelineMessages = Messages['rv32Pipeline'];

/** The branch predictors the chart's menu offers; their names and sentences are the messages'. */
export const PREDICTOR_OPTIONS: readonly { value: PredictorKind }[] = [
  { value: 'not-taken' },
  { value: 'taken' },
  { value: 'one-bit' },
  { value: 'two-bit' }
];

/** A predictor's name, as the chart's menu shows the one chosen. */
export function predictorLabel(kind: PredictorKind, m: PipelineMessages): string {
  return m.predictors[kind].label;
}

/** Only a predictor the chart knows gets through from its menu. */
export function isPredictor(value: unknown): value is PredictorKind {
  return PREDICTOR_OPTIONS.some((option) => option.value === value);
}

export const PREDICTOR_COMMANDS: Record<PredictorKind, string> = {
  'not-taken': 'Branch predictor: never taken',
  taken: 'Branch predictor: always taken',
  'one-bit': 'Branch predictor: 1 bit, what each did last',
  'two-bit': 'Branch predictor: 2 bits, what each mostly did'
};

/** A cycle in a stage: doing its work, waiting there, or on an instruction that was flushed. */
export interface PipelineCell {
  stage: PipelineStage;
  kind: 'run' | 'stall' | 'flushed';
  /** On an EX: the results it took by forwarding, each from a stage in this same cycle. */
  forwarded?: ForwardLink[];
  /** A stage whose result was handed to an EX below it in this cycle. */
  source?: true;
  /** On the EX of a conditional branch, where it decides: whether its predictor was right. */
  guess?: 'right' | 'wrong';
}

/** What a cell says when pointed at: the results it took, and how its branch was guessed. */
export function cellTip(cell: PipelineCell | null, m: PipelineMessages): string | undefined {
  if (!cell) return undefined;
  const parts = (cell.forwarded ?? []).map((link) => link.text);
  if (cell.guess) parts.push(m.guessTip[cell.guess]);
  return parts.length > 0 ? parts.join('; ') : undefined;
}

/** One forwarded result, as the chart draws it: a line up the column to where it came from. */
export interface ForwardLink {
  /** Rows up from the EX to the instruction that produced it; 0 when that row is not shown. */
  rows: number;
  /** The forward in words. */
  text: string;
}

export interface PipelineGridRow {
  /** Its position among all the rows, which stays the same as more instructions run. */
  key: number;
  label: string;
  text: string;
  /** Whether the label and the text are the program's own code, not a word of the panel's. */
  labelIsCode: boolean;
  textIsCode: boolean;
  flushed: boolean;
  /** The instruction that ran last. */
  newest: boolean;
  /** One per cycle shown; null where the instruction is not in the pipeline. */
  cells: (PipelineCell | null)[];
}

export interface PipelineGrid {
  /** The first row shown, among all the rows. */
  from: number;
  /** The cycle numbers of the columns. */
  cycles: number[];
  rows: PipelineGridRow[];
  /** Whether any row shown took a result by forwarding. */
  forwards: boolean;
}

/** A row's line; one run from the builder came from no line, as the history says. */
function labelOf(row: PipelineRow, m: PipelineMessages): string {
  if (row.line !== null) return formatLabel(row.line);
  return row.step === null ? '' : m.direct;
}

/**
 * The last `size` rows, as a grid with a column per cycle. A window that would open on rows a
 * jump flushed reaches back to the jump, so they are not shown without what struck them out.
 */
export function pipelineGrid(
  timing: PipelineTiming,
  size: number,
  m: PipelineMessages
): PipelineGrid {
  let start = Math.max(0, timing.rows.length - size);
  while (start > 0 && timing.rows[start].flushedBy !== null) start--;
  const shown = timing.rows.slice(start);
  if (shown.length === 0) return { from: start, cycles: [], rows: [], forwards: false };
  const first = Math.min(...shown.map((row) => row.cycles[0].cycle));
  const last = Math.max(...shown.map((row) => row.cycles[row.cycles.length - 1].cycle));
  const cycles = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  const newest = timing.instructions - 1;
  const rows = shown.map((row, index) => {
    const flushed = row.flushedBy !== null;
    const cells: (PipelineCell | null)[] = cycles.map(() => null);
    for (const { cycle, stage, stalled } of row.cycles) {
      const cell: PipelineCell = { stage, kind: flushed ? 'flushed' : stalled ? 'stall' : 'run' };
      if (stage === 'EX' && row.prediction) cell.guess = row.flushes ? 'wrong' : 'right';
      cells[cycle - first] = cell;
    }
    return {
      key: start + index,
      label: labelOf(row, m),
      text: row.text || m.pastEnd,
      labelIsCode: row.line !== null,
      textIsCode: row.text !== '',
      flushed,
      newest: row.step === newest,
      cells
    };
  });
  const forwards = markForwards(timing, shown, start, rows, m);
  return { from: start, cycles, rows, forwards };
}

/**
 * Marks each forwarded result on the rows shown: on the EX that took it, and on the stage of the
 * instruction above that had it in that cycle. Returns whether there was any.
 */
function markForwards(
  timing: PipelineTiming,
  shown: readonly PipelineRow[],
  start: number,
  rows: PipelineGridRow[],
  m: PipelineMessages
): boolean {
  let any = false;
  shown.forEach((row, index) => {
    if (row.forwards.length === 0) return;
    const column = rows[index].cells.findIndex((cell) => cell?.stage === 'EX');
    const taker = rows[index].cells[column];
    if (!taker) return;
    taker.forwarded = row.forwards.map(({ register, producer, from }) => {
      const above = producer - start;
      const source = above >= 0 ? rows[above].cells[column] : null;
      if (source) source.source = true;
      return {
        rows: source ? index - above : 0,
        text: m.forwarded(formatRegister(register), named(timing.rows[producer], m), from)
      };
    });
    any = true;
  });
  return any;
}

function named(row: PipelineRow, m: PipelineMessages): string {
  const label = labelOf(row, m);
  return label ? `${label} (${row.text})` : row.text;
}

/** Why the rows from `from` on were held up, in words: a sentence per stall and per flush. */
export function pipelineNotes(
  timing: PipelineTiming,
  from: number,
  { forwarding }: Pick<PipelineOptions, 'forwarding'>,
  m: PipelineMessages
): string[] {
  const notes: string[] = [];
  timing.rows.slice(from).forEach((row) => {
    if (row.hazard) {
      const { register, producer, load, cycles } = row.hazard;
      const source = named(timing.rows[producer], m);
      // Without forwarding a load waits for WB like everything else, not only for MEM.
      const why = load && forwarding ? m.notes.waitLoad(source) : m.notes.waitOff(source);
      notes.push(m.notes.wait(named(row, m), cycles, formatRegister(register), why));
    }
    const flush = flushNote(row, m);
    if (flush) notes.push(flush);
  });
  // Two rows can come to the same sentence: it is said once.
  return [...new Set(notes)];
}

/** What a jump or a branch cost, or what a branch guessed taken saved; nothing for the rest. */
function flushNote(row: PipelineRow, m: PipelineMessages): string | null {
  const { prediction, flushes } = row;
  const name = named(row, m);
  if (!prediction) return flushes ? m.notes.jump(name) : null;
  if (flushes) return m.notes.wrongGuess(name, prediction.guess, prediction.taken);
  return prediction.taken ? m.notes.rightGuess(name) : null;
}

/** The last row that was not flushed, found from the end without copying the rows. */
function lastKept(rows: readonly PipelineRow[]): PipelineRow | undefined {
  for (let index = rows.length - 1; index >= 0; index--) {
    if (rows[index].flushedBy === null) return rows[index];
  }
  return undefined;
}

/** Where the cycles went: one per instruction, four to fill the pipeline, and the rest lost. */
export function pipelineSummary(timing: PipelineTiming, m: PipelineMessages): string | null {
  const { instructions, cycles, stallCycles, flushCycles, branches, mispredicted } = timing;
  if (instructions === 0) return null;
  const s = m.summary;
  const parts = [s.instructions(instructions), s.fill];
  if (stallCycles > 0) parts.push(s.stalled(stallCycles));
  if (flushCycles > 0) parts.push(s.flushes(flushCycles));
  const cpi = (cycles / instructions).toFixed(2);
  const guessed = branches > 0 ? s.guessed(branches - mispredicted, branches) : '';
  // A jump or a wrong guess at the very end costs nothing yet: no instruction waits behind it.
  const last = lastKept(timing.rows);
  const pending = last?.flushes ? s.pending : '';
  return s.line(s.cycles(cycles), parts.join(' + '), cpi, guessed, pending);
}
