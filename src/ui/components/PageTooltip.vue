<script setup lang="ts">
import { Tooltip } from '@/components/ui/tooltip';
import TooltipAway from './TooltipAway.vue';
</script>

<!-- The tooltip of a control inside a page: it goes with the page that is put away. -->
<template>
  <Tooltip>
    <TooltipAway><slot /></TooltipAway>
  </Tooltip>
</template>
