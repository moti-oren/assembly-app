<script setup lang="ts">
import { computed } from 'vue';
import { clearProgramQuestion } from '@/ui/confirmQuestions';
import ConfirmDialog from './ConfirmDialog.vue';

const props = defineProps<{ lines: number }>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ confirm: [] }>();
const question = computed(() => clearProgramQuestion(props.lines));

/**
 * The program is cleared once the dialog has closed, and the focus is the page's to place: the
 * button that opened the dialog is gone with the lines, and the focus would fall to the page.
 */
function onCloseFocus(event: Event, confirmed: boolean): void {
  if (!confirmed) return;
  event.preventDefault();
  emit('confirm');
}
</script>

<template>
  <!-- Undo steps through executed instructions only, so a cleared program cannot come back. -->
  <ConfirmDialog v-model:open="open" v-bind="question" @close-focus="onCloseFocus" />
</template>
