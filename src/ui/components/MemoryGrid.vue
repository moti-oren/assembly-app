<script setup lang="ts" generic="Byte">
import { ref } from 'vue';
import { columnGap } from '@/ui/memoryColumns';
import { cellAt, keptNews, keptPlace, type GridCell, type GridRow } from '@/ui/memoryGrid';
import { useGridKeys } from '@/ui/useGridKeys';
import { useKeptFocus } from '@/ui/useKeptFocus';

const props = defineProps<{
  rows: GridRow<Byte>[];
  /** How many bytes a row holds, as the panel counted them for the room it has. */
  columns: number;
  /** What the column of the rows' headings is called: `address`, `offset`. */
  heading: string;
  /** Whether the bytes are also written as text beside them, where there is room. */
  text: boolean;
}>();

defineSlots<{
  /** A byte, drawn in its cell. */
  byte(scope: { cell: GridCell<Byte> }): unknown;
}>();

/** What is pointed at, by the mouse or the focus: the `point` of a cell, or null. */
const pointed = defineModel<number | null>('pointed', { required: true });

/** The box the table is drawn in: its width decides how many bytes a row holds. */
const well = ref<HTMLElement | null>(null);

// The bytes are a grid for the keyboard too: the byte with the focus is pointed at.
const grid = useGridKeys(well, () => ({ rows: props.rows.length, columns: props.columns }), {
  point: (row, column) => {
    pointed.value = props.rows[row]?.cells[column]?.point ?? null;
  },
  unpoint: () => {
    pointed.value = null;
  }
});

/**
 * The cells are kept by their place, not by the byte in them: when the window moves (an address
 * typed, a place, a command) the cell with the focus stays, points at the byte now in it, and says
 * which. A cell that goes, as when a narrower panel holds fewer bytes a row, hands the focus to the
 * one at the same row and column.
 */
const said = ref('');
useKeptFocus(
  well,
  () => [props.rows, props.columns] as const,
  ([, before]) => {
    const place = keptPlace(grid.stop.value, before, props.columns, props.rows.length);
    const element = well.value?.querySelector<HTMLElement>(`[data-cell="${place}"]`);
    if (element && document.activeElement !== element)
      return element.focus({ preventScroll: true });
    const cell = cellAt(props.rows, props.columns, place);
    const news = keptNews(cell, pointed.value);
    if (news) said.value = news;
    pointed.value = cell?.point ?? null;
  }
);

/** For the panel: it counts its columns from the width of this box. */
defineExpose({ well });
</script>

<!--
  A memory panel's table of bytes, the same for every CPU: one stop for Tab with the arrows among
  the bytes, and the byte pointed at lit in the text beside them too. The panel draws each byte.
-->
<template>
  <div ref="well" class="overflow-auto px-2.5 py-1.5 max-sm:px-1.5">
    <!-- The byte now under the focus, when the window moved and the focus stayed. -->
    <p class="sr-only" aria-live="polite">{{ said }}</p>
    <table
      class="w-full font-mono text-xs whitespace-nowrap min-[100rem]:max-w-4xl"
      role="grid"
      aria-label="Memory, a byte in each cell: the arrows move between them"
    >
      <thead>
        <tr class="text-muted-foreground">
          <th class="py-1 pr-3 text-left font-normal max-sm:pr-1.5">{{ heading }}</th>
          <th
            v-for="column in columns"
            :key="column"
            class="px-0.5 py-1 text-center font-normal"
            :class="{
              'pl-3': columnGap(column - 1) === 'wide',
              'pl-2': columnGap(column - 1) === 'narrow'
            }"
          >
            {{ (column - 1).toString(16).toUpperCase() }}
          </th>
          <th v-if="text" class="py-1 pl-3 text-left font-normal" aria-hidden="true">ascii</th>
        </tr>
      </thead>
      <tbody @mouseleave="grid.onLeave" @focusout="grid.onLeave" @keydown="grid.onKey">
        <tr v-for="(row, rowIndex) in rows" :key="rowIndex">
          <th class="py-0.5 pr-3 text-left font-normal text-muted-foreground max-sm:pr-1.5">
            {{ row.heading }}
          </th>
          <td
            v-for="(cell, column) in row.cells"
            :key="column"
            class="rounded-xs px-0.5 py-0.5 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11"
            :class="{
              'pl-3': columnGap(column) === 'wide',
              'pl-2': columnGap(column) === 'narrow',
              'font-semibold': cell.region === 'code',
              'underline decoration-dotted underline-offset-2': cell.region === 'device'
            }"
            :data-cell="rowIndex * columns + column"
            :tabindex="grid.stop.value === rowIndex * columns + column ? 0 : -1"
            :aria-label="cell.label"
            :data-tip="cell.tip"
            @focus="grid.onCellFocus(rowIndex, column)"
            @mouseenter="pointed = cell.point"
          >
            <slot name="byte" :cell="cell" />
          </td>
          <!-- The bytes again as text, for the eye: each cell already says its byte. -->
          <td
            v-if="text"
            class="py-0.5 pl-3 whitespace-pre text-muted-foreground"
            aria-hidden="true"
          >
            <span
              v-for="(cell, column) in row.cells"
              :key="column"
              :class="{ 'byte-pointed': pointed === cell.point }"
              @mouseenter="pointed = cell.point"
              >{{ cell.char }}</span
            >
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
