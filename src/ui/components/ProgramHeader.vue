<script setup lang="ts">
import { Trash2 } from '@lucide/vue';
import { formatLabel } from '@/core/shared/program';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cutTip } from '@/ui/hoverTip';
import { useLayoutMode } from '@/ui/useLayoutMode';
import PageTooltip from './PageTooltip.vue';

defineProps<{
  /** The CPU of the program, said where nothing else on show says it. */
  cpuName: string;
  /** What the tab of this program is called; empty before there is one. */
  tab: string;
  /** How many lines the program has. */
  lines: number;
  finished: boolean;
  /** The line that runs next. */
  next: number;
}>();

const emit = defineEmits<{ clear: [] }>();

const mode = useLayoutMode();
</script>

<!-- The program panel's header: whose program it is, where it is at, and clearing it. -->
<template>
  <CardHeader>
    <CardTitle role="heading" aria-level="2" class="truncate" v-bind="cutTip(tab)">
      Program
      <!-- A phone has no strip of tabs to say which CPU this is. -->
      <span v-if="mode === 'phone'" class="font-normal text-muted-foreground"
        >· {{ cpuName }}{{ ' ' }}</span
      >
      <!-- The sidebar is this tab's, as the stage is: the strip is over the stage alone. -->
      <span v-if="tab" class="font-normal text-muted-foreground">· {{ tab }}</span>
    </CardTitle>
    <CardDescription>
      <template v-if="lines === 0">No lines yet</template>
      <template v-else-if="finished">Finished</template>
      <template v-else>Next: {{ formatLabel(next) }}</template>
    </CardDescription>
    <CardAction class="flex items-center gap-1">
      <PageTooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="pointer-coarse:size-11 max-md:relative max-md:-mr-0.5 max-md:size-5 max-md:pointer-coarse:size-5 max-md:pointer-coarse:after:absolute max-md:pointer-coarse:after:-inset-3 max-md:pointer-coarse:after:content-['']"
            aria-label="Clear the program"
            :disabled="lines === 0"
            @click="emit('clear')"
          >
            <Trash2 />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Clear the program</TooltipContent>
      </PageTooltip>
    </CardAction>
  </CardHeader>
</template>
