<script setup lang="ts">
import { computed } from 'vue';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import type { ProgramSource } from '@/ui/useProgramLines';
import GlossaryText from './GlossaryText.vue';

defineProps<{
  /** The example the program was loaded from, while it is still that program. */
  source: ProgramSource | null;
  /** What the tab of this program is called. */
  tab: string;
  /** True when lines were moved under a program that has already run. */
  stale?: boolean;
}>();

const emit = defineEmits<{
  /** Asks for the CPU to be reset, to run the edited program from its start. */
  reset: [];
}>();

const { messages } = useLanguage();
const m = computed(() => messages.value.program.stale);
/** An example's name and description come from the core, in English. */
const { ltr } = useLanguageAttrs();
</script>

<!-- What is said over the lines: what the program is for, and that it was edited while running. -->
<template>
  <!-- What the lines below are for: without it a loaded example is only code. -->
  <p v-if="source" class="mb-2 px-3.5 text-xs leading-4 text-muted-foreground">
    <template v-if="source.name !== tab">
      <span class="font-medium text-foreground" v-bind="ltr">{{ source.name }}</span> ·
    </template>
    <span v-bind="ltr">{{ source.description }}</span>
  </p>
  <!-- The stack and the registers still hold places from before the edit: say so once. -->
  <!-- The region is there before its text: a status that arrives whole is often not read. -->
  <div role="status">
    <p v-if="stale" class="mb-2 px-3.5 text-xs leading-4 text-muted-foreground">
      <GlossaryText :text="m.before" marked-only />{{ ' ' }}
      <Button
        variant="link"
        size="sm"
        class="relative h-auto border-0 p-0 text-xs pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-['']"
        @click="emit('reset')"
        >{{ m.button }}</Button
      >
      {{ m.after }}
    </p>
  </div>
</template>
