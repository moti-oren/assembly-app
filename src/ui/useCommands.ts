import { computed, type ComputedRef, type Ref } from 'vue';
import { PHONE_VIEW_LABELS, PHONE_VIEWS } from './layoutMode';
import type { PaletteCommand } from './paletteCommand';
import { isApple } from './platform';
import { programLineCommands } from './programLineCommands';
import { RUN_SPEED_NAMES, SPEED_LABELS } from './runSpeeds';
import { transportKeys } from './transportKeys';
import { useAppCommands } from './useAppCommands';
import type { CpuControls } from './useCpu';
import { PANEL_LABELS } from './usePanelOrder';
import { useChallenges } from './useChallenges';
import { useComparison } from './useComparison';
import type { Panels } from './usePanels';
import { useShare } from './useShare';
import { CPU_VIEW_LABELS, usePreferences } from './usePreferences';
import type { SidebarKey } from './sidebarLayout';
import { useLayoutMode } from './useLayoutMode';
import { useLayoutReset } from './useLayoutReset';
import { useSidebarLayout } from './useSidebarLayout';
import { useStartPage } from './useStartPage';
import { useTopic } from './useTopic';
import { useWorkbenchView } from './useWorkbenchView';

/** What the palette asks of components on the page, which own the state these act on. */
export interface PageActions {
  focusBuilder: () => void;
  /** Opens an example in a tab of its own. */
  openExample: (index: number) => void;
  /** Opens the confirmation; clearing cannot be undone. */
  askClearProgram: () => void;
  /** Resets, asking first when the history would be lost. */
  askReset: () => void;
  /** Resets and runs the program from its first line, asking first as a reset does. */
  runAgain: () => void;
  showStackTop: () => void;
  showLastAccess: () => void;
  /** The places the memory panel jumps to, other than the stack, by their labels. */
  memoryPlaces: () => readonly string[];
  /** Jumps the memory panel to one of `memoryPlaces` and brings it into view. */
  showMemoryPlace: (label: string) => void;
  /** Whether the last instruction read or wrote memory, so there is an access to show. */
  hasLastAccess: () => boolean;
  /** Whether the last instruction has a circuit of gates to show in the logic topic. */
  hasCircuit: () => boolean;
  /** Whether the last instruction can be shown as arithmetic in the number topic. */
  hasNumbers: () => boolean;
  /** Whether the last instruction wrote a register to show in the storage topic. */
  hasRegisters: () => boolean;
  /** Whether the last instruction has a control unit to show in the control topic. */
  hasControl: () => boolean;
}

/**
 * Everything the command palette offers, labelled for the current state. `extra` adds the
 * commands of one architecture's own panels; `sidebarKeys` are the sidebar panels on show.
 */
