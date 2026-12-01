<script setup lang="ts">
import type { ShownTopic } from '@/ui/useShownTopic';
import type { TopicColumn } from '@/ui/useTopicColumn';
import ControlSidebar from './ControlSidebar.vue';
import LogicSidebar from './LogicSidebar.vue';
import NumbersSidebar from './NumbersSidebar.vue';
import StorageSidebar from './StorageSidebar.vue';

defineProps<{ shown: ShownTopic; column: TopicColumn }>();
</script>

<!-- The sidebar of any topic. -->
<template>
  <LogicSidebar
    v-if="shown.topic === 'logic'"
    :view="shown.view"
    :column="column"
    :moment="shown.moment.value"
  />
  <NumbersSidebar
    v-else-if="shown.topic === 'numbers'"
    :view="shown.view"
    :column="column"
    :moment="shown.moment.value"
  />
  <StorageSidebar
    v-else-if="shown.topic === 'storage'"
    :view="shown.view"
    :column="column"
    :moment="shown.moment.value"
  />
  <ControlSidebar v-else :view="shown.view" :column="column" :moment="shown.moment.value" />
</template>
