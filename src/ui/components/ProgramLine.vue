<script setup lang="ts">
import { computed } from 'vue';
import { Lock } from '@lucide/vue';
import { formatBytes } from '@/core/shared/numbers';
import { formatLabel } from '@/core/shared/program';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cutTip, tip } from '@/ui/hoverTip';
import type { CodePlace, LineCode } from '@/ui/programCode';
import { codeButtonLabel, PROGRAM_ROW } from '@/ui/programRows';
import PageTooltip from './PageTooltip.vue';
import ProgramLineActions from './ProgramLineActions.vue';

const props = defineProps<{
  index: number;
  /** The instruction as the architecture writes it. */
  text: string;
  /** Its machine code; none while the program cannot be assembled. */
  code: LineCode | undefined;
  /** Where a line's code sits, as the tooltip says it. */
  codePlace: CodePlace;
  /** Its address, written short beside its label, where the CPU names lines by address. */
  lineAddress: CodePlace | null;
  /** Whether it runs next, which the marker over the list shows. */
  next: boolean;
  /** Whether it ran last. */
  ranLast: boolean;
  /** Whether it is the line being edited in the builder. */
  editing: boolean;
  /** Whether a jump or a call points at it, which gives it a label. */
  target: boolean;
  /** Given by a challenge: shown, and not edited, moved or deleted. */
  locked: boolean;
  /** The control of the line that is the list's stop for Tab, if one is. */
  stop: string | null;
  /** Whether there is a line above, and one below, it can move past. */
  canMoveUp: boolean;
  canMoveDown: boolean;
}>();

const emit = defineEmits<{
  edit: [];
  moveUp: [];
  moveDown: [];
  insertAbove: [];
  inspect: [];
  remove: [];
}>();

const label = computed(() => formatLabel(props.index));
const bytes = computed(() => (props.code ? formatBytes(props.code.bytes) : ''));
</script>

<!-- One line of the program: its label, the instruction, its machine code and its buttons. -->
<template>
  <li
    :class="[
      PROGRAM_ROW,
      next ? '' : 'hover:bg-muted/60',
      { 'inset-ring inset-ring-foreground/40': editing }
    ]"
    :data-row="index"
    :aria-current="next ? 'step' : undefined"
  >
    <!-- The line that ran last, unless the IP marker already sits on it. -->
    <span class="flex justify-center" aria-hidden="true">
      <span
        v-if="ranLast && !next"
        class="size-1.5 rounded-full bg-muted-foreground"
        data-tip="Ran last"
      />
    </span>
    <span
      class="text-xs whitespace-nowrap"
      :class="[
        target ? 'font-semibold text-foreground' : 'text-muted-foreground',
        { 'text-right': lineAddress }
      ]"
      ><span
        v-if="lineAddress && code"
        class="mr-1.5 font-normal text-muted-foreground tabular-nums"
        >{{ lineAddress(code.address) }}<span class="sr-only">, </span></span
      >{{ label }}{{ target ? ':' : '' }}</span
    >
    <!-- A finger cannot hover for the rest: on a touch screen a long line wraps instead. -->
    <span
      class="truncate pointer-coarse:whitespace-normal pointer-coarse:break-words"
      :class="{ 'font-semibold': ranLast }"
      v-bind="cutTip(text)"
      ><span :data-loc="`line:${index}`">{{ text }}</span></span
    >
    <!-- Whole or not at all: the cell is measured, and bytes it cannot fit are not drawn. -->
    <span v-if="code" class="line-code" :data-bytes="code.bytes.length">
      <PageTooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            data-action="code"
            :tabindex="stop === 'code' ? 0 : -1"
            class="rounded-sm pr-1 pl-3 text-left text-xs whitespace-nowrap pointer-coarse:leading-11 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            :class="code.problem ? 'text-destructive' : 'text-muted-foreground'"
            :aria-label="codeButtonLabel(label, bytes, code)"
            @click="emit('inspect')"
          >
            {{ bytes }}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <template v-if="code.problem">{{ code.problem }} </template>
          Machine code at {{ codePlace(code.address) }}. Click to take it apart.
        </TooltipContent>
      </PageTooltip>
    </span>
    <span v-else />
    <!-- Placed by name: on a phone the machine code is not drawn, and takes no column. -->
    <span
      v-if="locked"
      class="col-start-5 flex size-6 items-center justify-center justify-self-end text-muted-foreground pointer-coarse:size-11"
      v-bind="tip('Given by the challenge: it stays as it is')"
    >
      <Lock class="size-3.5" aria-hidden="true" />
      <span class="sr-only">Locked</span>
    </span>
    <!--
      With a mouse the buttons show only on hover, so they take no column: they sit over
      the line's end, and the line keeps its whole width. On a touch screen they stay.
    -->
    <ProgramLineActions
      v-else
      class="col-start-5 justify-self-end pointer-fine:absolute pointer-fine:inset-y-0 pointer-fine:right-1 pointer-fine:items-center pointer-fine:rounded-sm pointer-fine:bg-inset"
      :label="label"
      :stop="stop"
      :can-move-up="canMoveUp"
      :can-move-down="canMoveDown"
      :can-inspect="!!code"
      @edit="emit('edit')"
      @move-up="emit('moveUp')"
      @move-down="emit('moveDown')"
      @insert-above="emit('insertAbove')"
      @inspect="emit('inspect')"
      @remove="emit('remove')"
    />
  </li>
</template>
