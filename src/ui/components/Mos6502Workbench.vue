<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { mos6502AluLink } from '@/core/mos6502AluLink';
import { mos6502ControlLink } from '@/core/mos6502ControlLink';
import { mos6502NumberLink } from '@/core/mos6502NumberLink';
import { mos6502RegisterLink } from '@/core/mos6502RegisterLink';
import { assemble, encode, type AssembledLine } from '@/core/mos6502/encode';
import type { ExecutionRecord } from '@/core/mos6502/executionContext';
import { formatInstruction, type Instruction } from '@/core/mos6502/instructions';
import type { CpuState } from '@/core/mos6502/state';
import { formatLabel } from '@/core/shared/program';
import { MOS6502_DEVICE_ACCESS } from '@/ui/deviceAccess';
import { memoryAccessOf } from '@/ui/mos6502Access';
import { MOS6502_GRAMMAR, type Mos6502Action } from '@/ui/mos6502Grammar';
import { mos6502Predictor } from '@/ui/mos6502Prediction';
import { mos6502Stack } from '@/ui/mos6502Stack';
import { MOS6502_REGISTERS } from '@/ui/registerReading';
import { byteAt, mos6502MemoryPlaces, MOS6502_ADDRESSES } from '@/ui/mos6502View';
import { MOS6502_CODE_PLACE, SHORT_LINE_ADDRESS, mos6502LineCode } from '@/ui/programCode';
import { mos6502Sounds } from '@/ui/sounds';
import type { CpuOf } from '@/ui/useCpu';
import type { WorkbenchKit } from '@/ui/useCpuWorkbench';
import { mos6502UsesDevices } from '@/ui/usesDevices';
import type { MemoryHandle } from '@/ui/useWorkbenchPage';
import CpuWorkbench from './CpuWorkbench.vue';
import FlatMemory from './FlatMemory.vue';
import Mos6502Alu from './Mos6502Alu.vue';
import Mos6502ChangeStrip from './Mos6502ChangeStrip.vue';
import Mos6502Cycle from './Mos6502Cycle.vue';
import Mos6502Diagram from './Mos6502Diagram.vue';
import Mos6502Encoding from './Mos6502Encoding.vue';
import Mos6502Flags from './Mos6502Flags.vue';
import Mos6502Registers from './Mos6502Registers.vue';

const props = defineProps<{
  cpu: CpuOf<Instruction, CpuState, ExecutionRecord>;
}>();

// The CPU is the same object for the life of the workbench; App keeps it across switches.
const { cpu } = props;
const {
  state,
  history,
  program,
  lastRecord,
  lastAfter,
  lastWrites,
  memoryHeat,
  nextLine,
  finished,
  pending
} = cpu;

const memoryView = useTemplateRef<MemoryHandle>('memoryView');
const memoryPlaces = mos6502MemoryPlaces(state);
const memoryAccess = computed(
  () => lastRecord.value && memoryAccessOf(lastRecord.value, state.memory)
);

const kit: WorkbenchKit<Mos6502Action, Instruction, CpuState, ExecutionRecord, AssembledLine> = {
  coding: { format: formatInstruction, assemble, encode },
  lineCode: mos6502LineCode,
  codePlace: MOS6502_CODE_PLACE,
  lineAddress: SHORT_LINE_ADDRESS,
  grammar: MOS6502_GRAMMAR,
  predictor: mos6502Predictor,
  stack: mos6502Stack,
  deviceAccess: MOS6502_DEVICE_ACCESS,
  memory: {
    handle: () => memoryView.value,
    hasLastAccess: () => lastRecord.value?.access != null,
    places: memoryPlaces
  },
  values: {
    registers: MOS6502_REGISTERS,
    byteAt: (address) => byteAt(state, program.value, address).value,
    // The 6502 has no data word of its own: two bytes are an address, low byte first.
    wordBytes: 2
  },
  aluLink: mos6502AluLink,
  numberLink: mos6502NumberLink,
  registerLink: mos6502RegisterLink,
  controlUnavailable: () => mos6502ControlLink().unavailable,
  usesDevices: mos6502UsesDevices,
  soundOf: (record) => mos6502Sounds(record, state)
};
</script>

<!-- The 6502's own panels, in the workbench every CPU shares. -->
<template>
  <CpuWorkbench :cpu="cpu" :kit="kit">
    <template #strip="{ running }">
      <Mos6502ChangeStrip
        :after="lastAfter"
        :running="running"
        :record="lastRecord"
        :phase="pending?.phase ?? null"
        :next="finished ? null : formatLabel(nextLine)"
        :empty="program.length === 0"
      />
    </template>
    <template #encoding="{ shown }">
      <Mos6502Encoding :shown="shown" />
    </template>
    <template #cpu="{ registerLink }">
      <Mos6502Diagram
        :state="state"
        :program="program"
        :record="lastRecord"
        :after="lastAfter"
        :pending="pending"
        :stored="registerLink"
        :tick="history.length"
      />
    </template>
    <template #cycle="{ controlUnavailable }">
      <Mos6502Cycle
        :state="state"
        :program="program"
        :record="lastRecord"
        :pending="pending"
        :control-unavailable="controlUnavailable"
      />
    </template>
    <template #registers="{ registerLink }">
      <Mos6502Registers
        :state="state"
        :previous="lastRecord?.before.registers ?? null"
        :record="lastRecord"
        :after="lastAfter"
        :stored="registerLink"
        :tick="history.length"
      />
    </template>
    <template #operation>
      <Mos6502Alu :record="lastRecord" />
    </template>
    <template #flags>
      <Mos6502Flags :state="state" :record="lastRecord" :tick="history.length" />
    </template>
    <template #memory>
      <FlatMemory
        ref="memoryView"
        :state="state"
        :byte-at="(address) => byteAt(state, program, address)"
        :places="memoryPlaces"
        :format="MOS6502_ADDRESSES"
        :initial="0x0200"
        :heat="memoryHeat"
        :writes="lastWrites"
        :access="memoryAccess"
        intro="64K of 16-bit addresses: the zero page at $0000, the stack in page $01, the code from $0600, the devices at $D000 and the vectors at $FFFA."
        :tick="history.length"
      />
    </template>
  </CpuWorkbench>
</template>
