<script setup lang="ts">
import type { NumberLink } from '@/core/numberLink';
import type { CpuMoment } from '@/ui/cpuMoment';
import { useNumbersView } from '@/ui/useNumbersView';
import NumbersSidebar from './NumbersSidebar.vue';
import NumbersStage from './NumbersStage.vue';
import TopicWorkbench from './TopicWorkbench.vue';

const props = defineProps<{
  /** The CPU on show in the CPU topic, at the instruction it ran last. */
  moment: CpuMoment<NumberLink>;
}>();
defineEmits<{
  /** Move the CPU through its history, to the instruction to show. */
  seek: [position: number];
  back: [];
}>();

const view = useNumbersView(() => props.moment);
</script>

<!-- The number topic as a page of its own, below a desktop. -->
<template>
  <TopicWorkbench
    topic="numbers"
    :view="view"
    :moment="moment"
    @seek="$emit('seek', $event)"
    @back="$emit('back')"
  >
    <template #sidebar="{ column }">
      <NumbersSidebar :view="view" :column="column" :moment="moment" />
    </template>
    <template #stage><NumbersStage :view="view" /></template>
  </TopicWorkbench>
</template>
