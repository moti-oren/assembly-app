<script setup lang="ts">
import { vContextMenu } from '@/ui/contextMenu';
import { elementOf } from '@/ui/elementOf';
import { registerTitle } from '@/ui/storageView';
import type { StorageCircuit } from '@/ui/useStorageCommands';
import type { StorageView } from '@/ui/useStorageView';
import { useTopic } from '@/ui/useTopic';
import StageSection from './StageSection.vue';
import StorageCell from './StorageCell.vue';
import StorageFile from './StorageFile.vue';
import StorageRegister from './StorageRegister.vue';
import StorageSequence from './StorageSequence.vue';

const props = defineProps<{ view: StorageView }>();

const { lens, file, sequence } = props.view;
const { goTo } = useTopic();

/** Each section is the view's to bring in sight, for as long as it is drawn. */
const place = (id: StorageCircuit) => (section: unknown) => {
  props.view.place(id, elementOf(section));
};
const places = {
  register: place('register'),
  cell: place('cell'),
  file: place('file'),
  sequence: place('sequence')
};
</script>

<!-- The drawing of the storage topic: the flip-flops of a register, and the circuits beside it. -->
<template>
  <!-- Every circuit here has a clock of its own, beside the wires it moves. -->
  <StageSection
    :ref="places.register"
    v-context-menu="'register'"
    :title="registerTitle(lens.write.value)"
    :label="`The register ${registerTitle(lens.write.value)}`"
    place="The register"
  >
    <template #lesson>
      A register is one flip-flop per bit, all on the same clock. A flip-flop takes its input at the
      moment the clock rises, and only if its write line is 1. Press a bit of the input or of the
      write line to flip it.
    </template>
    <StorageRegister :lens="lens" />
  </StageSection>

  <StorageCell :ref="places.cell" :lens="lens" />
  <StorageFile :ref="places.file" :file="file" @show="view.showRegister" />
  <StorageSequence :ref="places.sequence" :sequence="sequence" @control="goTo('control')" />

  <p class="max-w-prose px-4 py-(--pane-section-py) text-xs text-pretty text-muted-foreground">
    These are the simplest cells that behave the same. A real chip builds them from fewer
    transistors, but the idea is this one: a loop of gates holds the bit, and the clock says when it
    may change.
  </p>
</template>
