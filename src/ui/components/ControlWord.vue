<script setup lang="ts">
import { computed } from 'vue';
import { bitsOf } from '@/ui/controlView';
import type { ControlLens } from '@/ui/useControlLens';
import ControlFieldMarks from './ControlFieldMarks.vue';
import ControlFields from './ControlFields.vue';
import LogicRow from './LogicRow.vue';
import LogicRows from './LogicRows.vue';

const props = defineProps<{
  lens: ControlLens;
  /** With the word's fields under its bits: where no sidebar beside them lists them. */
  withFields?: boolean;
}>();

const WIDTH = 32;

const bits = computed(() => bitsOf(props.lens.word.value, WIDTH));
</script>

<!-- The instruction as the control unit gets it: 32 bits, each to flip. -->
<template>
  <div class="flex flex-col gap-3">
    <!-- Its bits are pressed one by one: on a phone each gets a finger's room, and the row scrolls. -->
    <LogicRows :width="WIDTH" touch-cells>
      <template #over>
        <ControlFieldMarks :fields="lens.fields.value" :width="WIDTH" />
      </template>
      <LogicRow
        label="Word"
        name="The instruction word"
        mode="flip"
        :bits="bits"
        @flip="lens.flipBit($event)"
      />
    </LogicRows>
    <ControlFields v-if="withFields" :lens="lens" />
  </div>
</template>
