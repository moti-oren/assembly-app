<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStageLevel, useStageSection } from '@/ui/useStageSections';

const props = defineProps<{
  title: string;
  /** What the section is, for a screen reader, where its title changes with what is on show. */
  label?: string;
  /** What the command palette calls it, where that is another name: it goes there by it. */
  place?: string;
}>();
defineSlots<{
  default?: () => unknown;
  /** A quiet remark beside the title. */
  aside?: () => unknown;
  /** What the section teaches, in a sentence or two under its title. */
  lesson?: () => unknown;
}>();

const level = useStageLevel();
useStageSection(
  useTemplateRef<HTMLElement>('section'),
  () => props.place ?? props.label ?? props.title
);
</script>

<!--
  One section of a topic's stage: a panel between hairlines like the CPU's, so every page keeps
  the same rhythm (surfaces.css).
-->
<template>
  <section
    ref="section"
    class="outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
    tabindex="-1"
    :aria-label="label ?? title"
  >
    <Card size="sm">
      <CardHeader>
        <CardTitle role="heading" :aria-level="level">
          <component :is="`h${level}`">{{ title }}</component>
        </CardTitle>
        <CardAction v-if="$slots.aside" class="text-xs text-muted-foreground">
          <slot name="aside" />
        </CardAction>
      </CardHeader>
      <CardContent class="flex flex-col gap-3">
        <p
          v-if="$slots.lesson"
          class="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground"
        >
          <slot name="lesson" />
        </p>
        <slot />
      </CardContent>
    </Card>
  </section>
</template>
