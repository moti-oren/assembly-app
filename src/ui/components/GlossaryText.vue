<script setup lang="ts">
import { computed } from 'vue';
import { markedParts, markTerms } from '@/ui/glossaryText';
import { glossaryTip } from '@/ui/glossaryView';
import { tip } from '@/ui/hoverTip';
import { useGlossary } from '@/ui/useGlossary';
import { useLanguage } from '@/ui/useLanguage';

const props = defineProps<{
  /** One block of text: each of its terms is marked the first time it stands. */
  text: string;
  /** The text's terms are only the ones marked by hand: in English it is not searched for terms. */
  markedOnly?: boolean;
}>();

const { isHebrew, glossaryHe } = useLanguage();
/** In Hebrew the terms are marked in the text by hand; in English they are found in it. */
const parts = computed(() => {
  if (isHebrew.value) return markedParts(props.text);
  return props.markedOnly ? [{ text: props.text }] : markTerms(props.text);
});
const { openAt } = useGlossary();

function open(id: string, event: MouseEvent): void {
  if (event.currentTarget instanceof HTMLElement) openAt(id, event.currentTarget);
}
</script>

<!--
  A text with the words the glossary explains marked: each is a button that says its explanation
  when pointed at or focused, and opens the glossary at its term when pressed. It is the contents
  of the element that holds the text, not an element of its own.
-->
<template>
  <template v-for="(part, index) in parts" :key="part.id ?? `text-${index}`">
    <button
      v-if="part.id"
      type="button"
      class="glossary-mark"
      aria-haspopup="dialog"
      v-bind="tip(glossaryTip(part.id, glossaryHe))"
      @click="open(part.id, $event)"
    >
      {{ part.text }}
    </button>
    <template v-else>{{ part.text }}</template>
  </template>
</template>
