<script setup lang="ts">
import { BookOpen, Cpu, PencilLine, Search } from '@lucide/vue';
import { Kbd } from '@/components/ui/kbd';
import { isApple } from '@/ui/platform';
import { useClearRecent } from '@/ui/useClearRecent';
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

const shortcut = isApple ? '⌘K' : 'Ctrl K';
</script>

<!--
  What the stage opens with before there is anything to watch: the app's mark, as an editor shows
  its own with no file open, and the ways to start. The opening animation lands on the mark.
-->
<template>
  <div class="start-page">
    <div class="die-mark start-mark" aria-hidden="true" data-splash-target="start">CPU</div>
    <!-- The page's name is the header's heading; here it is a part of the mark. -->
    <p class="mt-3 text-lg font-semibold tracking-tight text-muted-foreground" aria-hidden="true">
      CPU Playground
    </p>
    <div class="mt-5 flex w-80 max-w-full flex-col">
      <button type="button" class="start-row" @click="$emit('examples')">
        <BookOpen aria-hidden="true" />
        Open an example
      </button>
      <button type="button" class="start-row" @click="$emit('write')">
        <PencilLine aria-hidden="true" />
        Write an instruction
      </button>
      <button type="button" class="start-row" @click="$emit('cpu')">
        <Cpu aria-hidden="true" />
        Show the CPU
      </button>
      <button
        type="button"
        class="start-row"
        aria-keyshortcuts="Control+K Meta+K"
        @click="$emit('commands')"
      >
        <Search aria-hidden="true" />
        All commands
        <!-- A screen worked by touch has no keyboard to press it on. -->
        <Kbd class="ml-auto touch:hidden">{{ shortcut }}</Kbd>
      </button>
    </div>
    <div class="mt-5 w-80 max-w-full border-t pt-2">
      <CpuChoice />
    </div>
    <RecentPrograms class="mt-3 w-80 max-w-full" @clear="askClearRecent" />
  </div>
</template>
