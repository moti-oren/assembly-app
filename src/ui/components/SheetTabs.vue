<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue';
import { Plus, X } from '@lucide/vue';
import { architectureLabel } from '@/ui/architectures';
import { spoken } from '@/ui/hebrewText';
import { focusShownTab } from '@/ui/pageFocus';
import { RECENT_LIMIT, type RecentProgram } from '@/ui/recentPrograms';
import { useClearRecent } from '@/ui/useClearRecent';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useTabs } from '@/ui/useTabs';
import { useTopic } from '@/ui/useTopic';
import BottomSheet from './BottomSheet.vue';
import RecentPrograms from './RecentPrograms.vue';

const open = defineModel<boolean>('open', { required: true });

const { messages } = useLanguage();
const m = computed(() => messages.value.tabs);
const { rtl, ltr, auto } = useLanguageAttrs();

const { tabs, activeId, onStart, show, close } = useTabs();
const { topic } = useTopic();
const { ask: askClearRecent } = useClearRecent();

const rows = useTemplateRef('rows');

/** The row of a closed tab is gone: the focus goes to the one that took its place. */
function closeTab(id: string, index: number): void {
  close(id);
  void nextTick(() => {
    const closers = rows.value?.querySelectorAll<HTMLElement>('[data-close-tab]') ?? [];
    const next = closers[Math.min(index, closers.length - 1)];
    // With no tab left, a row that opens something comes before the X beside their heading.
    const row = rows.value?.querySelector<HTMLElement>('li button');
    (next ?? row ?? rows.value?.querySelector<HTMLElement>('button'))?.focus();
  });
}

/** Whether the sheet closes because it led somewhere, rather than because it was dismissed. */
let led = false;
/** What it closes to ask about removing, if anything: one dialog at a time. */
let clearing: { entry?: RecentProgram } | null = null;
watch(open, (isOpen) => {
  if (!isOpen) return;
  led = false;
  clearing = null;
});

/**
 * Dismissed, the focus goes to the menu's button, since the row that opened the sheet went with
 * the menu; otherwise to the page the sheet led to.
 */
function onCloseAutoFocus(event: Event): void {
  event.preventDefault();
  if (led) focusShownTab();
  else document.querySelector<HTMLElement>('[data-tabs-opener]')?.focus();
  // Asked once the focus is placed, so a "keep" leaves it there.
  if (clearing) askClearRecent(clearing.entry);
}

function clearFromSheet(entry?: RecentProgram): void {
  clearing = { entry };
  open.value = false;
}

function leave(): void {
  led = true;
  open.value = false;
}

/** Shows a tab, or with null a blank CPU to begin in. */
function go(id: string | null): void {
  leave();
  show(id);
  if (id === null) topic.value = 'cpu';
}
</script>

<!-- A phone's tabs, which has no strip of them and no start page: the open ones, and the recent. -->
<template>
  <BottomSheet
    v-model:open="open"
    :title="m.sheet.title"
    :description="spoken(m.sheet.description)"
    translated
    @close-auto-focus="onCloseAutoFocus"
  >
    <div
      ref="rows"
      class="scroll-fade -mx-2.5 -mt-1 flex min-h-0 flex-col gap-2 px-2.5 pt-1"
      data-sheet-scroll
    >
      <ul v-if="tabs.length > 0" :aria-label="spoken(m.sheet.open)">
        <li v-for="(tab, index) in tabs" :key="tab.id" class="flex items-center">
          <button
            type="button"
            v-bind="rtl"
            class="sheet-row min-w-0"
            :class="{ 'font-semibold': tab.id === activeId }"
            :aria-current="tab.id === activeId ? 'page' : undefined"
            @click="go(tab.id)"
          >
            <span v-bind="auto" class="min-w-0 truncate">{{ tab.name.value }}</span>
            <span
              v-bind="ltr"
              class="ms-auto shrink-0 ps-2 text-xs font-normal text-muted-foreground"
            >
              {{ architectureLabel(tab.architecture) }}
            </span>
          </button>
          <button
            type="button"
            v-bind="rtl"
            class="sheet-row w-11 shrink-0 justify-center"
            :aria-label="spoken(m.item.close(tab.name.value))"
            data-close-tab
            @click="closeTab(tab.id, index)"
          >
            <X aria-hidden="true" />
          </button>
        </li>
      </ul>
      <button v-if="!onStart" v-bind="rtl" type="button" class="sheet-row" @click="go(null)">
        <Plus aria-hidden="true" />
        {{ m.newTab }}
      </button>
      <RecentPrograms
        row-class="sheet-row"
        :limit="RECENT_LIMIT"
        inset
        @opened="leave"
        @clear="clearFromSheet"
      />
    </div>
  </BottomSheet>
</template>
