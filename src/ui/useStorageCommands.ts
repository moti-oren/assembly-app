import { computed, type ComputedRef } from 'vue';
import type { CpuMoment } from './cpuMoment';
import { WIDTHS } from './logicView';
import { momentCommands, type TopicPageActions } from './momentCommands';
import type { PaletteCommand } from './paletteCommand';
import { SEQUENCE_INPUT, sequenceLabel, SEQUENCES } from './storageSequence';
import { PULSE_WIRE } from './storageTiming';
import { CELL_INPUTS, CELLS, CLOCK_ACTION } from './storageView';
import { useAppCommands } from './useAppCommands';
import type { StorageFile } from './useStorageFile';
import type { StorageLens } from './useStorageLens';
import type { StorageSequence } from './useStorageSequence';

/** The circuits of the storage topic's stage. */
export type StorageCircuit = 'register' | 'cell' | 'file' | 'sequence';

/** What the palette asks of the storage topic's page. */
interface StoragePageActions extends TopicPageActions {
  /** Brings a circuit in sight: a command that works it is seen to do something. */
  reveal: (circuit: StorageCircuit) => void;
}

function registerCommands(lens: StorageLens): PaletteCommand[] {
  const phase = lens.phase.value;
  return [
    { group: 'Register', label: CLOCK_ACTION[phase], run: lens.clock },
    {
      group: 'Register',
      label: 'Rewind the clock',
      disabled: phase === 'before',
      run: lens.rewind
    },
    {
      group: 'Register',
      label: lens.fromCpu.value ? 'Put back the CPU’s values' : 'Put back the starting values',
      disabled: !lens.isEdited.value,
      keywords: 'reset undo',
      run: lens.restore
    },
    ...WIDTHS.map((each) => ({
      group: 'Register',
      label: `Make the register ${each} bits wide`,
      disabled: lens.request.value.width === each,
      run: () => lens.setWidth(each)
    }))
  ];
}

function cellCommands({ cell }: StorageLens): PaletteCommand[] {
  const free = cell.free.value;
  const pulsed = free ? PULSE_WIRE[free] : undefined;
  return [
    ...CELLS.map((choice) => ({
      group: 'Memory cell',
      label: `Show the gates of: ${choice.label}`,
      disabled: cell.cell.value === choice.id,
      run: () => cell.pick(choice.id)
    })),
    ...(free
      ? CELL_INPUTS[free].map((input) => ({
          group: 'Memory cell',
          label: `Set the cell’s ${input.label} to ${cell.inputs.value[input.signal] ? 0 : 1}`,
          run: () => cell.flipInput(input.signal)
        }))
      : []),
    ...(cell.bothHeld.value
      ? [{ group: 'Memory cell', label: 'Let go of S and R at once', run: cell.releaseAll }]
      : []),
    ...(pulsed
      ? [
          {
            group: 'Memory cell',
            label: `Pulse ${pulsed.label}`,
            run: () => cell.pulse(pulsed.signal)
          }
        ]
      : []),
    {
      group: 'Memory cell',
      label: 'Clear the timing diagram',
      disabled: cell.trace.value.length < 2,
      run: cell.clearTrace
    }
  ];
}

function fileCommands(file: StorageFile): PaletteCommand[] {
  const phase = file.phase.value;
  return [
    {
      group: 'Register file',
      label: `${CLOCK_ACTION[phase]} of the register file`,
      run: file.clock
    },
    {
      group: 'Register file',
      label: 'Rewind the register file’s clock',
      disabled: phase === 'before',
      run: file.rewind
    },
    {
      group: 'Register file',
      label: file.request.value.write
        ? 'Turn the register file’s write line off'
        : 'Turn the register file’s write line on',
      run: file.flipWrite
    },
    {
      group: 'Register file',
      label: file.fromCpu.value
        ? 'Put back the CPU’s address in the register file'
        : 'Put back the starting address in the register file',
      disabled: !file.isEdited.value,
      keywords: 'reset undo',
      run: file.restore
    }
  ];
}

function sequenceCommands(sequence: StorageSequence): PaletteCommand[] {
  const group = 'Counter and shift register';
  const kind = sequence.kind.value;
  const name = sequenceLabel(kind).toLowerCase();
  const input = SEQUENCE_INPUT[kind];
  return [
    ...SEQUENCES.map((choice) => ({
      group,
      label: `Show the ${choice.label.toLowerCase()}`,
      disabled: kind === choice.id,
      run: () => sequence.pick(choice.id)
    })),
    { group, label: `Pulse the clock of the ${name}`, run: sequence.pulse },
    {
      group,
      label: `Set ${input.label} of the ${name} to ${sequence.inputs.value[input.signal] ? 0 : 1}`,
      run: sequence.flipInput
    },
    {
      group,
      label: `Clear the ${name}`,
      disabled: sequence.trace.value.length < 2,
      run: sequence.reset
    }
  ];
}

/** Everything the command palette offers in the storage topic, labelled for the current state. */
export function useStorageCommands(
  lens: StorageLens,
  file: StorageFile,
  sequence: StorageSequence,
  moment: () => CpuMoment<unknown>,
  page: StoragePageActions
): ComputedRef<PaletteCommand[]> {
  const app = useAppCommands();
  const on = (circuit: StorageCircuit, commands: PaletteCommand[]): PaletteCommand[] =>
    commands.map((command) => ({
      ...command,
      moves: 'scroll',
      run: () => {
        command.run();
        page.reveal(circuit);
      }
    }));

  return computed<PaletteCommand[]>(() => [
    ...momentCommands(moment(), page),
    ...on('register', registerCommands(lens)),
    ...on('cell', cellCommands(lens)),
    ...on('file', fileCommands(file)),
    ...on('sequence', sequenceCommands(sequence)),
    ...app.value
  ]);
}
