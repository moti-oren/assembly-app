<script setup lang="ts">
import type { RegisterLink } from '@/core/registerLink';
import type { CpuMoment } from '@/ui/cpuMoment';
import { useStorageView } from '@/ui/useStorageView';
import { useTopicPageHost } from '@/ui/useTopicPageHost';
import StorageSidebar from './StorageSidebar.vue';
import StorageStage from './StorageStage.vue';
import TopicWorkbench from './TopicWorkbench.vue';

const props = defineProps<{
  /** The CPU on show in the CPU topic, at the instruction it ran last. */
  moment: CpuMoment<RegisterLink>;
}>();
defineEmits<{
  /** Move the CPU through its history, to the instruction to show. */
  seek: [position: number];
  back: [];
}>();

const view = useStorageView(() => props.moment, useTopicPageHost());
</script>

<!-- The storage topic as a page of its own, below a desktop. -->
<template>
  <TopicWorkbench
    topic="storage"
    :view="view"
    :moment="moment"
    @seek="$emit('seek', $event)"
    @back="$emit('back')"
  >
    <template #sidebar="{ column }">
      <StorageSidebar :view="view" :column="column" :moment="moment" />
    </template>
    <template #stage><StorageStage :view="view" /></template>
  </TopicWorkbench>
</template>
