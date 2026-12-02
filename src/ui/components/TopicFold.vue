<script setup lang="ts">
import { useId, useTemplateRef } from 'vue';
import { ChevronRight, PanelLeft, Undo2 } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { provideStageLevel } from '@/ui/useStageSections';
import type { FoldPart } from '@/ui/topicModel';
import TopicIcon from './TopicIcon.vue';

const props = defineProps<{
  part: FoldPart;
  /** Kept drawn while folded, as the CPU's panels are: they follow every step anyway. */
  keep?: boolean;
}>();
defineSlots<{
  default?: () => unknown;
  /** The topic's own controls, in the header of an open one. */
  actions?: () => unknown;
}>();

const bodyId = useId();
const toggle = useTemplateRef('toggle');
/** The button goes as it is pressed: the focus stays in the header. */
function putBack(): void {
  props.part.restore();
  toggle.value?.focus();
}
// The sections of the drawing stand under the topic's own heading.
provideStageLevel(3);
</script>

<!-- A section of a CPU's page: one line that says what it shows, which opens to all of it. -->
<template>
  <section class="topic-fold" :aria-label="part.label" :data-topic="part.topic">
    <div
      class="topic-fold-header"
      :data-open="part.open.value ? '' : undefined"
      :data-current="part.current.value ? '' : undefined"
    >
      <h2 class="min-w-0 flex-1">
        <button
          ref="toggle"
          type="button"
          class="topic-fold-toggle"
          :aria-expanded="part.open.value"
          :aria-controls="part.open.value ? bodyId : undefined"
          @click="part.toggle"
        >
          <ChevronRight class="topic-fold-arrow" aria-hidden="true" />
          <TopicIcon :topic="part.topic" />
          <span class="font-semibold">{{ part.label }}</span>
          <span class="min-w-0 truncate font-mono text-xs text-muted-foreground tabular-nums">
            {{ part.summary.value }}
          </span>
          <span
            v-if="part.edited.value"
            class="rounded-sm border border-foreground/40 px-1.5 py-px text-2xs font-semibold"
            >What if</span
          >
        </button>
      </h2>
      <div v-if="part.open.value" class="flex items-center gap-2">
        <Button
          v-if="part.edited.value"
          variant="ghost"
          size="sm"
          class="pointer-coarse:h-11"
          @click="putBack"
        >
          <Undo2 />
          Put back
        </Button>
        <slot name="actions" />
        <Button
          v-for="each in part.switches.value"
          :key="each.id"
          variant="ghost"
          size="sm"
          class="pointer-coarse:h-11"
          :aria-pressed="each.shown"
          @click="each.flip"
        >
          <PanelLeft />
          {{ each.name }}
        </Button>
      </div>
    </div>
    <!-- Its sections query this, as they do the stage of a topic's own page. -->
    <div v-if="keep" v-show="part.open.value" :id="bodyId"><slot /></div>
    <div v-else-if="part.open.value" :id="bodyId" class="@container"><slot /></div>
  </section>
</template>
