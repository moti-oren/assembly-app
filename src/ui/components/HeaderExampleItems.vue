<script setup lang="ts">
import { computed } from 'vue';
import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';

defineProps<{
  /** The example programs of the architecture on show, by name. */
  examples: readonly { name: string; description: string }[];
}>();
defineEmits<{ load: [index: number] }>();

const { messages } = useLanguage();
const m = computed(() => messages.value.header);
/** An example's name and description are the core's own, and read in their own direction. */
const { auto } = useLanguageAttrs();
</script>

<!-- The example programs, as the items of a menu. -->
<template>
  <DropdownMenuLabel class="text-xs font-normal text-muted-foreground">
    {{ m.examplesHint }}
  </DropdownMenuLabel>
  <DropdownMenuSeparator />
  <DropdownMenuItem
    v-for="(example, index) in examples"
    :key="example.name"
    class="flex-col items-stretch gap-0.5 pointer-coarse:py-2.5"
    @select="$emit('load', index)"
  >
    <span class="font-medium" v-bind="auto">{{ example.name }}</span>
    <span class="text-xs text-muted-foreground" v-bind="auto">{{ example.description }}</span>
  </DropdownMenuItem>
</template>
