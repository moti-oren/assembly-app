<script setup lang="ts" generic="Instruction extends ProgramInstruction">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import { ChevronRight } from '@lucide/vue';
import { formatBytes } from '@/core/shared/numbers';
import { formatLabel, isLabel, type ProgramInstruction } from '@/core/shared/program';
import { Card, CardContent } from '@/components/ui/card';
import { vContextMenu, type MenuContent } from '@/ui/contextMenu';
import { isApple } from '@/ui/platform';
import type { CodePlace, LineCode } from '@/ui/programCode';
import { useClipboardCopy } from '@/ui/useClipboardCopy';
import { usePreferences } from '@/ui/usePreferences';
import { useProgramKeys } from '@/ui/useProgramKeys';
import { rowAfterRemove } from '@/ui/programKeys';
import { programLineMenu } from '@/ui/programLineMenu';
import { PROGRAM_ROW } from '@/ui/programRows';
import { canMove, moveRefusal } from '@/ui/programLock';
import type { LineChange } from '@/ui/programNews';
import type { ProgramSource } from '@/ui/useProgramLines';
import { useProgramNews } from '@/ui/useProgramNews';
import ProgramEmpty from './ProgramEmpty.vue';
import ProgramHeader from './ProgramHeader.vue';
import ProgramLine from './ProgramLine.vue';
import ProgramNotes from './ProgramNotes.vue';

const props = withDefaults(
  defineProps<{
    program: Instruction[];
    /** The CPU of the program, said where nothing else on show says it. */
    cpuName: string;
    /** What the tab of this program is called; empty before there is one. */
    tab: string;
    /** How the architecture writes an instruction. */
    format: (instruction: Instruction) => string;
    /** The machine code of each line, shown beside it. */
    code: LineCode[];
    /** Where a line's code sits, as the tooltip says it. */
    codePlace: CodePlace;
    /**
     * A line's address, written short beside its label, where the CPU names lines by address (its
     * PC, the stack, its errors). Left out where the instruction pointer is the line itself.
     */
    lineAddress?: CodePlace | null;
    ip: number;
    /** Line new instructions are inserted before; null = the end. */
    insertAt: number | null;
    /** The program line executed last, if the last instruction came from the program. */
    lastLine: number | null;
    finished: boolean;
    /** The example the program was loaded from, while it is still that program. */
    source?: ProgramSource | null;
    /** The line being edited in the builder, if one is. */
    editingLine?: number | null;
    /** True when lines were moved under a program that has already run. */
    stale?: boolean;
    /** The last move or delete of a line, from here or from the command palette. */
    lastChange?: LineChange | null;
    /** Lines at the top that are given by a challenge: shown, and not edited, moved or deleted. */
    locked?: number;
  }>(),
  { source: null, editingLine: null, lastChange: null, locked: 0, lineAddress: null }
);

const emit = defineEmits<{
  clear: [];
  remove: [index: number];
  /** Asks for a line to be loaded into the builder, which will replace it. */
  edit: [index: number];
  /** Asks for the line at `from` to be moved to `to`. */
  move: [from: number, to: number];
  /** Asks for the CPU to be reset, from the notice of a program edited while running. */
  reset: [];
  /** Asks for the machine code of a line to be taken apart. */
  inspect: [index: number];
  /** Asks for the examples menu, from the empty program's prompt. */
  examples: [];
  'update:insertAt': [index: number | null];
}>();

const insertionPoint = computed(() => props.insertAt ?? props.program.length);

/** Lines some jump or call points at; they get a visible label. */
const targets = computed(() => {
  const set = new Set<number>();
  for (const instruction of props.program) {
    for (const operand of instruction.operands) {
      if (isLabel(operand)) set.add(operand.target);
    }
  }
  return set;
});

const list = ref<HTMLElement | null>(null);
/** Where the IP marker sits inside the list; it slides there instead of jumping. */
const marker = ref<{ top: number; height: number } | null>(null);

const { copy } = useClipboardCopy();
const { calm } = usePreferences();

function placeMarker(): void {
  const lines = list.value;
  const row = lines?.querySelector<HTMLElement>(
    `[data-row="${props.finished ? 'end' : props.ip}"]`
  );
  // A row with no height is a panel out of sight (another view of a phone): no marker to draw.
  if (!lines || !row || row.offsetHeight === 0) {
    marker.value = null;
    return;
  }
  marker.value = { top: row.offsetTop, height: row.offsetHeight };

  const bottom = row.offsetTop + row.offsetHeight;
  // With fewer animations asked for, the list jumps to the line instead of sliding there.
  const behavior = calm.value ? 'auto' : 'smooth';
  if (row.offsetTop < lines.scrollTop) {
    lines.scrollTo({ top: row.offsetTop - 4, behavior });
  } else if (bottom > lines.scrollTop + lines.clientHeight) {
    lines.scrollTo({ top: bottom - lines.clientHeight + 4, behavior });
  }
}

onMounted(placeMarker);
// A phone's view coming back into sight gives the rows their height again.
useResizeObserver(list, placeMarker);
watch(() => [props.ip, props.finished, props.program, props.insertAt], placeMarker, {
  flush: 'post'
});

// A refused move changes nothing at all, so why it was refused is said too.
const { said, announce } = useProgramNews({
  program: () => props.program,
  insertAt: () => props.insertAt,
  lastChange: () => props.lastChange
});

/**
 * Moves a line and takes the focus along. The rows are redrawn in place, so the control that
 * was focused now belongs to another line: the same control of the moved line is focused.
 */
