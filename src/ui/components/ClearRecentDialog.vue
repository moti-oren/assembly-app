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
import { focusStage } from '@/ui/pageFocus';
import { removedText } from '@/ui/recentPrograms';
import { useClearRecent } from '@/ui/useClearRecent';
import { useTabs } from '@/ui/useTabs';

const { asked, giveBack } = useClearRecent();
const { recentPrograms, clearRecent } = useTabs();
const count = computed(() => recentPrograms.value.length);

/**
 * The list is cleared once the dialog has closed: the button that asked goes with the list, so the
 * focus goes to the stage. Kept, it goes back to what asked.
 */
let confirmed = false;
watch(asked, (open) => {
  if (open) confirmed = false;
});
function onCloseAutoFocus(event: Event): void {
  event.preventDefault();
  if (!confirmed) return giveBack();
  confirmed = false;
  clearRecent();
  focusStage();
}
</script>

<template>
  <AlertDialog v-model:open="asked">
    <AlertDialogContent @close-auto-focus="onCloseAutoFocus">
      <AlertDialogHeader>
        <AlertDialogTitle>Clear the recent programs?</AlertDialogTitle>
        <AlertDialogDescription>
          {{ removedText(count) }} Open tabs are not touched. This can't be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel class="pointer-coarse:h-11">Keep the list</AlertDialogCancel>
        <AlertDialogAction
          variant="destructive"
          class="pointer-coarse:h-11"
          @click="confirmed = true"
        >
          Clear the list
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
