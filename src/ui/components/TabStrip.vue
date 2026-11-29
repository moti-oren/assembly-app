<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue';
import { Plus } from '@lucide/vue';
import { architectureLabel } from '@/ui/architectures';
import { movedTo, tabKeyAction } from '@/ui/tabKeys';
import { focusStage } from '@/ui/useStartPage';
import { useTabs } from '@/ui/useTabs';
import TabItem from './TabItem.vue';

const { tabs, activeId, onStart, renamingId, show, close, rename, leaveStart } = useTabs();

const list = useTemplateRef('list');

const buttons = (): HTMLElement[] => [
  ...(list.value?.querySelectorAll<HTMLElement>('[data-tab]') ?? [])
];

/** The focus follows what took the place of a closed tab, whose button is gone. */
function focusActive(): void {
  void nextTick(() => {
    const current = list.value?.querySelector<HTMLElement>('[data-tab][aria-current]');
    if (current) current.focus();
    else focusStage();
  });
}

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

watch(
  activeId,
  () =>
    void nextTick(() =>
      list.value
        ?.querySelector('.tab-item[data-active]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    ),
  { immediate: true }
);
</script>

<!--
  The open tabs, over the stage: part of the shell, so it holds still as the page under it changes.
  The sidebar beside it belongs to the tab on show too, and names it in its Program panel.
-->
<template>
  <nav class="tab-strip" aria-label="Open tabs">
    <ul ref="list" class="tab-list" @keydown="onKeydown" @wheel.passive="onWheel">
      <TabItem
        v-for="tab in tabs"
        :key="tab.id"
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
        name="New tab"
        :cpu="null"
        active
        stop
        @select="show(null)"
        @close="closeStart"
      />
    </ul>
    <button type="button" class="tab-new" aria-label="New tab" title="New tab" @click="show(null)">
      <Plus aria-hidden="true" />
    </button>
  </nav>
</template>
