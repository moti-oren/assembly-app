<script setup lang="ts">
import { computed } from 'vue';
import { Button } from '@/components/ui/button';
import { spoken } from '@/ui/hebrewText';
import { tip } from '@/ui/hoverTip';
import { useLanguage } from '@/ui/useLanguage';
import { useRv32Pipeline } from '@/ui/useRv32Pipeline';

const { shown } = useRv32Pipeline();
const { messages } = useLanguage();
const m = computed(() => messages.value.rv32Pipeline.cycleView);

const VIEWS = computed(() => [
  { pipeline: false, label: m.value.oneByOne, hint: m.value.oneByOneHint },
  { pipeline: true, label: m.value.pipeline, hint: m.value.pipelineHint }
]);
</script>

<template>
  <div
    class="segmented shrink-0"
    :style="{
      '--segments': VIEWS.length,
      '--active': VIEWS.findIndex((v) => v.pipeline === shown)
    }"
    role="group"
    :aria-label="spoken(m.group)"
  >
    <Button
      v-for="view in VIEWS"
      :key="view.label"
      size="xs"
      class="h-5 px-1.5 text-2xs pointer-coarse:h-11 pointer-coarse:min-w-11"
      variant="ghost"
      :aria-pressed="shown === view.pipeline"
      v-bind="tip(view.hint)"
      @click="shown = view.pipeline"
    >
      {{ view.label }}
    </Button>
  </div>
</template>