function move(from: number, to: number, action: string): void {
  emit('move', from, to);
  void nextTick(() => {
    const row = list.value?.querySelector<HTMLElement>(`[data-row="${to}"]`);
    // The menu button is in every row at every width; the others are not.
    const control =
      row?.querySelector<HTMLElement>(`[data-action="${action}"]`) ??
      row?.querySelector<HTMLElement>('[data-action="more"]');
    control?.focus();
  });
}

/**
 * Removes a line. Its buttons go with it, so the focus goes to the same place in the line that
 * takes its place, or the line above when it was the last; with no line left, to the list.
 */
function remove(index: number): void {
  emit('remove', index);
  void nextTick(() => {
    const at = rowAfterRemove(index, props.program.length);
    const row = list.value?.querySelector<HTMLElement>(`[data-row="${at}"]`);
    const control = row?.querySelector<HTMLElement>('[data-action="more"]');
    (control ?? list.value)?.focus();
  });
}

/** A line's context menu: what its own menu offers, moving the focus as that does. */
function lineMenu(index: number): MenuContent {
  const line = {
    index,
    length: props.program.length,
    locked: props.locked,
    insertAt: props.insertAt,
    code: props.code[index] ? machineCode(index) : null
  };
  return programLineMenu(
    line,
    {
      edit: () => emit('edit', index),
      moveUp: () => move(index, index - 1, 'more'),
      moveDown: () => move(index, index + 1, 'more'),
      insertAbove: () => emit('update:insertAt', index),
      inspect: () => emit('inspect', index),
      remove: () => remove(index),
      copy: (text, what) => void copy(text, what)
    },
    isApple
  );
}

const keys = useProgramKeys({
  list,
  length: () => props.program.length,
  locked: () => props.locked,
  next: () => props.ip,
  move: ({ from, to }, action) => {
    // A given line stays where it is, and nothing moves in above it. The program itself would
    // refuse the move too: asking here keeps the focus where it is, and says why.
    if (canMove(from, to, props.locked)) move(from, to, action);
    else announce(moveRefusal(from, props.locked));
  }
});

function machineCode(index: number): string {
  return formatBytes(props.code[index].bytes);
}
</script>

<template>
  <Card>
    <ProgramHeader
      :cpu-name="cpuName"
      :tab="tab"
      :lines="program.length"
      :finished="finished"
      :next="ip"
      @clear="emit('clear')"
    />

    <CardContent v-context-menu="'program'">
      <ProgramNotes :source="source" :tab="tab" :stale="stale" @reset="emit('reset')" />
      <p class="sr-only" aria-live="polite">{{ said }}</p>
      <!--
        The instruction's column takes the width of its lines, up to 28 characters: a longer line is
        cut (its title gives it whole), so one long line does not push every line's bytes out. A
        narrow panel drops the bytes, which have a panel of their own, before it cuts a line.
      -->
      <ol
        ref="list"
        tabindex="-1"
        data-fill
        class="well relative grid max-h-80 grid-cols-[1.25rem_minmax(2.75rem,auto)_fit-content(28ch)_minmax(0,1fr)_auto] content-start gap-x-1 overflow-y-auto rounded-lg py-1 font-mono text-code lg:max-h-112"
        aria-label="Program lines"
        @focusin="keys.onFocusin"
        @focusout="keys.onFocusout"
        @keydown.capture="keys.onKeydown"
      >
        <li
          v-if="marker"
          class="ip-marker pointer-events-none absolute inset-x-0 top-0 flex items-center pl-2 transition-[translate,height] duration-300 ease-out calm:transition-none"
          :style="{ translate: `0 ${marker.top}px`, height: `${marker.height}px` }"
          aria-hidden="true"
        >
          <ChevronRight class="size-4 text-pointer" />
        </li>
        <template v-for="(instruction, index) in program" :key="index">
          <li v-if="insertionPoint === index && insertAt !== null" class="col-span-full px-2">
            <button
              type="button"
              class="flex w-full items-center gap-2 py-0.5 font-sans text-xs pointer-coarse:min-h-11 text-muted-foreground hover:text-foreground"
              @click="emit('update:insertAt', null)"
            >
              <span class="h-px flex-1 border-t border-dashed border-foreground/40" />
              new lines go here ·
              <span class="underline underline-offset-2">add at the end instead</span>
            </button>
          </li>
          <ProgramLine
            v-context-menu="() => lineMenu(index)"
            :index="index"
            :text="format(instruction)"
            :code="code[index]"
            :code-place="codePlace"
            :line-address="lineAddress"
            :next="ip === index"
            :ran-last="lastLine === index"
            :editing="editingLine === index"
            :target="targets.has(index)"
            :locked="index < locked"
            :stop="keys.stopOf(index)"
            :can-move-up="index > locked"
            :can-move-down="index < program.length - 1"
            @edit="emit('edit', index)"
            @move-up="move(index, index - 1, 'more')"
            @move-down="move(index, index + 1, 'more')"
            @insert-above="emit('update:insertAt', index)"
            @inspect="emit('inspect', index)"
            @remove="remove(index)"
          />
        </template>
        <li :class="PROGRAM_ROW" data-row="end" :aria-current="finished ? 'step' : undefined">
          <span />
          <span
            class="text-xs"
            :class="[
              targets.has(program.length)
                ? 'font-semibold text-foreground'
                : 'text-muted-foreground',
              { 'text-right': lineAddress }
            ]"
            >{{ formatLabel(program.length) }}{{ targets.has(program.length) ? ':' : '' }}</span
          >
          <span class="font-sans text-xs text-muted-foreground">end of program</span>
        </li>
      </ol>

      <ProgramEmpty v-if="program.length === 0" @examples="emit('examples')" />
    </CardContent>
  </Card>
</template>
