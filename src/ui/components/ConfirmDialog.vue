<script setup lang="ts">
import { watch } from 'vue';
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
import type { ConfirmQuestion } from '@/ui/confirmQuestions';

defineProps<ConfirmQuestion>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{
  /** The action was pressed; the dialog has yet to close. */
  confirm: [];
  /**
   * The dialog has closed and is about to place the focus, which `preventDefault` leaves to the
   * listener. An answer that removes what asked is acted on here, `confirmed` saying which it was.
   */
  closeFocus: [event: Event, confirmed: boolean];
}>();

let confirmed = false;
// A dialog that closed without its close event leaves no stale yes for the next one.
watch(open, (isOpen) => {
  if (isOpen) confirmed = false;
});
function onConfirm(): void {
  confirmed = true;
  emit('confirm');
}
function onCloseAutoFocus(event: Event): void {
  const yes = confirmed;
  confirmed = false;
  emit('closeFocus', event, yes);
}
</script>

<!-- A question before something is lost for good: keep it, or go on. -->
<template>
  <AlertDialog v-model:open="open">
    <AlertDialogContent @close-auto-focus="onCloseAutoFocus">
      <AlertDialogHeader>
        <AlertDialogTitle class="wrap-anywhere">{{ title }}</AlertDialogTitle>
        <AlertDialogDescription>{{ description }}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel class="pointer-coarse:h-11">{{ keep }}</AlertDialogCancel>
        <AlertDialogAction variant="destructive" class="pointer-coarse:h-11" @click="onConfirm">
          {{ action }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
