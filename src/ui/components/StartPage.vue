<script setup lang="ts">
import { computed } from 'vue';
import { BookOpen, Cpu, PencilLine, Search } from '@lucide/vue';
import { Kbd } from '@/components/ui/kbd';
import { isApple } from '@/ui/platform';
import { useClearRecent } from '@/ui/useClearRecent';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import CpuChoice from './CpuChoice.vue';
import RecentPrograms from './RecentPrograms.vue';

defineEmits<{
  /** Asks for the examples menu. */
  examples: [];
  /** Asks for the instruction builder. */
  write: [];
  /** Asks for the command palette. */
  commands: [];
  /** Asks for the CPU as it stands, with nothing run. */
  cpu: [];
}>();

const { ask: askClearRecent } = useClearRecent();
const { messages } = useLanguage();
const m = computed(() => messages.value.startPage);
/** The list reads right to left in Hebrew; the app's name and the key stay English. */
const { rtl, ltr } = useLanguageAttrs();

const shortcut = isApple ? '⌘K' : 'Ctrl K';
</script>

<!--
  What the stage opens with before there is anything to watch: the app's mark, as an editor shows
  its own with no file open, and the ways to start. The opening animation lands on the mark.
-->
<template>
  <div class="start-page">
    <div class="die-mark start-mark" aria-hidden="true" data-splash-target="start" v-bind="ltr">
      CPU
    </div>
    <!-- The page's name is the header's heading; here it is a part of the mark. -->
    <p
      class="mt-3 text-lg font-semibold tracking-tight text-muted-foreground"
      aria-hidden="true"
      v-bind="ltr"
    >
      CPU Playground
    </p>
    <div class="mt-5 flex w-80 max-w-full flex-col" v-bind="rtl">
      <button type="button" class="start-row" @click="$emit('examples')">
        <BookOpen aria-hidden="true" />
        {{ m.example }}
      </button>
      <button type="button" class="start-row" @click="$emit('write')">
        <PencilLine aria-hidden="true" />
        {{ m.write }}
      </button>
      <button type="button" class="start-row" @click="$emit('cpu')">
        <Cpu aria-hidden="true" />
        {{ m.showCpu }}
      </button>
      <button
        type="button"
        class="start-row"
        aria-keyshortcuts="Control+K Meta+K"
        @click="$emit('commands')"
      >
        <Search aria-hidden="true" />
        {{ m.commands }}
        <!-- No keyboard on a touch screen. The text is left to right, not the key: its margin follows the row. -->
        <Kbd class="ms-auto touch:hidden"
          ><span v-bind="ltr">{{ shortcut }}</span></Kbd
        >
      </button>
    </div>
    <div class="mt-5 w-80 max-w-full border-t pt-2">
      <CpuChoice />
    </div>
    <RecentPrograms class="mt-3 w-80 max-w-full" @clear="askClearRecent" />
  </div>
</template>
