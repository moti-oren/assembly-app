<script setup lang="ts">
import type { LinkedTopic } from '@/ui/topics';
import type { CpuTopics } from '@/ui/useCpuTopics';
import ControlSidebar from './ControlSidebar.vue';
import LogicSidebar from './LogicSidebar.vue';
import NumbersSidebar from './NumbersSidebar.vue';
import StorageSidebar from './StorageSidebar.vue';

const props = defineProps<{ topics: CpuTopics; topic: LinkedTopic }>();

const { views, parts } = props.topics;
</script>

<!-- The sidebar of the topic gone to, in the place of the CPU's on its page. -->
<template>
  <LogicSidebar
    v-if="topic === 'logic'"
    :view="views.logic"
    :column="parts.logic.column"
    :moment="parts.logic.moment.value"
  />
  <NumbersSidebar
    v-else-if="topic === 'numbers'"
    :view="views.numbers"
    :column="parts.numbers.column"
    :moment="parts.numbers.moment.value"
  />
  <StorageSidebar
    v-else-if="topic === 'storage'"
    :view="views.storage"
    :column="parts.storage.column"
    :moment="parts.storage.moment.value"
  />
  <ControlSidebar
    v-else
    :view="views.control"
    :column="parts.control.column"
    :moment="parts.control.moment.value"
  />
</template>
