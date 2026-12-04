<script setup lang="ts">
import { computed } from 'vue';
import { Lock } from '@lucide/vue';
import { formatBytes } from '@/core/shared/numbers';
import { formatLabel } from '@/core/shared/program';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { spoken } from '@/ui/hebrewText';
import { cutTip, tip } from '@/ui/hoverTip';
import type { CodePlace, LineAddress, LineCode } from '@/ui/programCode';
import { codeButtonLabel, PROGRAM_ROW } from '@/ui/programRows';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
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
  lineAddress: LineAddress | null;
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

const { messages } = useLanguage();
const m = computed(() => messages.value.program);
/** The row is a table of code, left to right; what is said in Hebrew in it, and its portals, read right to left. */
const { rtl, ltr } = useLanguageAttrs();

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
        :data-tip="m.row.ranLast"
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
      ><span :data-loc="`line:${index}`" v-bind="ltr">{{ text }}</span></span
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
            :aria-label="spoken(codeButtonLabel(label, bytes, code, m.row))"
            @click="emit('inspect')"
          >
            {{ bytes }}
          </button>
        </TooltipTrigger>
        <TooltipContent v-bind="rtl">
          <template v-if="code.problem"
            ><span v-bind="ltr">{{ code.problem }}</span
            >{{ ' ' }}</template
          >
          {{ m.row.codeTip(codePlace(code.address, m.place)) }}
        </TooltipContent>
      </PageTooltip>
    </span>
    <span v-else />
    <!-- Placed by name: on a phone the machine code is not drawn, and takes no column. -->
    <span
      v-if="locked"
      class="col-start-5 flex size-6 items-center justify-center justify-self-end text-muted-foreground pointer-coarse:size-11"
      v-bind="tip(m.row.givenTip)"
    >
      <Lock class="size-3.5" aria-hidden="true" />
      <span class="sr-only">{{ spoken(m.row.locked) }}</span>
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
