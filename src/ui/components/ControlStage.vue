<script setup lang="ts">
import { vContextMenu } from '@/ui/contextMenu';
import { pcAbsentText } from '@/ui/controlView';
import type { CpuMoment } from '@/ui/cpuMoment';
import { elementOf } from '@/ui/elementOf';
import type { ControlView } from '@/ui/useControlView';
import { useLayoutMode } from '@/ui/useLayoutMode';
import { useTopic } from '@/ui/useTopic';
import ControlEffect from './ControlEffect.vue';
import ControlLines from './ControlLines.vue';
import ControlPc from './ControlPc.vue';
import ControlPlane from './ControlPlane.vue';
import ControlWord from './ControlWord.vue';
import StageSection from './StageSection.vue';

const props = defineProps<{ view: ControlView; moment: CpuMoment<unknown> }>();
defineEmits<{
  /** Move the CPU through its history, to the instruction to show. */
  seek: [position: number];
}>();

const { lens } = props.view;
const mode = useLayoutMode();
const { goTo } = useTopic();

/** The section of PC is the view's to bring in sight, for as long as it is drawn. */
const setPc = (section: unknown): void => {
  props.view.place('pc', elementOf(section));
};
</script>

<!-- The drawing of the control topic: the word, its decoders, their lines and the next PC. -->
<template>
  <StageSection
    v-context-menu="'controlUnit'"
    title="The instruction, as 32 bits"
    label="The instruction word"
  >
    <template #lesson>
      This is all the control unit gets. It reads a few of these bits and, from them alone, sets
      every line that tells the rest of the CPU what to do. Press a bit to flip it, or type another
      word in hex, and see what it becomes.
    </template>
    <ControlWord :lens="lens" :with-fields="mode === 'phone'" />
  </StageSection>

  <StageSection
    v-context-menu="'controlUnit'"
    title="The main decoder: what kind is it?"
    label="The main decoder"
  >
    <template #lesson>
      Every row is one AND gate that reads the seven bits of the opcode, some of them through a NOT.
      Only the row whose pattern the word carries is on. Every column on the right is one OR gate: a
      line is 1 when the row that is on has a dot in it.
    </template>
    <ControlPlane
      :solution="lens.solution.value.main"
      :faults="lens.faults.value"
      :wires="lens.shape.value.wires"
      caption="The main decoder: one AND gate for each kind of instruction, and the control lines it feeds"
      row-heading="Kind"
    />
  </StageSection>

  <StageSection
    v-context-menu="'controlUnit'"
    title="The ALU decoder: which operation?"
    label="The ALU decoder"
  >
    <template #lesson>
      The opcode does not say which operation. This second decoder reads what the first one found,
      with funct3 and two bits of funct7, and sets the lines of the ALU. One of them is the adder’s
      sub line.
    </template>
    <ControlPlane
      :solution="lens.solution.value.alu"
      :faults="lens.faults.value"
      :wires="lens.shape.value.wires"
      caption="The ALU decoder: one AND gate for each operation, and the ALU lines it feeds"
      row-heading="Operation"
    />
  </StageSection>

  <StageSection
    v-context-menu="'controlUnit'"
    title="What the lines tell the CPU"
    label="The control lines"
  >
    <template #lesson>
      Press a line to see what it switches, and break it: a line stuck at 0 or at 1 stays there
      whatever the word says. It stays broken as the CPU steps, so you can follow a program with it.
    </template>
    <ControlLines :lens="lens" @open="goTo" />
  </StageSection>

  <StageSection
    v-context-menu="'controlUnit'"
    title="What the lines make the CPU do"
    label="What the instruction does"
  >
    <template #lesson>
      The lines are all the rest of the CPU gets. Here they turn its switches, with nothing else
      knowing which instruction this is: what goes into the ALU, whether memory is used, what rd
      takes.
    </template>
    <ControlEffect :lens="lens" />
  </StageSection>

  <StageSection
    :ref="setPc"
    v-context-menu="'programCounter'"
    title="Where PC goes next"
    label="The program counter"
  >
    <template #lesson>
      PC is a register like any other, loaded at the end of every instruction. Two adders work out
      the two places it could go, and the Branch and Jump lines choose between them.
    </template>
    <ControlPc
      v-if="lens.pc.value"
      :lens="lens"
      :solution="lens.pc.value"
      :next="moment.next"
      @next="$emit('seek', $event)"
    />
    <p v-else class="max-w-prose text-sm text-pretty">
      {{ pcAbsentText(lens.fromCpu.value) }}
    </p>
  </StageSection>

  <p class="max-w-prose px-4 py-(--pane-section-py) text-xs text-pretty text-muted-foreground">
    This is the control unit of a CPU that does a whole instruction in one clock cycle. It reads
    only the bits that tell RV32IM’s instructions apart: a real one also checks the rest of funct7,
    and funct3 where not every value is an instruction.
  </p>
</template>
