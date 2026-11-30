<script setup lang="ts" generic="Id extends string | number">
import { useTemplateRef } from 'vue';
import { Button } from '@/components/ui/button';
import { useListKeys } from '@/ui/useListKeys';

const props = defineProps<{
  /** What is being chosen, for a screen reader and over the choices when `titled`. */
  label: string;
  choices: readonly { id: Id; label: string }[];
  /** The choice that is on; null when none is. */
  chosen: Id | null;
  /** The choices that cannot be picked for what is on show; none when left out. */
  disabled?: readonly Id[];
  /** With its label written over the choices: where the section's own title does not say it. */
  titled?: boolean;
  /** The choices are names from the CPU, such as registers. */
  mono?: boolean;
  /**
   * Lays the choices out in this many equal columns, for a list too long for one row: its rows
   * then fill, where wrapping would leave the last choice alone on a line of its own.
   */
  columns?: number;
}>();
defineEmits<{ pick: [id: Id] }>();

const isOff = (id: Id): boolean => props.disabled?.includes(id) ?? false;

/** Tab lands on the choice that is on, or on the first that can be picked. */
function firstStop(): number {
  const on = props.choices.findIndex(({ id }) => id === props.chosen && !isOff(id));
  return on === -1 ? props.choices.findIndex(({ id }) => !isOff(id)) : on;
}

const keys = useListKeys(
  useTemplateRef<HTMLElement>('group'),
  () => props.choices.length,
  firstStop,
  (index) => !isOff(props.choices[index].id)
);
</script>

<!-- One choice among a few, in a topic's sidebar. -->
<template>
  <div>
    <h3 v-if="titled" class="mb-(--sublabel-gap) text-xs font-semibold">{{ label }}</h3>
    <div
      ref="group"
      class="toggle-group"
      :class="columns ? 'grid w-full' : 'flex-wrap'"
      :style="columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined"
      role="toolbar"
      :aria-label="label"
      @focusin="keys.onFocusin"
      @keydown="keys.onKeydown"
    >
      <Button
        v-for="(choice, index) in choices"
        :key="choice.id"
        variant="ghost"
        size="sm"
        class="h-7 text-xs pointer-coarse:h-11 pointer-coarse:min-w-11"
        :class="[columns ? 'px-1' : 'px-2.5', { 'font-mono': mono }]"
        :data-stop="index"
        :tabindex="keys.stop.value === index ? 0 : -1"
        :disabled="isOff(choice.id)"
        :aria-pressed="chosen === choice.id"
        @click="$emit('pick', choice.id)"
      >
        {{ choice.label }}
      </Button>
    </div>
  </div>
</template>
