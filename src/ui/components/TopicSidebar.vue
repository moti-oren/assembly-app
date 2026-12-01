<script setup lang="ts">
import type { CpuMoment } from '@/ui/cpuMoment';
import { SOURCE_SECTION } from '@/ui/topicSections';
import type { TopicColumn } from '@/ui/useTopicColumn';
import type { TopicModel } from '@/ui/topicModel';
import SidebarColumn from './SidebarColumn.vue';
import TopicSection from './TopicSection.vue';
import TopicSource from './TopicSource.vue';

defineProps<{
  view: TopicModel;
  column: TopicColumn;
  /** The moment of the CPU the topic follows. */
  moment: CpuMoment<unknown>;
}>();
</script>

<!-- A topic's sidebar: where what it shows came from, then its sections by the slots of their ids. -->
<template>
  <SidebarColumn
    class="workbench-pane"
    data-pane="sidebar"
    label="What the page shows"
    :keys="column.keys.value"
    :labels="column.labels.value"
    :state="column.state"
    :closable="column.closable.value"
    @move="column.move"
    @close="column.close"
  >
    <template v-for="id in column.keys.value" #[id] :key="id">
      <TopicSection
        :label="column.labels.value[id]"
        :read-only="column.closable.value.includes(id)"
      >
        <TopicSource
          v-if="id === SOURCE_SECTION.id"
          :moment="moment"
          :equation="view.equation.value"
          :edited="view.edited.value"
          :unavailable="view.edited.value ? null : view.unavailable.value"
          :aside="view.aside.value"
        >
          <template #action><slot name="source-action" /></template>
        </TopicSource>
        <slot v-else :name="id" />
      </TopicSection>
    </template>
  </SidebarColumn>
</template>
