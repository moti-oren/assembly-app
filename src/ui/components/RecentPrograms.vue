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
    /** The X buttons keep to the list's edge under a finger too, in line with its other X. */
    inset?: boolean;
  }>(),
  { rowClass: 'start-row', limit: RECENT_SHOWN, inset: false }
);
const emit = defineEmits<{
  opened: [];
  /** Asks for one program to be removed from the list, or with none for the whole list. */
  clear: [entry?: RecentProgram];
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
    <!-- The list's X heads the column of the rows' own, also in a finger's larger buttons. -->
    <div class="flex items-center justify-between gap-2 pr-1 pointer-coarse:pr-0">
      <h3 class="sheet-heading px-2">Recent</h3>
      <PageTooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="text-muted-foreground pointer-coarse:size-11"
            :class="inset ? '' : 'pointer-coarse:-mr-1.5'"
            aria-label="Clear the recent programs"
            @click="emit('clear', undefined)"
          >
            <X />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Clear the recent programs</TooltipContent>
      </PageTooltip>
    </div>
    <ul>
      <!--
        The row's own X stands under the one of the list, in room the row keeps for it. A pointer
        shows it by resting on the row and a keyboard by coming to it; a finger always sees it.
      -->
      <li v-for="entry in listed" :key="entry.id" class="group/recent relative">
        <button
          type="button"
          class="w-full pr-9 group-hover/recent:bg-muted group-hover/recent:text-foreground pointer-coarse:pr-11"
          :class="rowClass"
          data-recent-row
          @click="open(entry)"
        >
          <History aria-hidden="true" />
          <span class="min-w-0 truncate">{{ entry.name }}</span>
          <span class="ml-auto shrink-0 pl-2 text-xs text-muted-foreground">
            {{ architectureLabel(entry.architecture) }} · {{ linesText(entry) }}
          </span>
        </button>
        <PageTooltip>
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="icon-sm"
              class="absolute inset-y-0 right-1 my-auto text-muted-foreground opacity-0 group-hover/recent:opacity-100 group-has-focus-visible/recent:opacity-100 hover:bg-background dark:hover:bg-background pointer-coarse:size-11 pointer-coarse:opacity-100 calm:transition-none"
              :class="inset ? 'pointer-coarse:right-0' : 'pointer-coarse:-right-1.5'"
              :aria-label="`Remove ${entry.name}, ${architectureLabel(entry.architecture)}, ${linesText(entry)}, from the recent programs`"
              @click="emit('clear', entry)"
            >
              <X />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Remove from the list</TooltipContent>
        </PageTooltip>
      </li>
    </ul>
  </section>
</template>
