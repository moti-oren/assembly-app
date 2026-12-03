<script setup lang="ts">
import { computed } from 'vue';
import { BookOpen, Columns3, Ellipsis, Puzzle, Share2 } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { spoken } from '@/ui/hebrewText';
import { useChallenges } from '@/ui/useChallenges';
import { useComparison } from '@/ui/useComparison';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useShare } from '@/ui/useShare';
import HeaderExampleItems from './HeaderExampleItems.vue';

defineProps<{
  /** The example programs of the architecture on show, by name. */
  examples: readonly { name: string; description: string }[];
  /** Lines of the program on show; an empty one has nothing to share. */
  programLength: number;
}>();
defineEmits<{ loadExample: [index: number] }>();
/** The examples menu, which the empty program panel can also open. */
const examplesOpen = defineModel<boolean>('examplesOpen', { default: false });

const { open: comparisonOpen } = useComparison();
const { open: challengesOpen } = useChallenges();
const { open: shareOpen } = useShare();
const { messages } = useLanguage();
const m = computed(() => messages.value.header);
/** Each button reads right to left in Hebrew, and so does the content of each menu, a portal. */
const { rtl } = useLanguageAttrs();
</script>

<!--
  The CPU's buttons in the header on a desktop: the examples, and one More menu with sharing,
  the comparison and the challenges, which are done now and then.
-->
<template>
  <DropdownMenu :modal="false" :dir="rtl.dir">
    <DropdownMenuTrigger as-child>
      <Button
        v-bind="rtl"
        variant="ghost"
        size="sm"
        class="pointer-coarse:h-11 pointer-coarse:min-w-11"
        :aria-label="spoken(m.moreLabel)"
        data-share-opener
      >
        <Ellipsis />
        <span class="hidden xl:inline">{{ m.more }}</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent v-bind="rtl" align="end" class="w-64">
      <DropdownMenuItem
        class="items-start [&_svg]:mt-0.5"
        :disabled="programLength === 0"
        @select="shareOpen = true"
      >
        <Share2 />
        <span class="flex flex-col">
          {{ m.share }}
          <span class="text-xs text-muted-foreground">{{
            programLength === 0 ? m.shareEmpty : m.shareHint
          }}</span>
        </span>
      </DropdownMenuItem>
      <DropdownMenuItem class="items-start [&_svg]:mt-0.5" @select="comparisonOpen = true">
        <Columns3 />
        <span class="flex flex-col">
          {{ m.compare }}
          <span class="text-xs text-muted-foreground">{{ m.compareHint }}</span>
        </span>
      </DropdownMenuItem>
      <DropdownMenuItem class="items-start [&_svg]:mt-0.5" @select="challengesOpen = true">
        <Puzzle />
        <span class="flex flex-col">
          {{ m.challenges }}
          <span class="text-xs text-muted-foreground">{{ m.challengesHint }}</span>
        </span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  <DropdownMenu v-model:open="examplesOpen" :modal="false" :dir="rtl.dir">
    <DropdownMenuTrigger as-child>
      <Button
        v-bind="rtl"
        variant="ghost"
        size="sm"
        class="pointer-coarse:h-11 pointer-coarse:min-w-11"
        :aria-label="spoken(m.examples)"
      >
        <BookOpen />
        <span class="hidden xl:inline">{{ m.examples }}</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent v-bind="rtl" align="end" class="w-72">
      <HeaderExampleItems :examples="examples" @load="$emit('loadExample', $event)" />
    </DropdownMenuContent>
  </DropdownMenu>
</template>
