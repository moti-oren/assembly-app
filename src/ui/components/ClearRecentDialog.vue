<script setup lang="ts">
import { computed, watch } from 'vue';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { removalQuestion } from '@/ui/recentPrograms';
import { useClearRecent } from '@/ui/useClearRecent';
import { useTabs } from '@/ui/useTabs';

const { asked, target, settle } = useClearRecent();
const { recentPrograms } = useTabs();
const question = computed(() => removalQuestion(target.value, recentPrograms.value.length));

/** The answer is acted on once the dialog has closed, with the focus the composable's to place. */
let confirmed = false;
watch(asked, (open) => {
  if (open) confirmed = false;
});
function onCloseAutoFocus(event: Event): void {
  event.preventDefault();
  const yes = confirmed;
  confirmed = false;
  settle(yes);
}
</script>

<template>
  <AlertDialog v-model:open="asked">
    <AlertDialogContent @close-auto-focus="onCloseAutoFocus">
      <AlertDialogHeader>
        <AlertDialogTitle class="wrap-anywhere">{{ question.title }}</AlertDialogTitle>
        <AlertDialogDescription>{{ question.description }}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel class="pointer-coarse:h-11">{{ question.keep }}</AlertDialogCancel>
        <AlertDialogAction
          variant="destructive"
          class="pointer-coarse:h-11"
          @click="confirmed = true"
        >
          {{ question.remove }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
