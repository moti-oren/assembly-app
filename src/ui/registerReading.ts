import type { ExecutionRecord } from '@/core/shared/executionRecord';
import { ABI_NAMES, REGISTER_KEYS } from '@/core/rv32/registers';
import { BYTE_REGISTER_LOCATION, BYTE_REGISTERS, WORD_REGISTERS } from '@/core/x86/registers';

/** A register's value as the page shows it, and how many bits it has. */
export interface RegisterValue {
  value: number;
  bits: number;
}

/**
 * How a CPU's registers read, by the names its panels give them (`data-loc="reg:<name>"`): their
 * values, their names as a menu says them, and whether an instruction wrote one.
 */
export interface RegisterReading {
  read: (registers: Readonly<Record<string, number>>, name: string) => RegisterValue | null;
  label: (name: string) => string;
  wrote: (record: ExecutionRecord, name: string) => boolean;
  /** The instruction pointer, which every fetch moves without an instruction writing it. */
  pointer: string;
}

const isByte = (name: string): name is (typeof BYTE_REGISTERS)[number] =>
  (BYTE_REGISTERS as readonly string[]).includes(name);

/** The word register a name lives in: AX for AL and AH. */
const wordOf = (name: string): string =>
  isByte(name) ? BYTE_REGISTER_LOCATION[name].parent : name;

/** The 8086: word registers, and the halves of AX to DX, which are written with their word. */
export const X86_REGISTERS: RegisterReading = {
  read: (registers, name) => {
    if (isByte(name)) {
      const { parent, high } = BYTE_REGISTER_LOCATION[name];
      return { value: (registers[parent] >> (high ? 8 : 0)) & 0xff, bits: 8 };
    }
    return (WORD_REGISTERS as readonly string[]).includes(name)
      ? { value: registers[name], bits: 16 }
      : null;
  },
  label: (name) => name.toUpperCase(),
  pointer: 'ip',
  // A half is written by a write to it or to its word, not by one to the other half.
  wrote: ({ registersWritten }, name) =>
    registersWritten.some((written) =>
      isByte(name) ? written === name || written === wordOf(name) : wordOf(written) === name
    )
};

/** RISC-V: x0 to x31, named by the calling convention too, and PC. */
export const RV32_REGISTERS: RegisterReading = {
  read: (registers, name) =>
    name === 'pc' || (REGISTER_KEYS as readonly string[]).includes(name)
      ? { value: registers[name] >>> 0, bits: 32 }
      : null,
  label: (name) => {
    const index = (REGISTER_KEYS as readonly string[]).indexOf(name);
    return index < 0 ? name.toUpperCase() : `${ABI_NAMES[index]} (${name})`;
  },
  wrote: ({ registersWritten }, name) => registersWritten.includes(name),
  pointer: 'pc'
};

const MOS6502_BITS: Readonly<Record<string, number>> = { a: 8, x: 8, y: 8, sp: 8, pc: 16 };

/** The 6502: A, X and Y, the stack pointer and the 16-bit PC. */
export const MOS6502_REGISTERS: RegisterReading = {
  read: (registers, name) => {
    const bits = MOS6502_BITS[name];
    return bits === undefined ? null : { value: registers[name], bits };
  },
  label: (name) => name.toUpperCase(),
  wrote: ({ registersWritten }, name) => registersWritten.includes(name),
  pointer: 'pc'
};
