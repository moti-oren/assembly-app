<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { X } from '@lucide/vue';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { spoken } from '@/ui/hebrewText';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';

const props = defineProps<{
  name: string;
  /** The CPU of the tab, as its label says it; none for the start page's. */
  cpu: string | null;
  active: boolean;
  /** Whether Tab stops at it; the arrows go on from there. */
  stop: boolean;
  /** Whether its name is being typed, in its own place. */
  renaming?: boolean;
}>();
const emit = defineEmits<{
  select: [];
  close: [];
  /** Asks for its name to be typed. */
  rename: [];
  /** The name typed, or null when it was given up. */
  renamed: [name: string | null];
}>();

const { messages } = useLanguage();
const m = computed(() => messages.value.tabs.item);
/** A tab reads right to left as one control; the name in it is the user's own. */
const { rtl, ltr, auto } = useLanguageAttrs();

const button = useTemplateRef('button');
const field = useTemplateRef('field');
/** The name being typed, or null when none is. */
const typed = ref<string | null>(null);

watch(
  () => props.renaming,
  (renaming) => {
    if (!renaming) return;
    typed.value = props.name;
    void nextTick(() => {
      field.value?.focus();
      field.value?.select();
    });
  }
);

function endRename(keep: boolean, refocus: boolean): void {
  if (typed.value === null) return;
  const name = keep ? typed.value : null;
  typed.value = null;
  emit('renamed', name);
  if (refocus) void nextTick(() => button.value?.focus());
}
</script>

<!-- One tab of the strip: its CPU and its name, and the button that closes it. -->
<template>
  <li
    v-bind="rtl"
    class="tab-item"
    :data-active="active ? '' : undefined"
    @auxclick.middle.prevent="emit('close')"
  >
    <input
      v-if="typed !== null"
      ref="field"
      v-model="typed"
      v-bind="auto"
      class="tab-name-field"
      :aria-label="spoken(m.field)"
      spellcheck="false"
      autocomplete="off"
      maxlength="60"
      @keydown.enter.prevent.stop="endRename(true, true)"
      @keydown.esc.prevent.stop="endRename(false, true)"
      @keydown.stop
      @blur="endRename(true, false)"
    />
    <Tooltip v-else>
      <TooltipTrigger as-child>
        <button
          ref="button"
          type="button"
          class="tab-button"
          data-tab
          :tabindex="stop ? 0 : -1"
          :aria-current="active ? 'page' : undefined"
          :aria-keyshortcuts="cpu === null ? 'Delete' : 'F2 Delete'"
          @click="emit('select')"
          @dblclick="emit('rename')"
        >
          <span v-if="cpu !== null" v-bind="ltr" class="tab-cpu">{{ cpu }}</span>
          <span v-bind="auto" class="truncate">{{ name }}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent v-if="cpu !== null" v-bind="rtl" side="bottom">
        {{ m.rename(name, cpu) }}
      </TooltipContent>
    </Tooltip>
    <!-- A tab's Delete key does the same, so only the tab on show has a second stop for Tab. -->
    <button
      type="button"
      class="tab-close"
      :tabindex="active ? 0 : -1"
      :aria-label="spoken(m.close(name))"
      @click="emit('close')"
    >
      <X aria-hidden="true" />
    </button>
  </li>
</template>
