<script setup lang="ts">
import { computed } from 'vue';
import { resetCpuQuestion } from '@/ui/confirmQuestions';
import ConfirmDialog from './ConfirmDialog.vue';

/** How many instructions the history holds, undone ones included. */
const props = defineProps<{ instructions: number }>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ confirm: [] }>();
const question = computed(() => resetCpuQuestion(props.instructions));
</script>

<template>
  <!-- A reset clears the history too, so Undo cannot bring the state back. -->
  <ConfirmDialog v-model:open="open" v-bind="question" @confirm="emit('confirm')" />
</template>
