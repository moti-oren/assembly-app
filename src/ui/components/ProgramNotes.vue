<script setup lang="ts">
import { Button } from '@/components/ui/button';
import type { ProgramSource } from '@/ui/useProgramLines';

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
</script>

<!-- What is said over the lines: what the program is for, and that it was edited while running. -->
<template>
  <!-- What the lines below are for: without it a loaded example is only code. -->
  <p v-if="source" class="mb-2 px-3.5 text-xs leading-4 text-muted-foreground">
    <template v-if="source.name !== tab">
      <span class="font-medium text-foreground">{{ source.name }}</span> ·
    </template>
    {{ source.description }}
  </p>
  <!-- The stack and the registers still hold places from before the edit: say so once. -->
  <!-- The region is there before its text: a status that arrives whole is often not read. -->
  <div role="status">
    <p v-if="stale" class="mb-2 px-3.5 text-xs leading-4 text-muted-foreground">
      Edited after it started running: a return address the CPU already holds may now point at
      another line.
      <Button
        variant="link"
        size="sm"
        class="relative h-auto border-0 p-0 text-xs pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-['']"
        @click="emit('reset')"
        >Reset</Button
      >
      to run it from the start.
    </p>
  </div>
</template>
