<script setup lang="ts">
import { computed } from 'vue';
import { replaceProgramQuestion } from '@/ui/confirmQuestions';
import { useReplaceGuard } from '@/ui/useReplaceGuard';
import ConfirmDialog from './ConfirmDialog.vue';

const { pending, asked, confirm, cancel } = useReplaceGuard();
const question = computed(() => replaceProgramQuestion(asked.value));

const open = computed({
  get: () => pending.value !== null,
  set: (value) => {
    if (!value) cancel();
  }
});
</script>

<!-- The question before a challenge started over replaces the learner's program. -->
<template>
  <ConfirmDialog v-model:open="open" v-bind="question" @confirm="confirm" />
</template>
