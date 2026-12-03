<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import { Plus } from '@lucide/vue';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { architectureLabel } from '@/ui/architectures';
import { spoken } from '@/ui/hebrewText';
import { vContextMenu } from '@/ui/contextMenu';
import { movedTo, tabKeyAction } from '@/ui/tabKeys';
import { focusShownTab } from '@/ui/pageFocus';
import { tabSaid } from '@/ui/pageNews';
import { useTabMenus } from '@/ui/useTabMenus';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useTabs } from '@/ui/useTabs';
import TabItem from './TabItem.vue';

const { tabs, activeId, onStart, renamingId, show, close, rename, leaveStart } = useTabs();

const { messages } = useLanguage();
const m = computed(() => messages.value.tabs);

const { rtl } = useLanguageAttrs();

const { tabMenu, stripMenu } = useTabMenus();

const list = useTemplateRef('list');

const buttons = (): HTMLElement[] => [
  ...(list.value?.querySelectorAll<HTMLElement>('[data-tab]') ?? [])
];

/** The focus follows what took the place of a closed tab, whose button is gone. */
const focusActive = (): void => void nextTick(focusShownTab);

function closeTab(id: string): void {
  const held = list.value?.contains(document.activeElement) ?? false;
  close(id);
  if (held) focusActive();
}

function endRename(id: string, name: string | null): void {
  if (renamingId.value === id) renamingId.value = null;
  if (name !== null) rename(id, name);
}

function closeStart(): void {
  leaveStart();
  focusActive();
}

function onKeydown(event: KeyboardEvent): void {
  const action = tabKeyAction(event);
  const all = buttons();
  const at = all.indexOf(event.target as HTMLElement);
  if (!action || at < 0) return;
  event.preventDefault();
  const tab = tabs.value[at];
  if (action === 'rename') {
    if (tab) renamingId.value = tab.id;
  } else if (action === 'close') {
    if (tab) closeTab(tab.id);
    else closeStart();
  } else all[movedTo(action, at, all.length)]?.focus();
}

/** A wheel turns the strip sideways, which is the only way it scrolls. */
function onWheel(event: WheelEvent): void {
  if (list.value && event.deltaX === 0) list.value.scrollLeft += event.deltaY;
}

function showActive(): void {
  list.value
    ?.querySelector('.tab-item[data-active]')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
// The tab on show stays in sight, also in a strip that became narrower.
useResizeObserver(list, showActive);

/** Said when another tab comes on show: the page changes while the focus may stay where it was. */
const said = ref('');
watch(activeId, (id) => {
  void nextTick(showActive);
  const tab = tabs.value.find((each) => each.id === id);
  said.value = tabSaid(tab && { name: tab.name.value, architecture: tab.architecture }, m.value);
});
</script>

<!--
  The open tabs, over the stage: part of the shell, so it holds still as the page under it changes.
  The sidebar beside it belongs to the tab on show too, and names it in its Program panel.
-->
<template>
  <nav v-context-menu="stripMenu" class="tab-strip" :aria-label="spoken(m.strip.name)">
    <p class="sr-only" role="status">{{ said }}</p>
    <ul ref="list" class="tab-list" @keydown="onKeydown" @wheel.passive="onWheel">
      <TabItem
        v-for="tab in tabs"
        :key="tab.id"
        v-context-menu="() => tabMenu(tab.id)"
        :name="tab.name.value"
        :cpu="architectureLabel(tab.architecture)"
        :active="tab.id === activeId"
        :stop="tab.id === activeId"
        :renaming="tab.id === renamingId"
        @select="show(tab.id)"
        @close="closeTab(tab.id)"
        @rename="renamingId = tab.id"
        @renamed="endRename(tab.id, $event)"
      />
      <!-- The start page while there are tabs to go back to. -->
      <TabItem
        v-if="onStart"
        :name="m.newTab"
        :cpu="null"
        active
        stop
        @select="show(null)"
        @close="closeStart"
      />
    </ul>
    <Tooltip>
      <TooltipTrigger as-child>
        <button type="button" class="tab-new" :aria-label="spoken(m.newTab)" @click="show(null)">
          <Plus aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent v-bind="rtl">{{ m.newTab }}</TooltipContent>
    </Tooltip>
  </nav>
</template>
