<script setup lang="ts">
import { injectTooltipRootContext } from 'reka-ui';
import { useTooltipAway } from '@/ui/useTooltipAway';

useTooltipAway(injectTooltipRootContext());
</script>

<!-- Closes the tooltip it is put in with the page that is put away. It draws nothing. -->
<template>
  <slot />
</template>
