<script setup lang="ts">
import { ref } from 'vue';
import { Tooltip } from '@/components/ui/tooltip';
import TooltipAway from './TooltipAway.vue';

const open = ref(false);
</script>

<!--
  A tooltip that a tap opens too. A touch screen has no pointer to hover with, and what these
  explain (a register, a flag) is part of the lesson. The trigger calls `toggle` on a click; a
  tap anywhere else closes it again.
-->
<template>
  <Tooltip v-model:open="open" disable-closing-trigger>
    <TooltipAway><slot :toggle="() => (open = !open)" /></TooltipAway>
  </Tooltip>
</template>
