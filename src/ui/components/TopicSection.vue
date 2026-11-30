<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

defineProps<{ label: string }>();
</script>

<!-- One section of a topic's sidebar: a panel like the CPU's, which SidebarColumn wraps. -->
<template>
  <Card size="sm">
    <CardHeader>
      <CardTitle role="heading" aria-level="2">
        <h2>{{ label }}</h2>
      </CardTitle>
    </CardHeader>
    <!-- Made shorter it scrolls, and a browser then makes it a tab stop: named. -->
    <CardContent role="group" :aria-label="label">
      <slot />
    </CardContent>
  </Card>
</template>
