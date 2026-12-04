<script setup lang="ts">
import { computed } from 'vue';
import { ChevronRight, X } from '@lucide/vue';
import { spoken } from '@/ui/hebrewText';
import { tip } from '@/ui/hoverTip';
import type { SashValue } from '@/ui/sidebarColumn';
import { useTranslatedParts } from '@/ui/useLanguageAttrs';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import PageTooltip from './PageTooltip.vue';

/**
 * One panel of the sidebar, VS Code style: its header folds it away and opens it again (and
 * drags it, see SortableColumn.vue), a closable one has a close button, and the line above it
 * can be dragged to resize it. The arrow button is the panel's handle for moving it by keyboard.
 */
const props = defineProps<{
  label: string;
  collapsed: boolean;
  closable: boolean;
  /** Whether the line above it moves: only between two open panels. */
  resizable: boolean;
  /** Where that line stands between the two panels beside it. */
  sash: SashValue | null;
  /** What its close button says, when closing does more than hide it. */
  closeLabel?: string;
  /** A panel whose words are translated: its chrome reads in the page's language and direction. */
  translated?: boolean;
}>();

const { attrs, messages } = useTranslatedParts(() => props.translated);
const m = computed(() => messages.value.panel);

const emit = defineEmits<{
  toggle: [];
  close: [];
  resizeStart: [event: PointerEvent];
  resizeKey: [event: KeyboardEvent];
}>();

/** A click anywhere on the panel's header folds it, except on a control of its own. */
function onClick(event: MouseEvent): void {
  const target = event.target as HTMLElement;
  if (!target.closest('[data-slot="card-header"]')) return;
  if (target.closest('button, a, input, select, [role="button"]')) return;
  emit('toggle');
}
</script>

<template>
  <div
    class="sidebar-section"
    :data-state="props.collapsed ? 'collapsed' : 'open'"
    @click="onClick"
  >
    <div
      v-if="resizable"
      class="sidebar-sash"
      role="separator"
      aria-orientation="horizontal"
      tabindex="0"
      :aria-label="spoken(m.resize(label))"
      :aria-valuenow="sash?.now"
      :aria-valuemin="sash?.min"
      :aria-valuemax="sash?.max"
      :aria-valuetext="sash ? spoken(m.resizeValue(sash.now)) : undefined"
      v-bind="{ ...attrs, ...tip(m.resizeTip) }"
      @pointerdown="emit('resizeStart', $event)"
      @keydown="emit('resizeKey', $event)"
    />
    <button
      type="button"
      class="sidebar-toggle"
      data-sortable-handle
      aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
      v-bind="{ ...attrs, ...tip(m.moveTip) }"
      :aria-expanded="!collapsed"
      :aria-label="spoken(collapsed ? m.expand(label) : m.collapse(label))"
      @click.stop="emit('toggle')"
    >
      <ChevronRight aria-hidden="true" />
    </button>
    <PageTooltip v-if="closable">
      <TooltipTrigger as-child>
        <button
          type="button"
          class="sidebar-close"
          v-bind="attrs"
          :aria-label="spoken(closeLabel ?? m.close(label))"
          @click.stop="emit('close')"
        >
          <X aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent v-bind="attrs">{{ closeLabel ?? m.closeTip(label) }}</TooltipContent>
    </PageTooltip>
    <slot />
  </div>
</template>
