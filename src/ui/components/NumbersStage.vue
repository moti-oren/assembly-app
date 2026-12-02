<script setup lang="ts">
import { computed } from 'vue';
import { vContextMenu } from '@/ui/contextMenu';
import { isComparison } from '@/ui/numbersCompare';
import { CONDITION_SETS } from '@/ui/numbersConditions';
import { flagsBothScales, lensLesson, lensTitle } from '@/ui/numbersView';
import { useLayoutMode } from '@/ui/useLayoutMode';
import type { NumbersView } from '@/ui/useNumbersView';
import { usePageArchitecture } from '@/ui/usePageSession';
import NumbersArithmetic from './NumbersArithmetic.vue';
import NumbersBcd from './NumbersBcd.vue';
import NumbersCompare from './NumbersCompare.vue';
import NumbersExtension from './NumbersExtension.vue';
import NumbersShift from './NumbersShift.vue';
import NumbersValue from './NumbersValue.vue';
import StageSection from './StageSection.vue';

const props = defineProps<{ view: NumbersView }>();

const { lens } = props.view;
const mode = useLayoutMode();
const architecture = usePageArchitecture();
const request = computed(() => lens.request.value);
const solution = computed(() => lens.solution.value);
</script>

<!-- The drawing of the number topic: what the operation means as numbers. -->
<template>
  <StageSection v-context-menu="'numbers'" :title="lensTitle(request)" label="The numbers">
    <template #lesson>
      {{ lensLesson(request, flagsBothScales(lens.view.value)) }}
      Press a bit of an input to flip it.
    </template>
    <div>
      <NumbersArithmetic
        v-if="(request.kind === 'add' || request.kind === 'subtract') && 'unsigned' in solution"
        :lens="lens"
        :request="request"
        :solution="solution"
        :with-extra="mode === 'phone'"
      />
      <NumbersExtension
        v-else-if="request.kind === 'extend' && 'fill' in solution"
        :lens="lens"
        :request="request"
        :solution="solution"
      />
      <NumbersBcd
        v-else-if="request.kind === 'bcd' && 'digits' in solution"
        :lens="lens"
        :request="request"
        :solution="solution"
      />
      <NumbersShift
        v-else-if="request.kind === 'shift' && 'scales' in solution"
        :lens="lens"
        :request="request"
        :solution="solution"
      />
      <NumbersValue
        v-else-if="request.kind === 'value' && 'readings' in solution"
        :lens="lens"
        :request="request"
        :solution="solution"
      />
    </div>
  </StageSection>

  <!-- Two numbers with one taken from the other are two numbers compared. -->
  <NumbersCompare
    v-if="isComparison(lens.view.value) && 'unsigned' in solution"
    :conditions="CONDITION_SETS[architecture]"
    :solution="solution"
  />

  <p
    v-if="flagsBothScales(lens.view.value)"
    class="max-w-prose px-4 py-(--pane-section-py) text-xs text-pretty text-muted-foreground"
  >
    The CPU does one thing to the bits, whatever they stand for. The flags are how it leaves both
    answers for the program to pick from.
  </p>
</template>
