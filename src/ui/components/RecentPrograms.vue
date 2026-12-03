<script setup lang="ts">
import { computed, nextTick } from 'vue';
import { History, X } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { architectureLabel } from '@/ui/architectures';
import { spoken } from '@/ui/hebrewText';
import { lineCount, RECENT_SHOWN, type RecentProgram } from '@/ui/recentPrograms';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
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
const { messages } = useLanguage();
const m = computed(() => messages.value.startPage);
/** The list reads right to left in Hebrew, and so do its tooltips, portals; a program's name is its own. */
const { rtl, auto } = useLanguageAttrs();
const listed = computed(() => recentPrograms.value.slice(0, props.limit));

const linesOf = (entry: RecentProgram): string => m.value.lines(lineCount(entry));
const summaryOf = (entry: RecentProgram): string =>
  m.value.recent.summary(architectureLabel(entry.architecture), linesOf(entry));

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
  <section v-if="listed.length > 0" v-bind="rtl" :aria-label="spoken(m.recent.name)">
    <!-- The list's X heads the column of the rows' own, also in a finger's larger buttons. -->
    <div class="flex items-center justify-between gap-2 pe-1 pointer-coarse:pe-0">
      <h3 class="sheet-heading px-2">{{ m.recent.heading }}</h3>
      <PageTooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="text-muted-foreground pointer-coarse:size-11"
            :class="inset ? '' : 'pointer-coarse:-me-1.5'"
            :aria-label="spoken(m.recent.clear)"
            @click="emit('clear', undefined)"
          >
            <X />
          </Button>
        </TooltipTrigger>
        <TooltipContent v-bind="rtl">{{ m.recent.clear }}</TooltipContent>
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
          class="w-full pe-9 group-hover/recent:bg-muted group-hover/recent:text-foreground pointer-coarse:pe-11"
          :class="rowClass"
          :aria-label="spoken(`${entry.name} ${summaryOf(entry)}`)"
          data-recent-row
          @click="open(entry)"
        >
          <History aria-hidden="true" />
          <span class="min-w-0 truncate" v-bind="auto">{{ entry.name }}</span>
          <span class="ms-auto shrink-0 ps-2 text-xs text-muted-foreground">
            {{ summaryOf(entry) }}
          </span>
        </button>
        <PageTooltip>
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="icon-sm"
              class="absolute inset-y-0 end-1 my-auto text-muted-foreground opacity-0 group-hover/recent:opacity-100 group-has-focus-visible/recent:opacity-100 hover:bg-background dark:hover:bg-background pointer-coarse:size-11 pointer-coarse:opacity-100 calm:transition-none"
              :class="inset ? 'pointer-coarse:end-0' : 'pointer-coarse:-end-1.5'"
              :aria-label="
                spoken(
                  m.recent.remove(entry.name, architectureLabel(entry.architecture), linesOf(entry))
                )
              "
              @click="emit('clear', entry)"
            >
              <X />
            </Button>
          </TooltipTrigger>
          <TooltipContent v-bind="rtl">{{ m.recent.removeTip }}</TooltipContent>
        </PageTooltip>
      </li>
    </ul>
  </section>
</template>
