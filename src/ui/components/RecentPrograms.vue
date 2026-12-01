<script setup lang="ts">
import { computed, nextTick } from 'vue';
import { History, X } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { architectureLabel } from '@/ui/architectures';
import { linesText, RECENT_SHOWN, type RecentProgram } from '@/ui/recentPrograms';
import { useOpenProgram } from '@/ui/useOpenProgram';
import { focusStage } from '@/ui/pageFocus';
import { useTabs } from '@/ui/useTabs';
import PageTooltip from './PageTooltip.vue';

const props = withDefaults(
  defineProps<{
    /** The class of a row, of the list it stands in. */
    rowClass?: string;
    /** How many are listed. */
    limit?: number;
  }>(),
  { rowClass: 'start-row', limit: RECENT_SHOWN }
);
const emit = defineEmits<{
  opened: [];
  /** Asks for the list to be cleared. */
  clear: [];
}>();

const { recentPrograms } = useTabs();
const { openRecent } = useOpenProgram();
const listed = computed(() => recentPrograms.value.slice(0, props.limit));

/** The row pressed goes with its list: the focus goes on to what it opened, if nothing took it. */
function open(entry: RecentProgram): void {
  openRecent(entry);
  emit('opened');
  void nextTick(() => {
    if (document.activeElement === document.body) focusStage();
  });
}
</script>

<!-- The programs worked on before that are not open now, the latest first. -->
<template>
  <section v-if="listed.length > 0" aria-label="Recent programs">
    <!-- The button's X ends where the rows' own text does, also in a finger's larger button. -->
    <div class="flex items-center justify-between gap-2 pr-1 pointer-coarse:pr-0">
      <h3 class="sheet-heading px-2">Recent</h3>
      <PageTooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="text-muted-foreground pointer-coarse:-mr-1.5 pointer-coarse:size-11"
            aria-label="Clear the recent programs"
            @click="emit('clear')"
          >
            <X />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Clear the recent programs</TooltipContent>
      </PageTooltip>
    </div>
    <ul>
      <li v-for="entry in listed" :key="entry.id">
        <button type="button" class="w-full" :class="rowClass" @click="open(entry)">
          <History aria-hidden="true" />
          <span class="min-w-0 truncate">{{ entry.name }}</span>
          <span class="ml-auto shrink-0 pl-2 text-xs text-muted-foreground">
            {{ architectureLabel(entry.architecture) }} · {{ linesText(entry) }}
          </span>
        </button>
      </li>
    </ul>
  </section>
</template>
