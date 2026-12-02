<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useHoverTip } from '@/ui/useHoverTip';

const content = useTemplateRef<HTMLElement>('content');
const { open, anchor, text, dismiss } = useHoverTip(content);
</script>

<!--
  The one tooltip of the values, cells and texts that say something when pointed at (`data-tip`).
  It opens over whichever of them is, so none has a tooltip of its own to be made and kept. What a
  screen reader hears is passed as a label: reka-ui reads the content once, and it changes here.
-->
<template>
  <Tooltip :open="open" @update:open="!$event && dismiss()">
    <TooltipTrigger as-child :reference="anchor"><span hidden /></TooltipTrigger>
    <TooltipContent
      data-hover-tip
      :aria-label="text"
      class="pointer-events-none"
      :collision-padding="8"
      hide-when-detached
    >
      <span ref="content" class="min-w-0 text-pretty wrap-break-word">{{ text }}</span>
    </TooltipContent>
  </Tooltip>
</template>
