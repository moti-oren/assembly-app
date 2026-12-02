import { computed, nextTick, onDeactivated, ref, watch } from 'vue';
import { hasCircuit, type AluLink } from '@/core/aluLink';
import { hasNumbers, type NumberLink } from '@/core/numberLink';
import { hasRegisters, type RegisterLink } from '@/core/registerLink';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import type { ProgramInstruction } from '@/core/shared/program';
import type { PaletteCommand } from './paletteCommand';
import { isArchitectureId } from './architectures';
import { useCommands, type PageActions } from './useCommands';
import { useCpuAnalytics } from './useCpuAnalytics';
import type { CpuControls } from './useCpu';
import { useCpuReset } from './useCpuReset';
import { usePanelColumns } from './usePanelOrder';
import { usePanels, type UsesDevices } from './usePanels';
import { useOpenProgram } from './useOpenProgram';
import { usePreferences } from './usePreferences';
import { useSidebarLayout } from './useSidebarLayout';
import { useCpuTab } from './useCpuTab';
import { useCpuStartPage } from './useStartPage';
import { useSoundEffects, type SoundOf } from './useSoundEffects';
import { useTopic } from './useTopic';
import { useTransportKeys } from './useTransportKeys';
import { useWorkbenchView } from './useWorkbenchView';

/** What the page asks of the panels a workbench shows; they own the elements these act on. */
export type WorkbenchPage = Omit<
  PageActions,
  | 'askClearProgram'
  | 'openExample'
  | 'askReset'
  | 'runAgain'
  | 'hasCircuit'
  | 'hasNumbers'
  | 'hasRegisters'
  | 'hasControl'
> & {
  /** Folds the builder's choices away, so the program below it stays in view. */
  foldBuilder: () => void;
  /** Empties the builder, after the instruction it held was run for it. */
  clearBuilder: () => void;
};

/** What a workbench tells the shared logic about its architecture. */
export interface WorkbenchHooks<Instruction, Record extends ExecutionRecord> {
  usesDevices: UsesDevices<Instruction, Record>;
  soundOf: SoundOf<Record>;
  page: WorkbenchPage;
  /** The circuit of gates behind an executed instruction, for the link into the logic topic. */
  aluLink: (record: Record) => AluLink;
  /** An executed instruction as arithmetic on numbers, for the link into the number topic. */
  numberLink: (record: Record) => NumberLink;
  /** The registers an executed instruction wrote, for the link into the storage topic. */
  registerLink: (record: Record, after: Record['before'] | null) => RegisterLink;
  /**
   * Why the control topic has nothing to show for an executed instruction, or null when it has.
   * Asked on every step, so it must not work the control unit out.
   */
  controlUnavailable: (record: Record) => string | null;
  /** The switches of the architecture's own stage; changing one leaves the start page. */
  stage?: () => readonly unknown[];
  /** Palette commands for the architecture's own panels, labelled for the current state. */
  commands?: () => PaletteCommand[];
}

/**
 * Everything around the panels that works the same for every architecture: which panels are
 * shown and in what order, the command palette, the confirmations, the sounds, and what is
 * counted.
 */
export function useWorkbench<
  Instruction extends ProgramInstruction,
  Record extends ExecutionRecord
