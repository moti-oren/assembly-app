<script setup lang="ts">
import { vContextMenu } from '@/ui/contextMenu';
import { circuitLesson, circuitTitle } from '@/ui/logicView';
import { useLayoutMode } from '@/ui/useLayoutMode';
import type { LogicView } from '@/ui/useLogicView';
import LogicAdder from './LogicAdder.vue';
import LogicBitwise from './LogicBitwise.vue';
import LogicFaultNote from './LogicFaultNote.vue';
import LogicShifter from './LogicShifter.vue';
import LogicSlice from './LogicSlice.vue';
import StageSection from './StageSection.vue';

const props = defineProps<{ view: LogicView }>();

const { lens } = props.view;

const mode = useLayoutMode();
</script>

<!-- The drawing of the logic topic: the circuit, and one bit of it gate by gate. -->
<template>
  <StageSection
    v-context-menu="'circuit'"
    :title="circuitTitle(lens.request.value)"
    label="The circuit"
  >
    <template #lesson>
      {{ circuitLesson(lens.request.value) }}
      Press a bit of an input to flip it.
    </template>
    <LogicFaultNote :lens="lens" />
    <LogicShifter v-if="lens.request.value.kind === 'shift'" :lens="lens" />
    <LogicAdder
      v-else-if="lens.request.value.kind === 'add' || lens.request.value.kind === 'subtract'"
      :lens="lens"
    />
    <LogicBitwise v-else :lens="lens" />
  </StageSection>

  <LogicSlice :lens="lens" :with-gate-switches="mode === 'phone'" />

  <p class="max-w-prose px-4 py-(--pane-section-py) text-xs text-pretty text-muted-foreground">
    These are the simplest circuits that work out the same bits. A real chip uses faster ones, such
    as an adder that does not wait for its carry to ripple<template v-if="lens.asRun.value"
      >, but every wire you see here carries the value the CPU computed</template
    >.
  </p>
</template>
