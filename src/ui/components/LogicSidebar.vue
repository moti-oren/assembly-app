<script setup lang="ts">
import type { CpuMoment } from '@/ui/cpuMoment';
import type { TopicColumn } from '@/ui/useTopicColumn';
import type { LogicView } from '@/ui/useLogicView';
import LogicFlags from './LogicFlags.vue';
import LogicGatePanel from './LogicGatePanel.vue';
import LogicOperation from './LogicOperation.vue';
import TopicSidebar from './TopicSidebar.vue';

defineProps<{ view: LogicView; column: TopicColumn; moment: CpuMoment<unknown> }>();
</script>

<!-- The sidebar of the logic topic. -->
<template>
  <TopicSidebar :view="view" :column="column" :moment="moment">
    <template #circuit><LogicOperation :lens="view.lens" /></template>
    <template #gate><LogicGatePanel :lens="view.lens" /></template>
    <template #flags><LogicFlags :lens="view.lens" /></template>
  </TopicSidebar>
</template>
