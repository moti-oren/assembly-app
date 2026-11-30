<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOverflows } from '@/ui/useOverflows';

defineProps<{
  label: string;
  /** Whether the section is only read: nothing in it takes the focus. */
  readOnly: boolean;
}>();

const card = useTemplateRef<{ $el: HTMLElement }>('card');
const content = useTemplateRef<HTMLElement>('content');
const overflows = useOverflows(
  computed(() => card.value?.$el ?? null),
  content
);
/** One that no longer scrolls keeps its tab stop while it holds the focus, which would be lost. */
const focused = ref(false);
</script>

<!-- One section of a topic's sidebar: a panel like the CPU's, which SidebarColumn wraps. -->
<template>
  <Card size="sm">
    <CardHeader>
      <CardTitle role="heading" aria-level="2">{{ label }}</CardTitle>
    </CardHeader>
    <!--
      It scrolls when the section is short. With nothing in it to focus, the keyboard scrolls it
      from a tab stop of its own, which not every browser makes of what scrolls.
    -->
    <CardContent
      ref="card"
      role="group"
      :aria-label="label"
      :tabindex="readOnly && (overflows || focused) ? 0 : undefined"
      class="outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      @focus="focused = true"
      @blur="focused = false"
    >
      <div ref="content"><slot /></div>
    </CardContent>
  </Card>
</template>
