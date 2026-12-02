<script setup lang="ts">
import { phoneViewOf, type StageKey } from '@/ui/stagePanels';
import type { FoldPart } from '@/ui/topicModel';
import { focusStage } from '@/ui/pageFocus';
import { useStartPage } from '@/ui/useStartPage';
import StartPage from './StartPage.vue';
import TopicFold from './TopicFold.vue';

/**
 * The stage's panels, one under the other in a fixed order; unlike the sidebar, not movable.
 * Each is marked with the view a phone shows it in. Until there is something to watch, the start
 * page stands in their place.
 */
const props = defineProps<{
  keys: StageKey[];
  /** The CPU's own section, where its panels fold as the topics under it do: a desktop. */
  fold?: FoldPart | null;
  /** Whether the start page stands in the panels' place. */
  startShown: boolean;
}>();

const emit = defineEmits<{
  /** From the start page: asks for the examples, the builder or the command palette. */
  examples: [];
  write: [];
  commands: [];
}>();

defineSlots<Record<StageKey, () => unknown> & { topics?: () => unknown }>();

const { showCpu } = useStartPage();
/** Whether the panels come in place of the start page, and so fade in. */
const opened = props.startShown;

/** Opens a menu or dialog over the start page. */
function openOver(what: 'examples' | 'commands'): void {
  focusStage();
  if (what === 'examples') emit('examples');
  else emit('commands');
}
</script>

<template>
  <!-- A landmark of its own, so a screen reader can go straight to the CPU and its memory. -->
  <section
    class="flex min-w-0 flex-col outline-none"
    tabindex="-1"
    :aria-label="startShown ? 'Start' : 'The CPU, its memory and devices'"
  >
    <StartPage
      v-if="startShown"
      @examples="openOver('examples')"
      @write="emit('write')"
      @commands="openOver('commands')"
      @cpu="showCpu"
    />
    <!-- Kept mounted behind the start page, so the first word typed only has to show them. -->
    <component
      :is="fold ? TopicFold : 'div'"
      v-show="!startShown"
      v-bind="fold ? { part: fold, keep: true } : { class: 'contents' }"
    >
      <div
        v-for="key in keys"
        :key="key"
        class="min-w-0 shrink-0"
        :class="{ 'panel-arrive': opened }"
        :data-in-view="phoneViewOf(key)"
      >
        <slot :name="key" />
      </div>
    </component>
    <!-- The topics that are a part of the CPU's page. -->
    <div v-if="$slots.topics" v-show="!startShown" class="min-w-0 shrink-0">
      <slot name="topics" />
    </div>
  </section>
</template>
