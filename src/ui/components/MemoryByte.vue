<script setup lang="ts">
import { computed } from 'vue';
import { formatHex } from '@/core/shared/numbers';
import { warmth } from '@/ui/memoryHeat';
import type { ValueChange } from '@/ui/stepDiff';
import ChangeMark from './ChangeMark.vue';
import RollingDigits from './RollingDigits.vue';
import WriteTip from './WriteTip.vue';

const props = defineProps<{
  address: number;
  value: number;
  /** Where it is, e.g. `$0200`. */
  label: string;
  /** What the last instruction wrote here, if it did. */
  change: ValueChange | null;
  /** How many instructions ago it was written, while that still shows. */
  age?: number;
  /** Set quietly, as a byte that holds nothing. */
  quiet: boolean;
  /** Pointed at here, or in the text beside the bytes. */
  pointed: boolean;
  /** Read or written by the last load or store. */
  accessed?: boolean;
  /**
   * The instructions executed so far, for a byte that still shows as written, and 0 for the rest: a
   * byte is drawn again only when something about it changed, not at every step.
   */
  tick: number;
}>();

const background = computed(() => warmth(props.age));
</script>

<!--
  One byte of a memory panel. It takes plain values and no slot, so that a step, which draws the
  panel again, leaves the bytes it did not touch as they are.
-->
<template>
  <WriteTip :change="change" :label="label">
    <ChangeMark
      :on="change?.unchanged === false"
      :written="change?.unchanged"
      :tick="tick"
      :data-loc="`mem:${address}`"
      :style="{ backgroundColor: background }"
      :class="{
        'byte-pointed': pointed,
        'font-semibold': age === 0,
        underline: accessed,
        'byte-zero': quiet,
        'flight-wait': age !== undefined
      }"
    >
      <RollingDigits :text="formatHex(value, 8)" />
      <span v-if="accessed" class="sr-only">(the last access)</span>
    </ChangeMark>
  </WriteTip>
</template>
