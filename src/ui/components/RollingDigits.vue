<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { digitCells, digitDirections, type DigitCell, type DigitDirection } from '@/ui/digitCells';
import {
  enterDigit,
  leaveDigit,
  settleDigit,
  startDigit,
  type DigitMotion
} from '@/ui/digitMotion';
import { usePreferences } from '@/ui/usePreferences';

const props = withDefaults(
  defineProps<{
    text: string;
    /** `roll` slides a changed character like an odometer; `flip` turns it over like a bit. */
    effect?: 'roll' | 'flip';
    /** Same length as `text`: a '1' marks the character at that position as changed. */
    marks?: string;
    /** Shows 0s fainter than 1s, like unlit and lit lamps. */
    dimZeros?: boolean;
  }>(),
  { effect: 'roll', marks: '' }
);

const cells = computed<DigitCell[]>((before) => digitCells(props.text, props.marks, before));

// Added to, not replaced: a place keeps the way it last rolled.
const directions = reactive<Record<number, DigitDirection>>({});

watch(
  () => props.text,
  (next, previous) => Object.assign(directions, digitDirections(previous, next))
);

const { calm } = usePreferences();

// The motions are not Vue's own transition classes (`:css="false"` below): for each character that
// leaves, those read the layout of the whole page, which is most of what a step costs.
function motionOf(place: number): DigitMotion {
  return props.effect === 'flip' ? 'flip' : `roll-${directions[place] ?? 'up'}`;
}
</script>

<template>
  <!-- A true minus sign is drawn; a screen reader is more sure to say the plain one. -->
  <span class="sr-only">{{ text.replace('−', '-') }}</span><span aria-hidden="true"
    ><span
      v-for="cell in cells"
      :key="cell.place"
      class="digit"
      :class="{
        'digit-marked': cell.marked,
        'digit-off': dimZeros && cell.char === '0',
        'flight-wait': cell.waits
      }"
      ><Transition
        :css="false"
        @before-enter="(el) => calm || startDigit(el, motionOf(cell.place))"
        @enter="(el, done) => (calm ? done() : enterDigit(el, done))"
        @after-enter="settleDigit"
        @enter-cancelled="settleDigit"
        @leave="(el, done) => (calm ? done() : leaveDigit(el, motionOf(cell.place), done))"
        ><span :key="cell.char" class="digit-glyph">{{ cell.char }}</span></Transition
      ></span
    ></span
  >
</template>
