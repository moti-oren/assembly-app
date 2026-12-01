<script setup lang="ts">
import type { CpuTopics } from '@/ui/useCpuTopics';
import LogicTimeSteps from './LogicTimeSteps.vue';
import LogicTimeSwitch from './LogicTimeSwitch.vue';
import TopicFold from './TopicFold.vue';
import TopicStage from './TopicStage.vue';

defineProps<{ topics: CpuTopics }>();
</script>

<!-- The other topics under the CPU on its page, each folded to a line until it is gone to. -->
<template>
  <TopicFold v-for="part in topics.parts" :key="part.topic" :part="part">
    <template v-if="part.shown.topic === 'logic'" #actions>
      <LogicTimeSwitch :lens="part.shown.view.lens" />
    </template>
    <div
      v-if="part.shown.topic === 'logic' && part.shown.view.lens.time.on.value"
      class="flex border-b px-4 py-2"
    >
      <LogicTimeSteps :lens="part.shown.view.lens" />
    </div>
    <TopicStage :shown="part.shown" @seek="topics.seek" />
  </TopicFold>
</template>
