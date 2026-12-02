<script setup lang="ts">
import type { RegisterLink } from '@/core/registerLink';
import type { ExecutionRecord } from '@/core/x86/execute';
import type { Instruction } from '@/core/x86/instructions';
import type { CpuState } from '@/core/x86/state';
import { Button } from '@/components/ui/button';
import { useCpuDiagram } from '@/ui/useCpuDiagram';
import type { PendingInstruction } from '@/ui/usePhaseStepping';
import { usePreferences } from '@/ui/usePreferences';
import CpuCanvas from './CpuCanvas.vue';
import DiagramBusUnit from './DiagramBusUnit.vue';
import DiagramExecutionUnit from './DiagramExecutionUnit.vue';
import DiagramExternalBus from './DiagramExternalBus.vue';
import DiagramWire from './DiagramWire.vue';

const props = defineProps<{
  state: CpuState;
  /** The last executed instruction: it decides which wires light up. */
  record: ExecutionRecord | null;
  /** The CPU as the last instruction left it: what that instruction did is told against it. */
  after: ExecutionRecord['before'] | null;
  /** A program line being stepped by phase: until it executes, the wires show its plan. */
  pending: PendingInstruction<Instruction> | null;
  /** Number of instructions executed so far; replays the flashes and the wire pulses. */
  tick: number;
  /** Where the last instruction's write leads in the storage topic. */
  stored: RegisterLink | null;
}>();

/** The CPU as two units and the buses between them; the parts below draw it. */
const model = useCpuDiagram(props);

const { registerBits } = usePreferences();
</script>

<template>
  <CpuCanvas :stored="stored">
    <template #actions>
      <!--
        Sixteen bits a row crowd the registers, so they are shown only when asked for; a phone
        has no room for the column at all, so it has no button for it either.
      -->
      <Button
        variant="outline"
        size="xs"
        class="font-mono pointer-coarse:h-11 max-sm:hidden"
        :class="registerBits ? 'border-foreground/60 bg-muted text-foreground' : ''"
        :aria-pressed="registerBits"
        aria-label="Show the registers in binary"
        data-tip="Show the registers in binary"
        @click="registerBits = !registerBits"
      >
        BIN
      </Button>
    </template>

    <!-- The BIU's width, set on the frame so the container query can switch it. -->
    <div
      class="@container"
      :class="
        registerBits
          ? '*:[--biu-width:15rem] @min-[40rem]:*:[--biu-width:18.5rem]'
          : '*:[--biu-width:14rem]'
      "
    >
      <!-- One frame: the two units of an 8086 and their internal bus, over what the bus reaches. -->
      <div class="chip-package rounded-lg">
        <div class="grid gap-y-5 px-4 pt-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <DiagramExecutionUnit :model="model" :tick="tick" />

          <DiagramWire
            vertical
            class="hidden h-auto sm:block"
            :kind="model.internalKind"
            :tick="model.pulse"
            data-tip="Internal bus"
          />

          <!-- As wide as its register rows, with or without their bits; the adder's notes wrap. -->
          <DiagramBusUnit :model="model" :tick="tick" />
        </div>

        <!-- Outside the chip: one bus, shared by the memory and the I/O ports. -->
        <DiagramExternalBus :model="model" />
      </div>
    </div>
  </CpuCanvas>
</template>
