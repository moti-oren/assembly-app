<script setup lang="ts">
import { formatLabel } from '@/core/shared/program';
import { Button } from '@/components/ui/button';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { useClearRecent } from '@/ui/useClearRecent';
import { useLayoutMode } from '@/ui/useLayoutMode';
import CpuChoice from './CpuChoice.vue';
import RecentPrograms from './RecentPrograms.vue';

const emit = defineEmits<{
  /** Asks for the examples menu. */
  examples: [];
}>();

const mode = useLayoutMode();
const { ask: askClearRecent } = useClearRecent();
</script>

<!-- What the program panel says while it has no lines: how to add one, and where else to start. -->
<template>
  <p class="mt-3 text-sm text-muted-foreground">
    Build an instruction and
    <span class="pointer-coarse:hidden">
      press <KbdGroup><Kbd>⇧</Kbd><Kbd>Enter</Kbd></KbdGroup>
    </span>
    <!-- A touch screen has no Shift+Enter: the button under the builder adds the line. -->
    <span class="hidden pointer-coarse:inline">
      tap <span class="font-medium text-foreground">Add at {{ formatLabel(0) }}</span>
    </span>
    to add it as a line, or
    <Button
      variant="link"
      size="sm"
      class="relative h-auto border-0 p-0 pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-['']"
      @click="emit('examples')"
      >start from an example</Button
    >.
  </p>
  <!-- A phone has no start page: the CPU is chosen where an empty program is. -->
  <div v-if="mode === 'phone'" class="-mx-2 mt-4">
    <CpuChoice row-class="sheet-row" />
  </div>
  <!-- Off a phone the start page lists them, beside the empty program. -->
  <RecentPrograms
    v-if="mode === 'phone'"
    class="-mx-2 mt-4"
    row-class="sheet-row"
    @clear="askClearRecent"
  />
</template>
