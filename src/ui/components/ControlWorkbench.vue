<script setup lang="ts">
import type { ControlLink } from '@/core/controlLink';
import type { CpuMoment } from '@/ui/cpuMoment';
import { useControlView } from '@/ui/useControlView';
import { useTopicPageHost } from '@/ui/useTopicPageHost';
import ControlSidebar from './ControlSidebar.vue';
import ControlStage from './ControlStage.vue';
import TopicWorkbench from './TopicWorkbench.vue';

const props = defineProps<{
  /** The CPU on show in the CPU topic, at the instruction it ran last. */
  moment: CpuMoment<ControlLink>;
}>();
defineEmits<{
  /** Move the CPU through its history, to the instruction to show. */
  seek: [position: number];
  back: [];
}>();

const view = useControlView(() => props.moment, useTopicPageHost());
</script>

<!-- The control topic as a page of its own, below a desktop. -->
<template>
  <TopicWorkbench
    topic="control"
    :view="view"
    :moment="moment"
    @seek="$emit('seek', $event)"
    @back="$emit('back')"
  >
    <template #sidebar="{ column }">
      <ControlSidebar :view="view" :column="column" :moment="moment" />
    </template>
    <template #stage
      ><ControlStage :view="view" :moment="moment" @seek="$emit('seek', $event)"
    /></template>
  </TopicWorkbench>
</template>
