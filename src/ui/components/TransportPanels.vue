<script setup lang="ts">
import { computed } from 'vue';
import { Binary, Cable, CircleHelp, Layers, ListOrdered } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { spoken } from '@/ui/hebrewText';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useStackShown } from '@/ui/usePanels';
import { usePreferences } from '@/ui/usePreferences';

const props = defineProps<{
  historyShown: boolean;
  devicesShown: boolean;
  bytesShown: boolean;
  /** Whether each switch is always named, or only where the bar has room for it. */
  named?: boolean;
  /** In a phone's sheet: two equal columns, each name under its icon, framed on or off. */
  stacked?: boolean;
}>();

const emit = defineEmits<{
  'update:historyShown': [shown: boolean];
  'update:devicesShown': [shown: boolean];
  'update:bytesShown': [shown: boolean];
}>();

const { messages } = useLanguage();
const m = computed(() => messages.value.transport.panels);
const { rtl } = useLanguageAttrs();

const { prediction } = usePreferences();
const stackShown = useStackShown();

const toggles = computed(() => [
  {
    label: m.value.history,
    icon: ListOrdered,
    shown: props.historyShown,
    flip: () => emit('update:historyShown', !props.historyShown)
  },
  {
    label: m.value.io,
    icon: Cable,
    shown: props.devicesShown,
    flip: () => emit('update:devicesShown', !props.devicesShown)
  },
  {
    label: m.value.machineCode,
    icon: Binary,
    shown: props.bytesShown,
    flip: () => emit('update:bytesShown', !props.bytesShown)
  },
  {
    label: m.value.stack,
    icon: Layers,
    shown: stackShown.value,
    flip: () => {
      stackShown.value = !stackShown.value;
    }
  },
  {
    label: m.value.guess,
    icon: CircleHelp,
    shown: prediction.value,
    flip: () => {
      prediction.value = !prediction.value;
    }
  }
]);
</script>

<!-- What the page shows, and whether a step asks first, apart from the controls that drive the program. -->
<template>
  <div
    class="toggle-group"
    :class="stacked ? 'grid w-full grid-cols-2' : { 'flex w-full flex-wrap': named }"
    role="group"
    :aria-label="spoken(m.group)"
  >
    <!-- Icons only where there is no room, so the name moves into the label and a tooltip. -->
    <Tooltip v-for="toggle in toggles" :key="toggle.label">
      <TooltipTrigger as-child>
        <Button
          variant="ghost"
          size="sm"
          class="px-2.5 pointer-coarse:h-11 pointer-coarse:min-w-11"
          :class="
            stacked
              ? 'h-14 min-w-0 flex-col gap-1 border-input px-1 text-xs last:odd:col-span-2 pointer-coarse:h-14'
              : { 'flex-1': named }
          "
          :aria-label="spoken(toggle.label)"
          v-bind="rtl"
          :aria-pressed="toggle.shown"
          @click="toggle.flip"
        >
          <component :is="toggle.icon" />
          <span :class="{ 'hidden xl:inline': !named }">{{ toggle.label }}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent v-if="!named" v-bind="rtl" class="xl:hidden">{{
        toggle.label
      }}</TooltipContent>
    </Tooltip>
  </div>
</template>
