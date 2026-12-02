import { computed, type ComputedRef } from 'vue';
import { inMenu, type PaletteCommand } from './paletteCommand';
import { pcClockAction } from './controlView';
import { CLOCK_ACTION } from './storageView';
import { useOpenRiscvTab } from './useOpenRiscvTab';
import type { ControlLens } from './useControlLens';

/** What the palette asks of the control topic's page. */
interface ControlPageActions {
  /** Puts the keyboard in the box the word is typed in. */
  focusWord: () => void;
  /** Brings the program counter in sight, with its clock. */
  revealPc: () => void;
}

/** The palette commands of the control topic's own, labelled for the current state. */
export function useControlCommands(
  lens: ControlLens,
  page: ControlPageActions
): ComputedRef<PaletteCommand[]> {
  const riscv = useOpenRiscvTab();

  return computed<PaletteCommand[]>(() => {
    const phase = lens.phase.value;
    const counted = lens.pc.value !== null;
    return [
      ...inMenu('controlUnit', [
        {
          group: 'Control unit',
          label: 'Type an instruction word',
          moves: 'focus',
          run: page.focusWord
        },
        {
          group: 'Control unit',
          label: lens.fromCpu.value ? 'Put back the CPU’s word' : 'Put back the starting word',
          disabled: !lens.isEdited.value,
          keywords: 'reset undo',
          run: lens.restore
        },
        {
          group: 'Control unit',
          label: 'Mend every control line',
          disabled: !lens.anyBroken.value,
          run: lens.repairLines
        }
      ]),
      ...(riscv.offered.value
        ? [
            {
              group: 'Control unit',
              label: 'Open a RISC-V tab',
              // The tab takes the focus; the palette must not take it back as it closes.
              moves: 'focus' as const,
              run: riscv.openRiscvTab
            }
          ]
        : []),
      ...inMenu('programCounter', [
        {
          group: 'Program counter',
          label: CLOCK_ACTION[phase],
          // Once PC holds its new address the cycle is done; the next instruction is a step away.
          disabled: !counted || pcClockAction(phase, null, false).kind !== 'clock',
          moves: 'scroll',
          run: () => {
            lens.clock();
            page.revealPc();
          }
        },
        {
          group: 'Program counter',
          label: 'Rewind the clock',
          disabled: !counted || phase === 'before',
          moves: 'scroll',
          run: () => {
            lens.rewind();
            page.revealPc();
          }
        }
      ])
    ];
  });
}
