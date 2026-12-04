<script setup lang="ts">
import { computed } from 'vue';
import { Trash2 } from '@lucide/vue';
import { formatLabel } from '@/core/shared/program';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { spoken } from '@/ui/hebrewText';
import { partCutTip } from '@/ui/hoverTip';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useLayoutMode } from '@/ui/useLayoutMode';
import PageTooltip from './PageTooltip.vue';

const props = defineProps<{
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
const { messages, isHebrew } = useLanguage();
const m = computed(() => messages.value.program);
/** The tooltip is a portal; the CPU's name is English, the tab's is the user's own, whatever it is written in. */
const { rtl, ltr, auto } = useLanguageAttrs();
/**
 * In Hebrew the title is a row (`rtl:flex`): the words and the CPU stay whole and the tab's name
 * alone is cut, at its own end, so the tip of the cut is on that name and not on the title.
 */
const titleTip = computed(() => partCutTip(isHebrew.value, false, props.tab));
const nameTip = computed(() => partCutTip(isHebrew.value, true, props.tab));
</script>

<!-- The program panel's header: whose program it is, where it is at, and clearing it. -->
<template>
  <CardHeader>
    <CardTitle role="heading" aria-level="2" class="truncate rtl:flex rtl:gap-1" v-bind="titleTip">
      {{ m.title }}
      <!-- A phone has no strip of tabs to say which CPU this is. -->
      <span v-if="mode === 'phone'" class="font-normal text-muted-foreground"
        >· <span v-bind="ltr">{{ cpuName }}</span>{{ ' ' }}</span
      >
      <!-- The sidebar is this tab's, as the stage is: the strip is over the stage alone. -->
      <span v-if="tab" class="font-normal text-muted-foreground rtl:flex rtl:min-w-0 rtl:gap-1"
        >·
        <span class="rtl:min-w-0 rtl:truncate" v-bind="{ ...auto, ...nameTip }">{{
          tab
        }}</span></span
      >
    </CardTitle>
    <CardDescription>
      <template v-if="lines === 0">{{ m.noLines }}</template>
      <template v-else-if="finished">{{ m.finished }}</template>
      <template v-else>{{ m.next(formatLabel(next)) }}</template>
    </CardDescription>
    <CardAction class="flex items-center gap-1">
      <PageTooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="pointer-coarse:size-11 max-md:relative max-md:-me-0.5 max-md:size-5 max-md:pointer-coarse:size-5 max-md:pointer-coarse:after:absolute max-md:pointer-coarse:after:-inset-3 max-md:pointer-coarse:after:content-['']"
            :aria-label="spoken(m.clear)"
            :disabled="lines === 0"
            @click="emit('clear')"
          >
            <Trash2 />
          </Button>
        </TooltipTrigger>
        <TooltipContent v-bind="rtl">{{ m.clear }}</TooltipContent>
      </PageTooltip>
    </CardAction>
  </CardHeader>
</template>
