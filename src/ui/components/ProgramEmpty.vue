<script setup lang="ts">
import { computed } from 'vue';
import { formatLabel } from '@/core/shared/program';
import { Button } from '@/components/ui/button';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { useClearRecent } from '@/ui/useClearRecent';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useLayoutMode } from '@/ui/useLayoutMode';
import CpuChoice from './CpuChoice.vue';
import RecentPrograms from './RecentPrograms.vue';

const emit = defineEmits<{
  /** Asks for the examples menu. */
  examples: [];
}>();

const mode = useLayoutMode();
const { ask: askClearRecent } = useClearRecent();
const { messages } = useLanguage();
const m = computed(() => messages.value.program.empty);
/** The keys stay as they are written, left to right, inside the Hebrew sentence. */
const { ltr } = useLanguageAttrs();
</script>

<!-- What the program panel says while it has no lines: how to add one, and where else to start. -->
<template>
  <p class="mt-3 text-sm text-muted-foreground">
    {{ m.build }}
    <span class="pointer-coarse:hidden">
      {{ m.press }} <KbdGroup v-bind="ltr"><Kbd>⇧</Kbd><Kbd>Enter</Kbd></KbdGroup>
    </span>
    <!-- A touch screen has no Shift+Enter: the button under the builder adds the line. -->
    <span class="hidden pointer-coarse:inline">
      {{ m.tap }}
      <span class="font-medium text-foreground">{{
        messages.builder.actions.add(formatLabel(0))
      }}</span>
    </span>
    {{ m.toAdd }}
    <Button
      variant="link"
      size="sm"
      class="relative h-auto border-0 p-0 pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-['']"
      @click="emit('examples')"
      >{{ m.example }}</Button>.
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
