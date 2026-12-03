<script setup lang="ts">
import { computed } from 'vue';
import { spoken } from '@/ui/hebrewText';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';

defineProps<{
  /** The example programs of the architecture on show, by name. */
  examples: readonly { name: string; description: string }[];
}>();
defineEmits<{ load: [index: number] }>();

const { messages } = useLanguage();
const m = computed(() => messages.value.header);
/** An example's name and description are the core's own, and read in their own direction. */
const { auto } = useLanguageAttrs();
</script>

<!-- The example programs, as the scrolling list of a phone's sheet. -->
<template>
  <h3 class="sheet-heading">{{ m.examples }}</h3>
  <p class="px-1 text-xs text-muted-foreground">{{ m.examplesHint }}</p>
  <ul class="scroll-fade -mx-1 px-1" data-sheet-scroll :aria-label="spoken(m.examples)">
    <li v-for="(example, index) in examples" :key="example.name">
      <button type="button" class="sheet-row" @click="$emit('load', index)">
        <span class="flex min-w-0 flex-col gap-0.5">
          <span class="font-medium" v-bind="auto">{{ example.name }}</span>
          <span class="text-xs text-pretty text-muted-foreground" v-bind="auto">{{
            example.description
          }}</span>
        </span>
      </button>
    </li>
  </ul>
</template>
