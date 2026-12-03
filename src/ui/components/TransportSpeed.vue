<script setup lang="ts">
import { computed } from 'vue';
import { Gauge } from '@lucide/vue';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { spoken } from '@/ui/hebrewText';
import { isRunSpeed, RUN_SPEED_NAMES, type RunSpeed } from '@/ui/runSpeeds';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';

defineProps<{
  speed: RunSpeed;
  /** Whether the speed is always named, or only where the bar has room for it. */
  named?: boolean;
}>();

const emit = defineEmits<{ 'update:speed': [speed: RunSpeed] }>();

const { messages } = useLanguage();
const m = computed(() => messages.value.transport.speed);
/** The select's list is a portal: its direction and language go on its content. */
const { rtl } = useLanguageAttrs();

/** The select hands back whatever value its item had; only a known speed gets through. */
function setSpeed(value: unknown): void {
  if (isRunSpeed(value)) emit('update:speed', value);
}
</script>

<!-- How fast Run steps through the program. -->
<template>
  <Select :model-value="speed" :dir="rtl.dir" @update:model-value="setSpeed">
    <SelectTrigger
      size="sm"
      class="pointer-coarse:data-[size=sm]:h-11"
      :class="named ? 'w-full' : 'lg:min-w-24'"
      v-bind="rtl"
      :aria-label="spoken(m.name(m.labels[speed]))"
    >
      <!--
        The value alone ("Fast") does not say what it is the value of, so an icon says it. The word
        stays from a laptop's width up: an icon alone hides which speed is chosen.
      -->
      <SelectValue>
        <Gauge class="text-muted-foreground" aria-hidden="true" />
        <span :class="{ 'hidden lg:inline': !named }">{{ m.labels[speed] }}</span>
      </SelectValue>
    </SelectTrigger>
    <SelectContent v-bind="rtl">
      <SelectItem v-for="value in RUN_SPEED_NAMES" :key="value" :value="value">
        {{ m.labels[value] }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>
