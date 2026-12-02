import { computed, type ComputedRef } from 'vue';
import { FREE_OPERATIONS, WIDTHS } from './logicView';
import { inMenu, type PaletteCommand } from './paletteCommand';
import type { LogicLens } from './useLogicLens';

/** The palette commands of the logic topic's own, labelled for the current state. */
export function useLogicCommands(lens: LogicLens): ComputedRef<PaletteCommand[]> {
  return computed(() => circuitCommands(lens));
}

function circuitCommands(lens: LogicLens): PaletteCommand[] {
  const width = lens.request.value.width;
  return [
    ...inMenu('circuit', [
      {
        group: 'Circuit',
        label: lens.fromCpu.value ? 'Put back the CPU’s values' : 'Put back the starting values',
        disabled: !lens.isEdited.value,
        keywords: 'reset undo',
        run: lens.restore
      }
    ]),
    ...FREE_OPERATIONS.map((choice) => ({
      group: 'Circuit',
      label: `Try the circuit: ${choice.label}`,
      disabled: lens.operation.value === choice.id,
      run: () => lens.pick(choice.id)
    })),
    ...WIDTHS.map((each) => ({
      group: 'Circuit',
      label: `Make the circuit ${each} bits wide`,
      disabled: width === each,
      run: () => lens.setWidth(each)
    })),
    {
      group: 'Circuit',
      label: lens.nandShown.value
        ? 'Hide the NAND gates of the gate picked'
        : 'Show the gate picked as NAND gates',
      disabled: lens.chosenGate.value === null,
      menus: ['gates'],
      run: lens.toggleNand
    },
    // Pressed again and again while watching the adder: its menu has them all.
    ...inMenu('circuit', timeCommands(lens)),
    ...faultCommands(lens)
  ];
}

/** The commands of the adder's gate delays; a circuit that is not the adder has none. */
function timeCommands(lens: LogicLens): PaletteCommand[] {
  const { time } = lens;
  if (!time.available.value) return [];
  const group = 'Gate delays';
  const longest = { group, label: 'Try the longest carry', run: lens.tryLongestCarry };
  if (!time.on.value) return [{ group, label: 'Slow down time', run: time.toggle }, longest];
  return [
    { group, label: 'Back to full speed', run: time.toggle },
    {
      group,
      label: time.playing.value ? 'Pause the gate delays' : 'Play the gate delays',
      disabled: time.last.value === 0,
      run: time.playing.value ? time.pause : time.play
    },
    { group, label: 'Step one gate delay', disabled: time.settled.value, run: time.stepOn },
    {
      group,
      label: 'Step back one gate delay',
      disabled: time.step.value === 0,
      run: time.stepBack
    },
    {
      group,
      label: 'Rewind to the moment the inputs changed',
      disabled: time.step.value === 0,
      run: time.rewind
    },
    longest
  ];
}

/** Breaking and mending the gate picked in the drawing of one bit. */
function faultCommands(lens: LogicLens): PaletteCommand[] {
  const group = 'Faults';
  const gate = lens.chosenGate.value;
  const repairAll = {
    group,
    label: 'Repair every gate',
    disabled: lens.faultCount.value === 0,
    menus: ['gates'],
    run: lens.repairAll
  } satisfies PaletteCommand;
  if (!gate) return [repairAll];
  const stuck = lens.faults.value[gate.id];
  const name = `${gate.kind.toUpperCase()} gate picked`;
  return [
    {
      group,
      label: `Break the ${name}: stuck at 0`,
      disabled: stuck === 0,
      run: () => lens.stickGate(gate.id, 0)
    },
    {
      group,
      label: `Break the ${name}: stuck at 1`,
      disabled: stuck === 1,
      run: () => lens.stickGate(gate.id, 1)
    },
    {
      group,
      label: `Repair the ${name}`,
      disabled: stuck === undefined,
      run: () => lens.repairGate(gate.id)
    },
    repairAll
  ];
}
