<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue';
import { X } from '@lucide/vue';

const props = defineProps<{
  name: string;
  /** The CPU of the tab, as its label says it; none for the start page's. */
  cpu: string | null;
  active: boolean;
  /** Whether Tab stops at it; the arrows go on from there. */
  stop: boolean;
}>();
const emit = defineEmits<{ select: []; close: []; rename: [name: string] }>();

const button = useTemplateRef('button');
const field = useTemplateRef('field');
/** The name being typed, or null when none is. */
const typed = ref<string | null>(null);

/** Types a new name in the tab's own place; the start page has none to change. */
function startRename(): void {
  if (props.cpu === null) return;
  typed.value = props.name;
  void nextTick(() => {
    field.value?.focus();
    field.value?.select();
  });
}

function endRename(keep: boolean, refocus: boolean): void {
  if (typed.value === null) return;
  if (keep) emit('rename', typed.value);
  typed.value = null;
  if (refocus) void nextTick(() => button.value?.focus());
}

defineExpose({ focus: () => button.value?.focus(), startRename });
</script>

<!-- One tab of the strip: its CPU and its name, and the button that closes it. -->
<template>
  <li
    class="tab-item"
    :data-active="active ? '' : undefined"
    @auxclick.middle.prevent="emit('close')"
  >
    <input
      v-if="typed !== null"
      ref="field"
      v-model="typed"
      class="tab-name-field"
      aria-label="Name of the tab"
      spellcheck="false"
      autocomplete="off"
      maxlength="60"
      @keydown.enter.prevent.stop="endRename(true, true)"
      @keydown.esc.prevent.stop="endRename(false, true)"
      @keydown.stop
      @blur="endRename(true, false)"
    />
    <button
      v-else
      ref="button"
      type="button"
      class="tab-button"
      data-tab
      :tabindex="stop ? 0 : -1"
      :aria-current="active ? 'page' : undefined"
      :title="cpu === null ? undefined : `${name} (${cpu}): double-click to rename`"
      @click="emit('select')"
      @dblclick="startRename"
    >
      <span v-if="cpu !== null" class="tab-cpu">{{ cpu }}</span>
      <span class="truncate">{{ name }}</span>
    </button>
    <!-- A tab's Delete key does the same, so only the tab on show has a second stop for Tab. -->
    <button
      type="button"
      class="tab-close"
      :tabindex="active ? 0 : -1"
      :aria-label="`Close ${name}`"
      @click="emit('close')"
    >
      <X aria-hidden="true" />
    </button>
  </li>
</template>