export function useCommands(
  cpu: CpuControls,
  panels: Panels,
  page: PageActions,
  extra: () => PaletteCommand[] = () => [],
  sidebarKeys?: Ref<readonly SidebarKey[]>
): ComputedRef<PaletteCommand[]> {
  const { cpuView } = usePreferences();
  const app = useAppCommands();
  const { showCircuit, showNumbers, showStorage, showControl } = useTopic();
  const layout = useLayoutReset();
  const sidebar = useSidebarLayout();
  const comparison = useComparison();
  const challenges = useChallenges();
  const share = useShare();
  const mode = useLayoutMode();
  const { view, drawerOpen } = useWorkbenchView();
  const startPage = useStartPage();
  const { history, program, insertAt, future, finished, speed, running, nextLine } = cpu;
  const { historyShown, bytesShown, devicesShown, stackShown, challengeShown } = panels;
  const hasLastAccess = computed(page.hasLastAccess);
  const hasCircuit = computed(page.hasCircuit);
  const hasNumbers = computed(page.hasNumbers);
  const hasRegisters = computed(page.hasRegisters);
  const hasControl = computed(page.hasControl);
  const keys = transportKeys(isApple);

  return computed<PaletteCommand[]>(() => [
    {
      group: 'Program',
      label: 'Write an instruction',
      moves: 'focus',
      menus: ['program'],
      run: page.focusBuilder
    },
    {
      group: 'Program',
      label: 'Step one line',
      keys: keys.step,
      disabled: finished.value,
      menus: ['page'],
      run: cpu.stepProgram
    },
    {
      group: 'Program',
      label: 'Step one phase (fetch, decode, execute)',
      disabled: finished.value,
      run: cpu.stepPhase
    },
    running.value
      ? { group: 'Program', label: 'Pause', keys: keys.run, menus: ['page'], run: cpu.pause }
      : finished.value && program.value.length > 0
        ? // A dialog may ask first; the palette must not take focus back from it.
          {
            group: 'Program',
            label: 'Run the program again',
            keys: keys.run,
            moves: 'focus',
            menus: ['page'],
            run: page.runAgain
          }
        : {
            group: 'Program',
            label: 'Run the program',
            keys: keys.run,
            disabled: finished.value,
            menus: ['page'],
            run: cpu.runProgram
          },
    ...programLineCommands({
      nextLine: nextLine.value,
      length: program.value.length,
      locked: cpu.lockedLines.value,
      insertAt: insertAt.value,
      finished: finished.value,
      edit: cpu.editLine,
      remove: cpu.removeProgramLine,
      move: cpu.moveProgramLine,
      insertBefore: (index) => {
        insertAt.value = index;
      }
    }),
    {
      group: 'Program',
      label: 'Share this program…',
      disabled: program.value.length === 0,
      moves: 'focus',
      menus: ['program'],
      run: () => {
        share.open.value = true;
      }
    },
    {
      group: 'Program',
      label: bytesShown.value ? 'Hide the machine code' : 'Show the machine code',
      menus: ['program', 'encoding'],
      run: () => {
        bytesShown.value = !bytesShown.value;
      }
    },
    {
      group: 'Program',
      label: 'Clear the program…',
      disabled: program.value.length === 0,
      // The dialog takes focus; the palette must not take it back as it closes.
      moves: 'focus',
      menus: ['program'],
      run: page.askClearProgram
    },
    {
      group: 'History',
      label: 'Undo',
      keys: keys.undo,
      disabled: history.value.length === 0,
      menus: ['page', 'history'],
      run: cpu.undoLast
    },
    {
      group: 'History',
      label: 'Redo',
      keys: keys.redo,
      disabled: future.value.length === 0,
      menus: ['page', 'history'],
      run: cpu.redo
    },
    {
      group: 'History',
      label: 'Go back to the start',
      disabled: history.value.length === 0,
      menus: ['history'],
      run: () => cpu.seek(0)
    },
    {
      group: 'History',
      label: 'Go to the latest instruction',
      disabled: future.value.length === 0,
      menus: ['history'],
      run: () => cpu.seek(history.value.length + future.value.length)
    },
    {
      group: 'History',
      label: historyShown.value ? 'Hide the history list' : 'Show the history list',
      menus: ['history'],
      run: () => {
        historyShown.value = !historyShown.value;
      }
    },
    ...(startPage.shown.value
      ? [
          // The stage takes the focus; the palette must not take it back as it closes.
          { group: 'CPU', label: 'Show the CPU', moves: 'focus' as const, run: startPage.showCpu }
        ]
      : []),
    { group: 'CPU', label: 'Reset the CPU and clear the history', run: page.askReset },
    {
      group: 'CPU',
      label: 'Show the top of the stack in memory',
      moves: 'scroll',
      menus: ['memory', 'stack'],
      run: page.showStackTop
    },
    {
      group: 'CPU',
      label: 'Show the last memory access',
      disabled: !hasLastAccess.value,
      moves: 'scroll',
      menus: ['memory'],
      run: page.showLastAccess
    },
    ...page.memoryPlaces().map((label) => ({
      group: 'CPU',
      label: `Show the ${label.toLowerCase()} in memory`,
      moves: 'scroll' as const,
      run: () => page.showMemoryPlace(label)
    })),
    {
      group: 'CPU',
      label: 'Show the gates behind the last operation',
      disabled: !hasCircuit.value,
      // The logic topic's page takes focus; the palette must not take it back as it closes.
      moves: 'focus',
      menus: ['flags'],
      run: () => showCircuit()
    },
    {
      group: 'CPU',
      label: 'Show the last operation as numbers',
      disabled: !hasNumbers.value,
      moves: 'focus',
      menus: ['flags'],
      run: () => showNumbers()
    },
    {
      group: 'CPU',
      label: 'Show how the last register written is kept',
      disabled: !hasRegisters.value,
      moves: 'focus',
      run: () => showStorage()
    },
    {
      group: 'CPU',
      label: 'Show how the last instruction was decoded',
      disabled: !hasControl.value,
      moves: 'focus',
      menus: ['encoding'],
      run: () => showControl()
    },
    {
      group: 'CPU',
      label: stackShown.value ? 'Hide the stack' : 'Show the stack',
      menus: ['stack'],
      run: () => {
        stackShown.value = !stackShown.value;
      }
    },
    ...extra(),
    {
      group: 'Devices',
      label: devicesShown.value ? 'Hide the I/O devices' : 'Show the I/O devices',
      run: () => {
        devicesShown.value = !devicesShown.value;
      }
    },
    ...RUN_SPEED_NAMES.map((name) => ({
      group: 'Run speed',
      label: SPEED_LABELS[name],
      keywords: 'speed fast slow run',
      current: speed.value === name,
      run: () => {
        speed.value = name;
      }
    })),
    {
      group: 'CPU',
      label: 'Compare the CPUs on the same task…',
      // The dialog takes focus; the palette must not take it back as it closes.
      moves: 'focus',
      run: () => {
        comparison.open.value = true;
      }
    },
    {
      group: 'Program',
      label: 'Open the challenges…',
      // The dialog takes focus; the palette must not take it back as it closes.
      moves: 'focus',
      run: () => {
        challenges.open.value = true;
      }
    },
    {
      group: 'Program',
      label: 'Leave the challenge',
      disabled: !challengeShown.value,
      run: () => {
        challengeShown.value = false;
      }
    },
    ...cpu.architecture.examples.map((example, index) => ({
      group: 'Examples',
      label: `Load "${example.name}"`,
      run: () => page.openExample(index)
    })),
    {
      group: 'Preferences',
      label: cpuView.value === 'diagram' ? CPU_VIEW_LABELS.table : CPU_VIEW_LABELS.diagram,
      run: () => {
        cpuView.value = cpuView.value === 'diagram' ? 'table' : 'diagram';
      }
    },
    ...app.value,
    // What a narrow screen keeps out of sight: a phone's other views, a tablet's drawer.
    ...(mode.value === 'phone'
      ? PHONE_VIEWS.filter((each) => each !== view.value).map((each) => ({
          group: 'View',
          label: `Show the ${PHONE_VIEW_LABELS[each]} view`,
          run: () => {
            view.value = each;
          }
        }))
      : []),
    ...(mode.value === 'tablet'
      ? [
          {
            group: 'View',
            label: drawerOpen.value ? 'Hide the code drawer' : 'Show the code drawer',
            run: () => {
              drawerOpen.value = !drawerOpen.value;
            }
          }
        ]
      : []),
    ...(sidebarKeys?.value ?? []).map((key) => ({
      group: 'Sidebar',
      label: `${sidebar.isCollapsed(key) ? 'Expand' : 'Collapse'} the ${PANEL_LABELS[key]} panel`,
      run: () => sidebar.toggle(key)
    })),
    {
      group: 'Preferences',
      label: 'Reset the card order and sizes',
      disabled: layout.isDefault.value,
      run: layout.reset
    }
  ]);
}
