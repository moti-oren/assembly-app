<script setup lang="ts">
import type { CpuMoment } from '@/ui/cpuMoment';
import type { TopicColumn } from '@/ui/useTopicColumn';
import type { NumbersView } from '@/ui/useNumbersView';
import { useLayoutMode } from '@/ui/useLayoutMode';
import NumbersFlags from './NumbersFlags.vue';
import NumbersOperation from './NumbersOperation.vue';
import TopicSidebar from './TopicSidebar.vue';

defineProps<{ view: NumbersView; column: TopicColumn; moment: CpuMoment<unknown> }>();

const mode = useLayoutMode();
</script>

<!-- The sidebar of the number topic. -->
<template>
  <TopicSidebar :view="view" :column="column" :moment="moment">
    <!-- A phone shows the sidebar as a view of its own: there one more stays under the sum. -->
    <template #numbers>
      <NumbersOperation :lens="view.lens" :with-extra="mode !== 'phone'" />
    </template>
    <template #flags><NumbersFlags :lens="view.lens" /></template>
  </TopicSidebar>
</template>
