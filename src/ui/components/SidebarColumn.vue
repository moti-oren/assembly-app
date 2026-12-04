<script setup lang="ts" generic="K extends string">
import { computed, nextTick, useTemplateRef } from 'vue';
import { vContextMenu, type MenuContent } from '@/ui/contextMenu';
import { inPanelHeader, panelMenu } from '@/ui/panelMenu';
import { isApple } from '@/ui/platform';
import { panelAbove, type SidebarState } from '@/ui/sidebarColumn';
import { useLayoutReset } from '@/ui/useLayoutReset';
import { useSashValues } from '@/ui/useSashValues';
import { useSidebarResize } from '@/ui/useSidebarResize';
import SidebarSection from './SidebarSection.vue';
import SortableColumn from './SortableColumn.vue';

/**
 * The sidebar of every page, a CPU's or a topic's: a column of panels the user can reorder,
 * collapse to their headers, close where the page allows it and, on a wide screen, resize, the
 * open ones sharing the pane's height between them. How big each is, is the page's (`state`).
 */
const props = defineProps<{
  /** What the column holds, for a screen reader. */
  label: string;
  keys: K[];
  labels: Record<K, string>;
  state: SidebarState<K>;
  closable: readonly K[];
  /** What closing a panel is called, where it is more than hiding it. */
  closeLabels?: Partial<Record<K, string>>;
  /** The panels whose words are translated, and what each is called in the page's language. */
  names?: Partial<Record<K, string>>;
}>();

const emit = defineEmits<{
  move: [key: K, to: number];
  close: [key: K];
}>();

defineSlots<Record<K, () => unknown>>();

// SortableColumn is generic, so its instance type is not inferred; only its element is used.
const column = useTemplateRef<{ $el: HTMLElement }>('column');

function panelOf(key: K): HTMLElement | null {
  return column.value?.$el.querySelector<HTMLElement>(`[data-sortable="${key}"]`) ?? null;
}

const resize = useSidebarResize<K>(
  () => props.state,
  (key) => panelOf(key)?.getBoundingClientRect().height ?? 0
);

const open = computed(() => props.keys.filter((key) => !props.state.isCollapsed(key)));
const layout = useLayoutReset();

/** A panel's context menu, opened from its header: what the header itself does. */
function headerMenu(key: K, index: number): (target: Element) => MenuContent | null {
  return (target) => {
    if (!inPanelHeader(target)) return null;
    const panel = {
      label: props.labels[key],
      index,
      count: props.keys.length,
      collapsed: props.state.isCollapsed(key),
      closable: props.closable.includes(key),
      closeLabel: props.closeLabels?.[key]
    };
    const actions = {
      toggle: () => props.state.toggle(key),
      close: () => close(key),
      move: (to: number) => emit('move', key, to),
      resetLayout: layout.reset,
      layoutIsDefault: layout.isDefault.value
    };
    return panelMenu(panel, actions, isApple);
  };
}

/**
 * Closes a panel. Its buttons go with it, so the focus goes to the header of the panel that took
 * its place, or of the one above when it was the last: never to the page behind.
 */
function close(key: K): void {
  const index = props.keys.indexOf(key);
  emit('close', key);
  void nextTick(() => {
    const toggles = column.value?.$el.querySelectorAll<HTMLElement>('.sidebar-toggle') ?? [];
    toggles[Math.min(index, toggles.length - 1)]?.focus();
  });
}

/** The line above each panel, as the panel above it: null where no line can move. */
const uppers = computed(() =>
  props.keys.map((_, index) => panelAbove(props.keys, index, props.state.isCollapsed))
);

const sashValues = useSashValues<K>(
  () => props.state,
  () => props.keys,
  uppers,
  panelOf
);

function startResize(event: PointerEvent, index: number): void {
  const upper = uppers.value[index];
  if (upper !== null) resize.start(event, open.value, upper, props.keys[index]);
}

function resizeByKey(event: KeyboardEvent, index: number): void {
  const upper = uppers.value[index];
  if (upper !== null) resize.onKey(event, open.value, upper, props.keys[index]);
}
</script>

<template>
  <SortableColumn
    ref="column"
    role="region"
    :aria-label="label"
    :keys="keys"
    :labels="labels"
    :item-style="state.styleOf"
    @move="(key, to) => emit('move', key, to)"
  >
    <template v-for="(key, index) in keys" :key="key" #[key]>
      <SidebarSection
        v-context-menu="headerMenu(key, index)"
        :label="names?.[key] ?? labels[key]"
        :translated="names?.[key] !== undefined"
        :collapsed="state.isCollapsed(key)"
        :closable="closable.includes(key)"
        :close-label="closeLabels?.[key]"
        :resizable="uppers[index] !== null"
        :sash="sashValues[index] ?? null"
        @toggle="state.toggle(key)"
        @close="close(key)"
        @resize-start="startResize($event, index)"
        @resize-key="resizeByKey($event, index)"
      >
        <slot :name="key" />
      </SidebarSection>
    </template>
  </SortableColumn>
</template>
