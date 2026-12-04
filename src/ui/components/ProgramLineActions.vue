<script setup lang="ts">
import { computed, ref, type Component } from 'vue';
import { ArrowDown, ArrowUp, ArrowUpToLine, Binary, Ellipsis, Pencil, X } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { spoken } from '@/ui/hebrewText';
import { isApple } from '@/ui/platform';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useLayoutMode } from '@/ui/useLayoutMode';
import BottomSheet from './BottomSheet.vue';
import PageTooltip from './PageTooltip.vue';

const props = defineProps<{
  /** The line as the program names it: `L3`. */
  label: string;
  /** The control that is the list's stop for Tab, when it is one of this line's. */
  stop: string | null;
  /** Whether there is a line above, and one below, to move past. */
  canMoveUp: boolean;
  canMoveDown: boolean;
  /** Whether the line has machine code to take apart. */
  canInspect: boolean;
}>();

const emit = defineEmits<{
  edit: [];
  moveUp: [];
  moveDown: [];
  insertAbove: [];
  inspect: [];
  remove: [];
}>();

const mode = useLayoutMode();
const { messages } = useLanguage();
const m = computed(() => messages.value.program);
/** The menu and the tooltips are portals and read right to left; the keys stay as they are written. */
const { rtl, ltr } = useLanguageAttrs();
/** A phone's sheet of the same actions, in place of the menu. */
const sheetOpen = ref(false);

const ALT = isApple ? '⌥' : 'Alt';

type Action = 'edit' | 'moveUp' | 'moveDown' | 'insertAbove' | 'inspect' | 'remove';

interface Item {
  action: Action;
  label: string;
  icon: Component;
  disabled?: boolean;
  shortcut?: string;
}

const items = computed<Item[]>(() => [
  { action: 'edit', label: m.value.actions.edit, icon: Pencil },
  {
    action: 'moveUp',
    label: m.value.actions.moveUp,
    icon: ArrowUp,
    disabled: !props.canMoveUp,
    shortcut: `${ALT} ↑`
  },
  {
    action: 'moveDown',
    label: m.value.actions.moveDown,
    icon: ArrowDown,
    disabled: !props.canMoveDown,
    shortcut: `${ALT} ↓`
  },
  { action: 'insertAbove', label: m.value.actions.insertAbove, icon: ArrowUpToLine },
  // Always here: the bytes beside the line are not drawn where they do not fit.
  {
    action: 'inspect',
    label: m.value.actions.inspect,
    icon: Binary,
    disabled: !props.canInspect
  }
]);

function run(action: Action): void {
  // Every action is an event of the same name, with nothing to say.
  (emit as (event: Action) => void)(action);
}

/**
 * Editing, moving and deleting send the focus somewhere: to the builder, along with the moved line,
 * or to the line that takes the deleted one's place.
 * The menu takes the focus back to its button as it closes, which would undo that, so these
 * wait for the menu or the sheet to close and then run in place of its own focus move.
 */
const MOVES_FOCUS: ReadonlySet<Action> = new Set(['edit', 'moveUp', 'moveDown', 'remove']);
let pending: Action | null = null;

function choose(action: Action): void {
  sheetOpen.value = false;
  if (MOVES_FOCUS.has(action)) pending = action;
  else run(action);
}

function onCloseAutoFocus(event: Event): void {
  const action = pending;
  pending = null;
  if (!action) return;
  event.preventDefault();
  run(action);
}
</script>

<!--
  What can be done to one program line. With a mouse, editing and deleting are a click away and
  the rest is in the menu; a touch screen has room for the menu alone, which holds everything.
-->
<template>
  <span
    role="toolbar"
    :aria-label="spoken(m.line.toolbar(label))"
    class="flex opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 has-data-[state=open]:opacity-100 pointer-coarse:opacity-100"
  >
    <PageTooltip>
      <TooltipTrigger as-child>
        <Button
          variant="ghost"
          size="icon-xs"
          class="pointer-coarse:hidden"
          data-action="edit"
          :tabindex="stop === 'edit' ? 0 : -1"
          :aria-label="spoken(m.line.edit(label))"
          @click="emit('edit')"
        >
          <Pencil />
        </Button>
      </TooltipTrigger>
      <TooltipContent v-bind="rtl">{{ m.line.editTip }}</TooltipContent>
    </PageTooltip>
    <!-- On a phone the same actions rise in a sheet, clear of the bar at the foot. -->
    <template v-if="mode === 'phone'">
      <Button
        variant="ghost"
        size="icon-xs"
        class="pointer-coarse:size-11"
        data-action="more"
        :tabindex="stop === 'more' ? 0 : -1"
        :aria-label="spoken(m.line.more(label))"
        aria-haspopup="dialog"
        :aria-expanded="sheetOpen"
        @click="sheetOpen = true"
      >
        <Ellipsis />
      </Button>
      <BottomSheet
        v-model:open="sheetOpen"
        :title="m.line.toolbar(label)"
        :description="spoken(m.line.sheetDescription)"
        translated
        @close-auto-focus="onCloseAutoFocus"
      >
        <div>
          <button
            v-for="item in items"
            :key="item.action"
            type="button"
            class="sheet-row"
            :disabled="item.disabled"
            @click="choose(item.action)"
          >
            <component :is="item.icon" aria-hidden="true" />
            {{ item.label }}
          </button>
        </div>
        <div class="border-t pt-2">
          <button type="button" class="sheet-row text-destructive" @click="choose('remove')">
            <X class="text-destructive!" aria-hidden="true" />
            {{ m.actions.delete }}
          </button>
        </div>
      </BottomSheet>
    </template>
    <DropdownMenu v-else :dir="rtl.dir">
      <DropdownMenuTrigger as-child>
        <Button
          variant="ghost"
          size="icon-xs"
          class="pointer-coarse:size-11"
          data-action="more"
          :tabindex="stop === 'more' ? 0 : -1"
          :aria-label="spoken(m.line.more(label))"
        >
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        v-bind="rtl"
        align="end"
        class="min-w-52"
        @close-auto-focus="onCloseAutoFocus"
      >
        <DropdownMenuItem
          v-for="item in items"
          :key="item.action"
          class="pointer-coarse:py-2.5"
          :disabled="item.disabled"
          @select="choose(item.action)"
        >
          <component :is="item.icon" />
          {{ item.label }}
          <DropdownMenuShortcut
            v-if="item.shortcut"
            v-bind="ltr"
            class="touch:hidden rtl:mr-auto rtl:ml-0"
            >{{ item.shortcut }}</DropdownMenuShortcut
          >
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          class="pointer-coarse:py-2.5"
          @select="choose('remove')"
        >
          <X />
          {{ m.actions.delete }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <PageTooltip>
      <TooltipTrigger as-child>
        <Button
          variant="ghost"
          size="icon-xs"
          class="hover:text-destructive pointer-coarse:hidden"
          data-action="remove"
          :tabindex="stop === 'remove' ? 0 : -1"
          :aria-label="spoken(m.line.remove(label))"
          @click="emit('remove')"
        >
          <X />
        </Button>
      </TooltipTrigger>
      <TooltipContent v-bind="rtl">{{ m.line.removeTip }}</TooltipContent>
    </PageTooltip>
  </span>
</template>
