<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { x86AluLink } from '@/core/x86AluLink';
import { x86ControlLink } from '@/core/x86ControlLink';
import { x86NumberLink } from '@/core/x86NumberLink';
import { x86RegisterLink } from '@/core/x86RegisterLink';
import { assemble, encode, type AssembledLine } from '@/core/x86/encode';
import type { ExecutionRecord } from '@/core/x86/execute';
import { formatInstruction, type Instruction } from '@/core/x86/instructions';
import type { CpuState } from '@/core/x86/state';
import { formatLabel } from '@/core/shared/program';
import { describeMemoryAccess } from '@/ui/describe';
import { X86_DEVICE_ACCESS } from '@/ui/deviceAccess';
import { X86_CODE_PLACE, x86LineCode } from '@/ui/programCode';
import { X86_REGISTERS } from '@/ui/registerReading';
import { x86Sounds } from '@/ui/sounds';
import type { CpuOf } from '@/ui/useCpu';
import type { WorkbenchKit } from '@/ui/useCpuWorkbench';
import { useDataFlow } from '@/ui/useDataFlow';
import { usePreferences } from '@/ui/usePreferences';
import { x86UsesDevices } from '@/ui/usesDevices';
import type { MemoryHandle } from '@/ui/useWorkbenchPage';
import { X86_GRAMMAR, type OptionAction } from '@/ui/x86Grammar';
import { x86Predictor } from '@/ui/x86Prediction';
import { x86Stack } from '@/ui/x86Stack';
import ChangeStrip from './ChangeStrip.vue';
import CpuCycle from './CpuCycle.vue';
import CpuDiagram from './CpuDiagram.vue';
import CpuWorkbench from './CpuWorkbench.vue';
import EncodingPanel from './EncodingPanel.vue';
import FlagsPanel from './FlagsPanel.vue';
import LastOperation from './LastOperation.vue';
import MemoryView from './MemoryView.vue';
import RegistersPanel from './RegistersPanel.vue';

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

useDataFlow(state, history);

const { registerBits } = usePreferences();
const memoryView = useTemplateRef<MemoryHandle>('memoryView');

const kit: WorkbenchKit<OptionAction, Instruction, CpuState, ExecutionRecord, AssembledLine> = {
  coding: { format: formatInstruction, assemble, encode },
  lineCode: x86LineCode,
  codePlace: X86_CODE_PLACE,
  grammar: X86_GRAMMAR,
  predictor: x86Predictor,
  stack: x86Stack,
  deviceAccess: X86_DEVICE_ACCESS,
  memory: {
    handle: () => memoryView.value,
    hasLastAccess: () => {
      void state.memoryVersion;
      return lastRecord.value !== null && describeMemoryAccess(state, lastRecord.value) !== null;
    }
  },
  values: {
    registers: X86_REGISTERS,
    byteAt: (address) => state.memory[address] ?? null,
    wordBytes: 2
  },
  aluLink: x86AluLink,
  numberLink: x86NumberLink,
  registerLink: x86RegisterLink,
  controlUnavailable: () => x86ControlLink().unavailable,
  usesDevices: x86UsesDevices,
  soundOf: (record) => x86Sounds(record, state),
  commands: () => [
    {
      group: 'CPU',
      label: registerBits.value ? 'Hide the register bits' : 'Show the register bits',
      run: () => {
        registerBits.value = !registerBits.value;
      }
    }
  ]
};
</script>

<!-- The 8086's own panels, in the workbench every CPU shares. -->
<template>
  <CpuWorkbench :cpu="cpu" :kit="kit">
    <template #strip="{ running }">
      <ChangeStrip
        :after="lastAfter"
        :running="running"
        :record="lastRecord"
        :phase="pending?.phase ?? null"
        :next="finished ? null : formatLabel(nextLine)"
        :empty="program.length === 0"
      />
    </template>
    <template #encoding="{ shown }">
      <EncodingPanel :shown="shown" />
    </template>
    <template #cpu="{ registerLink }">
      <CpuDiagram
        :state="state"
        :record="lastRecord"
        :after="lastAfter"
        :pending="pending"
        :stored="registerLink"
        :tick="history.length"
      />
    </template>
    <template #cycle="{ controlUnavailable }">
      <CpuCycle
        :state="state"
        :record="lastRecord"
        :pending="pending"
        :control-unavailable="controlUnavailable"
      />
    </template>
    <template #registers="{ registerLink }">
      <RegistersPanel
        :state="state"
        :previous="lastRecord?.before.registers ?? null"
        :record="lastRecord"
        :after="lastAfter"
        :stored="registerLink"
        :tick="history.length"
      />
    </template>
    <template #operation>
      <LastOperation :state="state" :record="lastRecord" />
    </template>
    <template #flags>
      <FlagsPanel
        :state="state"
        :previous="lastRecord?.before.flags ?? null"
        :record="lastRecord"
        :tick="history.length"
      />
    </template>
    <template #memory>
      <MemoryView
        ref="memoryView"
        :state="state"
        :heat="memoryHeat"
        :record="lastRecord"
        :writes="lastWrites"
        :tick="history.length"
      />
    </template>
  </CpuWorkbench>
</template>
