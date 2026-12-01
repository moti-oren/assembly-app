<script setup lang="ts">
import type { CpuMoment } from '@/ui/cpuMoment';
import type { TopicColumn } from '@/ui/useTopicColumn';
import type { StorageView } from '@/ui/useStorageView';
import { SEQUENCES } from '@/ui/storageSequence';
import { CELLS } from '@/ui/storageView';
import ChoiceGroup from './ChoiceGroup.vue';
import WidthPicker from './WidthPicker.vue';
import TopicSidebar from './TopicSidebar.vue';

defineProps<{ view: StorageView; column: TopicColumn; moment: CpuMoment<unknown> }>();
</script>

<!-- The sidebar of the storage topic. -->
<template>
  <TopicSidebar :view="view" :column="column" :moment="moment">
    <template #register>
      <div class="flex flex-col gap-4">
        <ChoiceGroup
          v-if="view.written.value.length > 0"
          label="Register written"
          titled
          mono
          :choices="view.written.value"
          :chosen="view.lens.isEdited.value ? null : view.lens.chosen.value"
          @pick="view.lens.chooseRegister"
        />
        <WidthPicker :width="view.lens.request.value.width" @set="view.lens.setWidth" />
      </div>
    </template>
    <template #cell>
      <ChoiceGroup
        label="Memory cell"
        :choices="CELLS"
        :chosen="view.lens.cell.cell.value"
        @pick="view.pickCell"
      />
    </template>
    <template #sequence>
      <ChoiceGroup
        label="Circuit"
        :choices="SEQUENCES"
        :chosen="view.sequence.kind.value"
        @pick="view.pickSequence"
      />
    </template>
  </TopicSidebar>
</template>
