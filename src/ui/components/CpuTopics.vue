<script setup lang="ts">
import type { CpuTopics } from '@/ui/useCpuTopics';
import ControlStage from './ControlStage.vue';
import LogicStage from './LogicStage.vue';
import LogicTimeSteps from './LogicTimeSteps.vue';
import LogicTimeSwitch from './LogicTimeSwitch.vue';
import NumbersStage from './NumbersStage.vue';
import StorageStage from './StorageStage.vue';
import TopicFold from './TopicFold.vue';

const props = defineProps<{ topics: CpuTopics }>();

const { views, parts, seek } = props.topics;
const { time } = views.logic.lens;
</script>

<!-- The other topics under the CPU on its page, each folded to a line until it is gone to. -->
<template>
  <TopicFold :part="parts.logic">
    <template #actions><LogicTimeSwitch :lens="views.logic.lens" /></template>
    <div v-if="time.on.value" class="flex border-b px-4 py-2">
      <LogicTimeSteps :lens="views.logic.lens" />
    </div>
    <LogicStage :view="views.logic" />
  </TopicFold>
  <TopicFold :part="parts.numbers"><NumbersStage :view="views.numbers" /></TopicFold>
  <TopicFold :part="parts.storage"><StorageStage :view="views.storage" /></TopicFold>
  <TopicFold :part="parts.control">
    <ControlStage :view="views.control" :moment="parts.control.moment.value" @seek="seek" />
  </TopicFold>
</template>
