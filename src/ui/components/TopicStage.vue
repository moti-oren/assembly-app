<script setup lang="ts">
import type { ShownTopic } from '@/ui/useShownTopic';
import ControlStage from './ControlStage.vue';
import LogicStage from './LogicStage.vue';
import NumbersStage from './NumbersStage.vue';
import StorageStage from './StorageStage.vue';

defineProps<{ shown: ShownTopic }>();
defineEmits<{
  /** Move the CPU through its history, to the instruction to show. */
  seek: [position: number];
}>();
</script>

<!-- The drawing of any topic. -->
<template>
  <LogicStage v-if="shown.topic === 'logic'" :view="shown.view" />
  <NumbersStage v-else-if="shown.topic === 'numbers'" :view="shown.view" />
  <StorageStage v-else-if="shown.topic === 'storage'" :view="shown.view" />
  <ControlStage
    v-else
    :view="shown.view"
    :moment="shown.moment.value"
    @seek="$emit('seek', $event)"
  />
</template>
