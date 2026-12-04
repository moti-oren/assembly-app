<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { X } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { DraftToken } from '@/ui/builderGrammar';
import { spoken } from '@/ui/hebrewText';
import { useBoxArrows } from '@/ui/useBuilderArrows';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import PageTooltip from './PageTooltip.vue';

/** The instruction so far, word by word, followed by the text input that filters the choices. */
const props = defineProps<{
  tokens: DraftToken[];
  placeholder: string;
  /** The typed number does not fit where it would go. */
  invalid: boolean;
}>();

const filter = defineModel<string>('filter', { required: true });

const emit = defineEmits<{
  /** Remove the word at `index` and the ones after it. */
  truncate: [index: number];
  clear: [];
  enter: [event: KeyboardEvent];
  /** Backspace in an empty input: take back the last word. */
  back: [];
  /** An arrow key meant for the choices below, not for the box. */
  optionArrow: [event: KeyboardEvent];
}>();

const { messages } = useLanguage();
const m = computed(() => messages.value.builder);
/** The words and the typing are code, left to right; the empty input's hint is a sentence. */
const { rtl, ltr, named } = useLanguageAttrs();
/**
 * An empty input shows its hint at the right in Hebrew, and typed code reads left to right; its
 * spoken name is Hebrew either way.
 */
const inputAttrs = computed(() =>
  filter.value === '' ? rtl.value : { ...ltr.value, ...named.value }
);

const box = ref<HTMLElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const moveInBox = useBoxArrows(box, input);

const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

/** Esc clears; the arrows move within the box, or with Alt (or an empty box) through the choices. */
function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    // Esc that cleared something is used up; on an empty box it is left to the page (a tablet's
    // drawer closes on it).
    if (props.tokens.length > 0 || filter.value !== '') event.preventDefault();
    emit('clear');
    return;
  }
  if (!ARROWS.has(event.key) || event.shiftKey || event.ctrlKey || event.metaKey) return;
  const busy = props.tokens.length > 0 || filter.value !== '';
  if (event.altKey || !busy) emit('optionArrow', event);
  else moveInBox(event);
}

function onBackspace(event: KeyboardEvent): void {
  if (filter.value !== '') return;
  event.preventDefault();
  emit('back');
}

function focus(): void {
  void nextTick(() => input.value?.focus());
}

defineExpose({ focus });
</script>

<template>
  <div
    ref="box"
    data-loc="builder"
    v-bind="ltr"
    class="flex min-h-11 shrink-0 cursor-text flex-wrap items-center gap-1.5 rounded-lg border border-transparent px-2 py-1.5 font-mono text-sm transition-[border-color] well focus-within:border-foreground/50"
    @click="focus()"
    @keydown="onKeydown"
  >
    <template v-for="(token, index) in tokens" :key="index">
      <!-- Between two operands, the comma the instruction is written with everywhere else. -->
      <span
        v-if="index > 0 && !token.head && !tokens[index - 1].head"
        class="-mx-1 text-muted-foreground select-none"
        aria-hidden="true"
        >,</span
      >
      <PageTooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            data-token
            class="inline-flex h-7 items-center rounded-md px-2 transition-colors pointer-coarse:h-9 hover:bg-destructive/10 hover:text-destructive hover:line-through focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            :class="[
              token.head
                ? 'bg-foreground font-semibold text-background'
                : 'bg-raised shadow-(--shadow-thumb)',
              token.pending
                ? 'border border-dashed border-foreground/40 bg-transparent shadow-none'
                : ''
            ]"
            :aria-label="spoken(m.remove(token.label, index < tokens.length - 1))"
            v-bind="named"
            @click.stop="emit('truncate', index)"
          >
            {{ token.label }}
          </button>
        </TooltipTrigger>
        <TooltipContent v-bind="rtl">{{ m.removeTip }}</TooltipContent>
      </PageTooltip>
    </template>
    <input
      ref="input"
      v-model="filter"
      class="h-7 min-w-40 flex-1 bg-transparent px-1 outline-none pointer-coarse:h-9 placeholder:font-sans placeholder:text-muted-foreground rtl:text-ellipsis"
      :placeholder="placeholder"
      :aria-invalid="invalid || undefined"
      :aria-label="spoken(m.title)"
      v-bind="inputAttrs"
      type="text"
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      autocomplete="off"
      enterkeyhint="go"
      @keydown.enter.prevent="emit('enter', $event)"
      @keydown.backspace="onBackspace"
    />
    <PageTooltip v-if="tokens.length > 0">
      <TooltipTrigger as-child>
        <Button
          variant="ghost"
          size="icon-xs"
          class="text-muted-foreground pointer-coarse:size-11"
          :aria-label="spoken(m.clear)"
          aria-keyshortcuts="Escape"
          v-bind="named"
          @click.stop="emit('clear')"
        >
          <X />
        </Button>
      </TooltipTrigger>
      <TooltipContent v-bind="rtl">{{ m.clear }} <Kbd v-bind="ltr">Esc</Kbd></TooltipContent>
    </PageTooltip>
  </div>
</template>
