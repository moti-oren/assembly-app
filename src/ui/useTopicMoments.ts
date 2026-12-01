import { computed, type ComputedRef } from 'vue';
import { hasCircuit, type AluLink } from '@/core/aluLink';
import { hasControl, type ControlLink } from '@/core/controlLink';
import { formatInstruction as formatMos6502 } from '@/core/mos6502/instructions';
import { mos6502AluLink } from '@/core/mos6502AluLink';
import { mos6502ControlLink } from '@/core/mos6502ControlLink';
import { mos6502NumberLink } from '@/core/mos6502NumberLink';
import { mos6502RegisterLink } from '@/core/mos6502RegisterLink';
import { hasNumbers, type NumberLink } from '@/core/numberLink';
import { hasRegisters, type RegisterLink } from '@/core/registerLink';
import { formatInstruction as formatRv32 } from '@/core/rv32/instructions';
import { rv32AluLink } from '@/core/rv32AluLink';
import { rv32ControlLink } from '@/core/rv32ControlLink';
import { memoryBefore } from '@/core/rv32ControlMemory';
import { rv32NumberLink } from '@/core/rv32NumberLink';
import { rv32RegisterLink } from '@/core/rv32RegisterLink';
import { formatInstruction as formatX86 } from '@/core/x86/instructions';
import { x86AluLink } from '@/core/x86AluLink';
import { x86ControlLink } from '@/core/x86ControlLink';
import { x86NumberLink } from '@/core/x86NumberLink';
import { x86RegisterLink } from '@/core/x86RegisterLink';
import { architectureLabel } from './architectures';
import type { CpuMoment } from './cpuMoment';
import { followed, type FollowedCpu } from './useCpuMoment';
import type { SessionCpu, Mos6502Cpu, Rv32Cpu, X86Cpu } from './useCpuSession';

/** A CPU as each of the other topics follows it. */
interface FollowedBy {
  /** The gates behind its last instruction. */
  circuit: FollowedCpu<AluLink>;
  /** What that means as numbers. */
  numbers: FollowedCpu<NumberLink>;
  /** The registers it wrote. */
  registers: FollowedCpu<RegisterLink>;
  /** The control lines it was decoded into. */
  control: FollowedCpu<ControlLink>;
}

function followX86(cpu: X86Cpu): FollowedBy {
  const text = (record: (typeof cpu.history.value)[number]) => formatX86(record.instruction);
  return {
    circuit: followed(cpu, text, { link: x86AluLink, shows: hasCircuit }),
    numbers: followed(cpu, text, { link: x86NumberLink, shows: hasNumbers }),
    registers: followed(cpu, text, {
      link: (record) => x86RegisterLink(record, cpu.afterOf(record)),
      shows: hasRegisters
    }),
    control: followed(cpu, text, { link: x86ControlLink, shows: hasControl })
  };
}

function followRv32(cpu: Rv32Cpu): FollowedBy {
  const text = (record: (typeof cpu.history.value)[number]) => formatRv32(record.instruction);
  return {
    circuit: followed(cpu, text, { link: rv32AluLink, shows: hasCircuit }),
    numbers: followed(cpu, text, { link: rv32NumberLink, shows: hasNumbers }),
    registers: followed(cpu, text, {
      link: (record) => rv32RegisterLink(record, cpu.afterOf(record)),
      shows: hasRegisters
    }),
    control: followed(cpu, text, {
      link: (record) => rv32ControlLink(record, memoryBefore(cpu.state, cpu.program.value, record)),
      shows: hasControl
    })
  };
}

function followMos6502(cpu: Mos6502Cpu): FollowedBy {
  const text = (record: (typeof cpu.history.value)[number]) => formatMos6502(record.instruction);
  return {
    circuit: followed(cpu, text, { link: mos6502AluLink, shows: hasCircuit }),
    numbers: followed(cpu, text, { link: mos6502NumberLink, shows: hasNumbers }),
    registers: followed(cpu, text, {
      link: (record) => mos6502RegisterLink(record, cpu.afterOf(record)),
      shows: hasRegisters
    }),
    control: followed(cpu, text, { link: mos6502ControlLink, shows: hasControl })
  };
}

function follow(session: SessionCpu): FollowedBy {
  if (session.architecture === 'x86') return followX86(session.cpu);
  if (session.architecture === 'rv32') return followRv32(session.cpu);
  return followMos6502(session.cpu);
}

/**
 * What each of the other topics shows of the CPU on show: its last instruction, and the way to
 * move that CPU through its history from there. How a CPU is followed is worked out once for it,
 * with what is already known of its records, so going back to it starts nothing over.
 */
export function useTopicMoments(shown: () => SessionCpu) {
  const known = new WeakMap<SessionCpu, FollowedBy>();
  function followedBy(session: SessionCpu): FollowedBy {
    const found = known.get(session) ?? follow(session);
    known.set(session, found);
    return found;
  }
  const now = computed(() => followedBy(shown()));

  const label = computed(() => architectureLabel(shown().architecture));

  return {
    circuit: computed(() => now.value.circuit.moment(label.value)),
    numbers: computed(() => now.value.numbers.moment(label.value)),
    registers: computed(() => now.value.registers.moment(label.value)),
    control: computed(() => now.value.control.moment(label.value)),
    seek: (position: number): void => now.value.circuit.seek(position)
  };
}

/** The moments as a page has them that may go out of sight: there each stays as it was. */
export function useHeldMoments(moments: TopicMoments, onShow: () => boolean): TopicMoments {
  const held = <Link>(moment: ComputedRef<CpuMoment<Link>>): ComputedRef<CpuMoment<Link>> =>
    computed((last) => (last === undefined || onShow() ? moment.value : last));
  return {
    circuit: held(moments.circuit),
    numbers: held(moments.numbers),
    registers: held(moments.registers),
    control: held(moments.control),
    seek: moments.seek
  };
}

export type TopicMoments = ReturnType<typeof useTopicMoments>;
