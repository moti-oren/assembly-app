<script setup lang="ts">
import { computed } from 'vue';
import { removalQuestion } from '@/ui/recentPrograms';
import { useClearRecent } from '@/ui/useClearRecent';
import { useTabs } from '@/ui/useTabs';
import ConfirmDialog from './ConfirmDialog.vue';

const { asked, target, settle } = useClearRecent();
const { recentPrograms } = useTabs();
const question = computed(() => removalQuestion(target.value, recentPrograms.value.length));

/** The answer is acted on once the dialog has closed, with the focus the composable's to place. */
function onCloseFocus(event: Event, confirmed: boolean): void {
  event.preventDefault();
  settle(confirmed);
}
</script>

<template>
  <ConfirmDialog
    v-model:open="asked"
    :title="question.title"
    :description="question.description"
    :keep="question.keep"
    :action="question.remove"
    @close-focus="onCloseFocus"
  />
</template>
