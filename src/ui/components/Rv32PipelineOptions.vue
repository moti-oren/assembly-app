<script setup lang="ts">
import { computed } from 'vue';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { spoken } from '@/ui/hebrewText';
import { isPredictor, predictorLabel, PREDICTOR_OPTIONS } from '@/ui/rv32Pipeline';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useRv32Pipeline } from '@/ui/useRv32Pipeline';

const { forwarding, predictor } = useRv32Pipeline();
const { messages } = useLanguage();
const m = computed(() => messages.value.rv32Pipeline);
/** The menu's list is a portal: it gets the direction and language the panel has. */
const { rtl: attrs } = useLanguageAttrs();

/** The select hands back whatever value its item had; only a known predictor gets through. */
function setPredictor(value: unknown): void {
  if (isPredictor(value)) predictor.value = value;
}
</script>

<!-- What the pipeline on show is built with: forwarding, and the branch predictor. -->
<template>
  <!-- A switch drawn as one: a track and a thumb, so it reads as something to flip. -->
  <button
    type="button"
    role="switch"
    class="group/switch inline-flex h-5 items-center gap-1.5 rounded-full pe-1 text-2xs font-medium outline-none pointer-coarse:h-11 focus-visible:ring-3 focus-visible:ring-ring/50"
    :class="forwarding ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'"
    :aria-checked="forwarding"
    aria-describedby="forwarding-hint"
    :data-tip="m.options.forwardingHint"
    @click="forwarding = !forwarding"
  >
    <span
      class="relative h-3.5 w-6 shrink-0 rounded-full transition-colors calm:transition-none"
      :class="forwarding ? 'bg-foreground' : 'bg-wire group-hover/switch:bg-muted-foreground'"
      aria-hidden="true"
    >
      <span
        class="absolute top-0.5 start-0.5 size-2.5 rounded-full bg-background shadow-(--shadow-thumb) transition-transform calm:transition-none"
        :class="{ 'ltr:translate-x-2.5 rtl:-translate-x-2.5': forwarding }"
      />
    </span>
    {{ m.options.forwarding }}
    <!-- The tip is a pointer's alone: this says the same to a screen reader. -->
    <span id="forwarding-hint" class="sr-only">
      {{ spoken(m.options.forwardingHint) }}
    </span>
  </button>
  <!-- A menu, not a row of buttons: the view toggle beside it stays the header's one switch. -->
  <Select :model-value="predictor" :dir="attrs.dir" @update:model-value="setPredictor">
    <SelectTrigger
      size="sm"
      class="h-5 gap-1 border-0 bg-transparent px-1 text-2xs font-medium shadow-none focus-visible:outline-1 focus-visible:outline-(--field-focus) focus-visible:outline-solid data-[size=sm]:h-5 pointer-coarse:data-[size=sm]:h-11 dark:bg-transparent"
      :aria-label="spoken(m.options.predictorName(predictorLabel(predictor, m)))"
      aria-describedby="predictor-hint"
      :data-tip="m.predictors[predictor].info"
    >
      <SelectValue>
        <span class="text-muted-foreground">{{ m.options.predictor }}</span>
        {{ predictorLabel(predictor, m) }}
      </SelectValue>
    </SelectTrigger>
    <SelectContent v-bind="attrs">
      <SelectItem v-for="option in PREDICTOR_OPTIONS" :key="option.value" :value="option.value">
        <span class="flex flex-col">
          {{ m.predictors[option.value].label }}
          <span class="text-xs text-muted-foreground">{{ m.predictors[option.value].info }}</span>
        </span>
      </SelectItem>
    </SelectContent>
  </Select>
  <span id="predictor-hint" class="sr-only">{{ spoken(m.predictors[predictor].info) }}</span>
</template>