>(cpu: CpuControls<Instruction, Record>, hooks: WorkbenchHooks<Instruction, Record>) {
  useSoundEffects(cpu, hooks.soundOf);
  useCpuAnalytics(cpu);
  const panels = usePanels(cpu, hooks.usesDevices);
  const columns = usePanelColumns(panels, () => cpu.program.value.length);
  const sidebar = useSidebarLayout();
  const { show } = useWorkbenchView();
  const { showCpuSidebar, showCpuStage } = useTopic();
  const paletteOpen = ref(false);
  const examplesOpen = ref(false);
  /** True while the user is asked to confirm clearing the program. */
  const clearAsked = ref(false);
  const { resetAsked, historyLength, askReset, runAgain, confirmReset } = useCpuReset(cpu);
  useTransportKeys(cpu, runAgain);

  /** Where the last instruction leads in the logic topic; null before anything has run. */
  const aluLink = computed(() => {
    const record = cpu.lastRecord.value;
    return record && hooks.aluLink(record);
  });
  /** Where it leads in the number topic. */
  const numberLink = computed(() => {
    const record = cpu.lastRecord.value;
    return record && hooks.numberLink(record);
  });
  /** Where it leads in the storage topic. */
  const registerLink = computed(() => {
    const record = cpu.lastRecord.value;
    return record && hooks.registerLink(record, cpu.lastAfter.value);
  });

  /** Why the control topic has nothing to show for it: null when it has, undefined before a run. */
  const controlUnavailable = computed(() => {
    const record = cpu.lastRecord.value;
    return record ? hooks.controlUnavailable(record) : undefined;
  });

  // A change to how the stage is drawn is there to be seen. Which panels it has is not among them:
  // the bar's switches are set over the start page too, for the tabs opened after.
  const { cpuView, registerBits } = usePreferences();
  const { startShown, leaveStart } = useCpuStartPage(cpu.program, () => [
    cpuView.value,
    registerBits.value,
    ...(hooks.stage?.() ?? [])
  ]);

  // A panel of the stage asked for is there to be seen, also with the CPU's section folded; the
  // devices a program opened by itself are not asked for.
  watch(
    [
      panels.devicesShown,
      // As one value: the architecture's switches come as a list, made anew each time.
      () =>
        JSON.stringify([
          panels.stackShown.value,
          cpuView.value,
          registerBits.value,
          hooks.stage?.()
        ])
    ],
    ([devices, rest], [devicesBefore, restBefore]) => {
      const byProgram = devices && !devicesBefore && panels.devicesByProgram.value;
      if (!byProgram || rest !== restBefore) showCpuStage();
    }
  );

  // A run left going would keep stepping out of sight, a run that asks for guesses among them.
  onDeactivated(() => cpu.pause());
  // Picking an example opens another page before the menu can say it closed, and this one, kept
  // alive, would come back with the menu open.
  onDeactivated(() => {
    examplesOpen.value = false;
  });

  const openProgram = useOpenProgram();
  /** Opens an example of this CPU, in a tab of its own. */
  function openExample(index: number): void {
    if (isArchitectureId(cpu.architecture.id)) openProgram.openExample(cpu.architecture.id, index);
  }

  /**
   * A builder out of sight or collapsed is brought back first; its input can only take focus
   * once it is drawn.
   */
  function focusBuilder(): void {
    showCpuSidebar();
    show('code');
    sidebar.expand('builder');
    void nextTick(hooks.page.focusBuilder);
  }

  /** On a phone the memory is a view of its own, and the start page may still be over it. */
  function inMemory(action: () => void): void {
    leaveStart();
    showCpuStage();
    show('memory');
    void nextTick(action);
  }

  const commands = useCommands(
    cpu,
    panels,
    {
      ...hooks.page,
      hasCircuit: () => aluLink.value !== null && hasCircuit(aluLink.value),
      hasNumbers: () => numberLink.value !== null && hasNumbers(numberLink.value),
      hasRegisters: () => registerLink.value !== null && hasRegisters(registerLink.value),
      hasControl: () => controlUnavailable.value === null,
      focusBuilder,
      openExample,
      showStackTop: () => inMemory(hooks.page.showStackTop),
      showLastAccess: () => inMemory(hooks.page.showLastAccess),
      showMemoryPlace: (label) => inMemory(() => hooks.page.showMemoryPlace(label)),
      askClearProgram: () => {
        clearAsked.value = true;
      },
      askReset,
      runAgain
    },
    hooks.commands,
    columns.leftKeys
  );

  // Stepping the program folds the builder's choices, so the line at IP stays in view below it.
  watch([() => cpu.history.value.length, () => cpu.pending.value?.phase], () => {
    const fromProgram = cpu.pending.value !== null || (cpu.lastRecord.value?.line ?? null) !== null;
    if (fromProgram) hooks.page.foldBuilder();
  });

  // So does opening the history: its list needs the room the choices take.
  watch(panels.historyShown, (shown) => {
    if (shown) hooks.page.foldBuilder();
  });

  // A panel of the sidebar opened from the palette is there to be seen, over a topic's sidebar.
  watch([panels.historyShown, panels.bytesShown], ([history, bytes], [hadHistory, hadBytes]) => {
    if ((history && !hadHistory) || (bytes && !hadBytes)) showCpuSidebar();
  });

  // Editing a line happens in the builder, which may be collapsed or, on a phone, out of sight.
  watch(cpu.editing, (editing) => {
    if (!editing) return;
    showCpuSidebar();
    show('code');
    sidebar.expand('builder');
  });

  /** Clears the program once its dialog said yes; the focus goes to the builder, to write anew. */
  function clearProgram(): void {
    cpu.clearProgram();
    focusBuilder();
  }

  return {
    panels,
    commands,
    aluLink,
    registerLink,
    controlUnavailable,
    columns,
    paletteOpen,
    examplesOpen,
    clearAsked,
    resetAsked,
    historyLength,
    askReset,
    runAgain,
    confirmReset,
    clearProgram,
    focusBuilder,
    tabName: useCpuTab(cpu.program).tabName,
    startShown,
    leaveStart,
    openExample
  };
}
