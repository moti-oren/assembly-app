import { computed, ref, shallowRef, watch, type Ref, type ShallowRef } from 'vue';
import { chooseEncoding, type EncodeNext } from './encodingShown';

/** What the CPU knows about its program, as a workbench gets it from `useCpu`. */
export interface ProgramState<Instruction> {
  program: Readonly<Ref<readonly Instruction[]>>;
  nextLine: Readonly<Ref<number>>;
  finished: Readonly<Ref<boolean>>;
  lastRecord: Readonly<Ref<{ line: number | null; instruction: Instruction } | null>>;
}

/** How one architecture writes an instruction as text and as machine code. */
export interface InstructionCoding<Instruction, Line> {
  format: (instruction: Instruction) => string;
  assemble: (program: readonly Instruction[]) => { lines: Line[] };
  encode: EncodeNext<Instruction, Line>;
}

/**
 * The program as text and as machine code, the instruction sitting in the builder, and the one the
 * machine code panel takes apart.
 */
export function useProgramCode<Instruction, Line>(
  cpu: ProgramState<Instruction>,
  inspectedLine: Readonly<Ref<number | null>>,
  coding: InstructionCoding<Instruction, Line>
) {
  const programLines = computed(() => cpu.program.value.map((line) => coding.format(line)));
  /** The machine code of every program line; the program itself is never run from these bytes. */
  const assembled = computed(() => coding.assemble(cpu.program.value));
  /** The complete instruction sitting in the builder, if any. */
  const draft: ShallowRef<Instruction | null> = shallowRef(null);
  /**
   * Whichever was chosen last is taken apart: a line clicked after an instruction was left in
   * the builder wins, until the builder's instruction changes again.
   */
  const lineChosenLast = ref(false);
  watch(inspectedLine, (line) => {
    lineChosenLast.value = line !== null;
  });
  watch(draft, () => {
    lineChosenLast.value = false;
  });

  const encodingShown = computed(() =>
    chooseEncoding(
      {
        program: cpu.program.value,
        lines: assembled.value.lines,
        draft: lineChosenLast.value ? null : draft.value,
        inspected: inspectedLine.value,
        next: cpu.finished.value ? null : cpu.nextLine.value,
        last: cpu.lastRecord.value
      },
      coding.encode
    )
  );

  return { programLines, assembled, draft, encodingShown };
}
