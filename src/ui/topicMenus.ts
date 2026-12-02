import type { Bit } from '@/core/logic/gates';
import type { MenuContent } from './contextMenu';
import type { PaletteCommand } from './paletteCommand';

/**
 * The context menus of what is pressed on a topic's stage: a bit of a row, a gate, a control
 * line, a register of the file. Each does what pressing it does, and what its own switches do.
 */

/** Copies a text to the clipboard, said as `what`. */
type Copy = (text: string, what: string) => void;

/** A row of bits as its menu sees it, and the bit that was clicked in it, if one was. */
export interface MenuBitRow {
  /** What the row holds: `A`, `the sum`. */
  name: string;
  /** Its bits, bit 0 first. */
  bits: readonly Bit[];
  /** How its bits are pressed: as switches, only the lowest, picked, or not at all. */
  mode: 'flip' | 'lowest' | 'choose' | 'static';
  bit: number | null;
  /** The bit picked, in a row whose bits are picked. */
  chosen: number | null;
}

/** A row's menu: flipping or picking the bit clicked, as pressing it does, and copying the row. */
export function bitRowMenu(
  row: MenuBitRow,
  actions: { flip: (bit: number) => void; choose: (bit: number) => void; copy: Copy }
): MenuContent {
  const { name, bits, mode, bit, chosen } = row;
  const flips = bit !== null && (mode === 'flip' || (mode === 'lowest' && bit === 0));
  const press: PaletteCommand[] = [];
  if (bit !== null && flips) {
    press.push({
      group: 'Bit',
      label: `Flip bit ${bit} to ${bits[bit] ? 0 : 1}`,
      run: () => actions.flip(bit)
    });
  } else if (bit !== null && mode === 'choose') {
    press.push({
      group: 'Bit',
      label: `Pick bit ${bit}`,
      disabled: chosen === bit,
      run: () => actions.choose(bit)
    });
  }
  const binary = [...bits].reverse().join('');
  return {
    label: `${name.charAt(0).toUpperCase()}${name.slice(1)}, bit by bit`,
    commands: [
      ...press,
      {
        group: 'Copy',
        label: 'Copy as binary',
        run: () => actions.copy(binary, `${name} as binary`)
      }
    ]
  };
}

/** A gate of the drawing of one bit as its menu sees it. */
export interface MenuGate {
  /** What kind of gate it is (`xor`), and what it does in the circuit. */
  kind: string;
  name: string;
  /** What it is stuck at, when it is broken. */
  stuck: Bit | null;
  /** Whether it is the gate picked, whose truth table and switches are on show. */
  chosen: boolean;
  /** Whether the gate picked is drawn as NAND gates. */
  nandShown: boolean;
}

/** A gate's menu: picking it, breaking and mending it, and drawing it as NAND gates. */
export function gateMenu(
  gate: MenuGate,
  actions: {
    choose: () => void;
    stick: (value: Bit) => void;
    repair: () => void;
    toggleNand: () => void;
  }
): MenuContent {
  const { kind, name, stuck, chosen, nandShown } = gate;
  const shown = chosen && nandShown;
  return {
    label: `${kind.toUpperCase()} gate: ${name}`,
    commands: [
      { group: 'Gate', label: 'Pick this gate', disabled: chosen, run: actions.choose },
      {
        group: 'Gate',
        label: shown ? 'Hide its NAND gates' : 'Show it as NAND gates',
        run: () => {
          // NAND gates are drawn for the gate picked.
          if (!chosen) actions.choose();
          actions.toggleNand();
        }
      },
      ...([0, 1] as const).map((value) => ({
        group: 'Fault',
        label: `Break it: stuck at ${value}`,
        disabled: stuck === value,
        run: () => actions.stick(value)
      })),
      { group: 'Fault', label: 'Repair it', disabled: stuck === null, run: actions.repair }
    ],
    // The section's commands are on the gate picked: this menu is about the gate clicked.
    then: null
  };
}

/** A control line as its menu sees it. */
export interface MenuControlLine {
  label: string;
  stuck: Bit | null;
  picked: boolean;
  /** The topic that shows what it switches, by the name of its button; null when none does. */
  link: string | null;
  /** Whether that topic can show it: only for the word the CPU ran. */
  canOpen: boolean;
}

/** A control line's menu: picking it, breaking and mending it, and what it switches. */
export function controlLineMenu(
  line: MenuControlLine,
  actions: {
    pick: () => void;
    stick: (value: Bit) => void;
    repair: () => void;
    open: () => void;
  }
): MenuContent {
  const { label, stuck, picked, link, canOpen } = line;
  const open: PaletteCommand[] = link
    ? [
        {
          group: 'Topic',
          label: `${link}: show what it switches`,
          disabled: !canOpen,
          // The other topic takes the focus; the menu must not take it back as it closes.
          moves: 'focus',
          run: actions.open
        }
      ]
    : [];
  return {
    label: `Control line ${label}`,
    commands: [
      { group: 'Line', label: 'Pick this line', disabled: picked, run: actions.pick },
      ...([0, 1] as const).map((value) => ({
        group: 'Fault',
        label: `Break it: stuck at ${value}`,
        disabled: stuck === value,
        run: () => actions.stick(value)
      })),
      { group: 'Fault', label: 'Mend it', disabled: stuck === null, run: actions.repair },
      ...open
    ]
  };
}

/** A register of the register file as its menu sees it. */
export interface MenuFileRow {
  name: string;
  value: string;
  /** Wired to 0, with no flip-flops to show: RISC-V's x0. */
  wired: boolean;
}

/** A register's menu in the file: showing its flip-flops above, as pressing it does, and its value. */
export function fileRowMenu(
  row: MenuFileRow,
  actions: { show: () => void; copy: Copy }
): MenuContent {
  return {
    label: `Register ${row.name}`,
    commands: [
      {
        group: 'Register',
        label: row.wired
          ? 'Show its flip-flops: it has none, it is wired to 0'
          : 'Show its flip-flops',
        disabled: row.wired,
        run: actions.show
      },
      {
        group: 'Copy',
        label: `Copy its value (${row.value})`,
        run: () => actions.copy(row.value, `the value of ${row.name}`)
      }
    ]
  };
}
