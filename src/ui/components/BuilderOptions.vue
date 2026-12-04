<script setup lang="ts" generic="Action">
import { computed, useTemplateRef } from 'vue';
import { CornerDownLeft } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import type { BuilderOption } from '@/ui/builderGrammar';
import { spoken, textAttrs } from '@/ui/hebrewText';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useListKeys } from '@/ui/useListKeys';

/** The choices for the next word, in their families, with the one Enter would pick marked. */
const props = defineProps<{
  groups: [string, BuilderOption<Action>[]][];
  enterOption: BuilderOption<Action> | null;
  filter: string;
  /** The typed number is too big; that has its own message, so none is shown here. */
  doesNotFit: boolean;
  hint: string;
}>();

const emit = defineEmits<{
  choose: [option: BuilderOption<Action>];
  /** The option under the pointer or keyboard focus, or null when it leaves. */
  hover: [option: BuilderOption<Action> | null];
}>();

const { messages, isHebrew } = useLanguage();
const m = computed(() => messages.value.builder.options);
/** The headings and the asides read right to left; the options, the typing and the keys stay left to right. */
const { rtl, ltr, named } = useLanguageAttrs();

const places = computed(
  () => new Map(props.groups.flatMap(([, options]) => options).map((option, at) => [option, at]))
);
/** One stop for Tab: the choice Enter would pick from the box. */
const keys = useListKeys(
  useTemplateRef<HTMLElement>('choices'),
  () => places.value.size,
  () => (props.enterOption && places.value.get(props.enterOption)) ?? 0
);
</script>

<template>
  <!-- Squeezed, it still shows a heading and a row of choices (--fill-min, sidebar.css). -->
  <div
    ref="choices"
    role="toolbar"
    :aria-label="spoken(m.name)"
    data-fill
    class="scroll-fade -mx-1 max-h-[min(21rem,40svh)] scroll-pb-7 overflow-y-auto px-1 [--fill-min:5.5rem]"
    @focusin="keys.onFocusin"
    @keydown="keys.onKeydown"
  >
    <!-- Families are told apart by their headings and the space between them, not by colour. -->
    <div v-for="[group, options] in groups" :key="group" class="mb-4 last:mb-0">
      <h3
        v-bind="rtl"
        class="mb-2 text-2xs font-semibold tracking-[0.06em] text-muted-foreground uppercase"
      >
        <span v-bind="textAttrs(isHebrew, group)">{{ group }}</span>
      </h3>
      <div class="flex flex-wrap gap-1.5" v-bind="ltr">
        <Button
          v-for="option in options"
          :key="option.key"
          variant="outline"
          size="sm"
          class="font-mono pointer-coarse:h-11 pointer-coarse:px-3.5"
          :data-selected="option === enterOption"
          data-option
          :data-stop="places.get(option)"
          :tabindex="keys.stop.value === places.get(option) ? 0 : -1"
          :class="
            option === enterOption
              ? 'border-foreground/70 bg-muted text-foreground dark:border-foreground/60 dark:bg-muted'
              : ''
          "
          @click="emit('choose', option)"
          @mouseenter="emit('hover', option)"
          @mouseleave="emit('hover', null)"
          @focus="emit('hover', option)"
          @blur="emit('hover', null)"
        >
          {{ option.label }}
          <span v-if="option.aside" class="font-sans text-2xs text-muted-foreground" v-bind="rtl">{{
            option.aside
          }}</span>
          <!-- A touch screen has no Enter to press, and the mark would widen the one button. -->
          <CornerDownLeft
            v-if="option === enterOption"
            class="text-foreground touch:hidden"
            :aria-label="spoken(m.enterPicks)"
            v-bind="named"
          />
        </Button>
      </div>
    </div>
    <p v-if="groups.length === 0 && !doesNotFit" class="text-sm text-muted-foreground">
      <template v-if="filter.trim()">
        {{ m.nothing.lead
        }}<span class="font-mono break-all text-foreground" v-bind="ltr">{{ filter }}</span
        >{{ m.nothing.press }} <Kbd v-bind="ltr">Backspace</Kbd> {{ m.nothing.toEdit }}
        <Kbd v-bind="ltr">Esc</Kbd> {{ m.nothing.toStart }}
      </template>
      <template v-else>{{ hint }}</template>
    </p>
  </div>
</template>
