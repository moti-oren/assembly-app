import { computed } from 'vue';
import type { RegisterLink } from '@/core/registerLink';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import type { ChallengeInstruction } from '@/core/shared/challenge';
import type { CpuState } from '@/core/shared/state';
import type { InstructionGrammar } from './builderGrammar';
import type { DeviceAccess } from './deviceAccess';
import type { Predictor } from './prediction';
import type { CodePlace, LineAddress, LineCode } from './programCode';
import { useChallenge } from './useChallenge';
import type { CpuOf } from './useCpu';
import { usePrediction } from './usePrediction';
import { useProgramCode, type InstructionCoding } from './useProgramCode';
import { useStack, type StackOf } from './useStack';
import { useValueMenus, type ValueReading } from './useValueMenus';
import { useWorkbench, type WorkbenchHooks } from './useWorkbench';
import { useWorkbenchPage, type MemoryPanel } from './useWorkbenchPage';

/** What one architecture gives the workbench every CPU shares, beside its own panels. */
export interface WorkbenchKit<
  Action,
  Instruction extends ChallengeInstruction,
  State extends CpuState,
  Record extends ExecutionRecord<Instruction>,
  Line
> extends Omit<WorkbenchHooks<Instruction, Record>, 'page'> {
  /** How an instruction is written, as text and as machine code. */
  coding: InstructionCoding<Instruction, Line>;
  lineCode: (line: Line) => LineCode;
  codePlace: CodePlace;
  /** A line's address, where the CPU names lines by address. */
  lineAddress?: LineAddress;
  /** What the words of an instruction can be. */
  grammar: InstructionGrammar<Action, Instruction>;
  predictor: Predictor<Instruction, State, Record>;
  stack: StackOf<State, Record>;
  deviceAccess: DeviceAccess;
  memory: MemoryPanel;
  /** How its registers and bytes read, for the menus of the values on the page. */
  values: ValueReading;
}

/** What the workbench knows of the last instruction, beside what its CPU does. */
export interface LastRun {
  running: boolean;
  registerLink: RegisterLink | null;
  /** Why it has no control unit to show: null when it has, undefined before a run. */
  controlUnavailable: string | null | undefined;
}

/** The logic of the workbench every CPU shares, over its CPU and what its architecture gives. */
export function useCpuWorkbench<
  Action,
  Instruction extends ChallengeInstruction,
  State extends CpuState,
  Record extends ExecutionRecord<Instruction>,
  Line
>(
  cpu: CpuOf<Instruction, State, Record>,
  kit: WorkbenchKit<Action, Instruction, State, Record, Line>
) {
  const page = useWorkbenchPage(kit.memory);
  const { followBuilder, controls, ...prediction } = usePrediction(cpu, kit.predictor, {
    clearBuilder: page.clearBuilder
  });
  const challenge = useChallenge(cpu);
  const workbench = useWorkbench(controls, {
    ...kit,
    commands: () => [...(kit.commands?.() ?? []), ...challenge.commands.value],
    page
  });
  const code = useProgramCode(cpu, workbench.panels.inspectedLine, kit.coding);
  followBuilder(code.draft);

  /** What the workbench knows of the last instruction, for the architecture's own panels. */
  const ran = computed<LastRun>(() => ({
    running: controls.running.value,
    registerLink: workbench.registerLink.value,
    controlUnavailable: workbench.controlUnavailable.value
  }));
  /** Each line's machine code beside it; worked out again only when the program changes. */
  const lineCodes = computed(() => code.assembled.value.lines.map((line) => kit.lineCode(line)));

  const stack = useStack(cpu, kit.stack);

  return {
    page,
    controls,
    prediction,
    challenge,
    workbench,
    code,
    lineCodes,
    ran,
    stack,
    valueMenu: useValueMenus(cpu, kit.values, stack)
  };
}
