<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { rv32AluLink } from '@/core/rv32AluLink';
import { rv32NumberLink } from '@/core/rv32NumberLink';
import { rv32RegisterLink } from '@/core/rv32RegisterLink';
import { assemble, encode, type AssembledLine } from '@/core/rv32/encode';
import type { ExecutionRecord } from '@/core/rv32/execute';
import { formatInstruction, type Instruction } from '@/core/rv32/instructions';
import { DATA_BASE, type CpuState } from '@/core/rv32/state';
import { formatLabel } from '@/core/shared/program';
import { RV32_DEVICE_ACCESS } from '@/ui/deviceAccess';
import { RV32_CODE_PLACE, SHORT_LINE_ADDRESS, rv32LineCode } from '@/ui/programCode';
import { memoryAccessOf } from '@/ui/rv32Explain';
import { RV32_GRAMMAR, type Rv32Action } from '@/ui/rv32Grammar';
import { rv32Predictor } from '@/ui/rv32Prediction';
import { rv32Stack } from '@/ui/rv32Stack';
import { RV32_REGISTERS } from '@/ui/registerReading';
import { byteAt, rv32MemoryPlaces, RV32_ADDRESSES } from '@/ui/rv32View';
import { rv32Sounds } from '@/ui/sounds';
import type { CpuOf } from '@/ui/useCpu';
import type { WorkbenchKit } from '@/ui/useCpuWorkbench';
import { useRv32Pipeline } from '@/ui/useRv32Pipeline';
import { useRv32Timing } from '@/ui/useRv32Timing';
import { rv32UsesDevices } from '@/ui/usesDevices';
import type { MemoryHandle } from '@/ui/useWorkbenchPage';
import CpuWorkbench from './CpuWorkbench.vue';
import FlatMemory from './FlatMemory.vue';
import Rv32Alu from './Rv32Alu.vue';
import Rv32ChangeStrip from './Rv32ChangeStrip.vue';
import Rv32Compare from './Rv32Compare.vue';
import Rv32Cycle from './Rv32Cycle.vue';
import Rv32Diagram from './Rv32Diagram.vue';
import Rv32Encoding from './Rv32Encoding.vue';
import Rv32Pipeline from './Rv32Pipeline.vue';
import Rv32Registers from './Rv32Registers.vue';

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

const pipeline = useRv32Pipeline();
const { shown: pipelineShown } = pipeline;
const timing = useRv32Timing(cpu);

const memoryView = useTemplateRef<MemoryHandle>('memoryView');
const memoryPlaces = rv32MemoryPlaces(state);
const memoryAccess = computed(() => lastRecord.value && memoryAccessOf(lastRecord.value));

const kit: WorkbenchKit<Rv32Action, Instruction, CpuState, ExecutionRecord, AssembledLine> = {
  coding: { format: formatInstruction, assemble, encode },
  lineCode: rv32LineCode,
  codePlace: RV32_CODE_PLACE,
  lineAddress: SHORT_LINE_ADDRESS,
  grammar: RV32_GRAMMAR,
  predictor: rv32Predictor,
  stack: rv32Stack,
  deviceAccess: RV32_DEVICE_ACCESS,
  memory: {
    handle: () => memoryView.value,
    hasLastAccess: () => lastRecord.value?.access != null,
    places: memoryPlaces
  },
  values: {
    registers: RV32_REGISTERS,
    byteAt: (address) => byteAt(state, program.value, address).value,
    wordBytes: 4
  },
  aluLink: rv32AluLink,
  numberLink: rv32NumberLink,
  registerLink: rv32RegisterLink,
  // Every RISC-V instruction has a control unit to show.
  controlUnavailable: () => null,
  usesDevices: rv32UsesDevices,
  // The timing is the chart's own, worked out once for both.
  soundOf: () => rv32Sounds(history.value, state, pipelineShown.value ? timing.value : null),
  stage: () => [pipelineShown.value],
  commands: pipeline.commands
};
</script>

<!-- RISC-V's own panels, in the workbench every CPU shares. -->
<template>
  <CpuWorkbench :cpu="cpu" :kit="kit">
    <template #strip="{ running }">
      <Rv32ChangeStrip
        :after="lastAfter"
        :running="running"
        :record="lastRecord"
        :phase="pending?.phase ?? null"
        :next="finished ? null : formatLabel(nextLine)"
        :empty="program.length === 0"
      />
    </template>
    <template #encoding="{ shown }">
      <Rv32Encoding :shown="shown" />
    </template>
    <template #cpu="{ registerLink, controlUnavailable }">
      <Rv32Diagram
        :state="state"
        :program="program"
        :record="lastRecord"
        :after="lastAfter"
        :pending="pending"
        :stored="registerLink"
        :control="controlUnavailable"
        :tick="history.length"
      />
    </template>
    <template #cycle="{ running, controlUnavailable }">
      <Rv32Pipeline
        v-if="pipelineShown"
        :timing="timing"
        :history="history"
        :program="program"
        :state="state"
        :pending="pending"
        :running="running"
        :control-unavailable="controlUnavailable"
      />
      <Rv32Cycle
        v-else
        :state="state"
        :program="program"
        :record="lastRecord"
        :pending="pending"
        :control-unavailable="controlUnavailable"
      />
    </template>
    <template #registers="{ registerLink }">
      <Rv32Registers
        :state="state"
        :previous="lastRecord?.before.registers ?? null"
        :record="lastRecord"
        :after="lastAfter"
        :stored="registerLink"
        :tick="history.length"
      />
    </template>
    <template #operation>
      <Rv32Alu :record="lastRecord" />
    </template>
    <template #flags>
      <Rv32Compare :state="state" :program="program" :record="lastRecord" />
    </template>
    <template #memory>
      <FlatMemory
        ref="memoryView"
        :state="state"
        :byte-at="(address) => byteAt(state, program, address)"
        :places="memoryPlaces"
        :format="RV32_ADDRESSES"
        :initial="DATA_BASE"
        :heat="memoryHeat"
        :writes="lastWrites"
        :access="memoryAccess"
        intro="One flat space of 32-bit addresses: RAM from 0x00000000 (the code first), the devices at 0x10000000. Dots mark addresses with nothing wired to them."
        :tick="history.length"
      />
    </template>
  </CpuWorkbench>
</template>
