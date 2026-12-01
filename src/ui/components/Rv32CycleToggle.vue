<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { tip } from '@/ui/hoverTip';
import { useRv32Pipeline } from '@/ui/useRv32Pipeline';

const { shown } = useRv32Pipeline();

const VIEWS = [
  { pipeline: false, label: 'One by one', hint: "Show one instruction's cycle" },
  { pipeline: true, label: 'Pipeline', hint: 'Show the pipeline' }
] as const;
</script>

<template>
  <div
    class="segmented shrink-0"
    :style="{
      '--segments': VIEWS.length,
      '--active': VIEWS.findIndex((v) => v.pipeline === shown)
    }"
    role="group"
    aria-label="Cycle view"
  >
    <Button
      v-for="view in VIEWS"
      :key="view.label"
      size="xs"
      class="h-5 px-1.5 text-2xs pointer-coarse:h-11"
      variant="ghost"
      :aria-pressed="shown === view.pipeline"
      v-bind="tip(view.hint)"
      @click="shown = view.pipeline"
    >
      {{ view.label }}
    </Button>
  </div>
</template>
