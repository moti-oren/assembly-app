<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import type { ShareProblem } from '@/ui/shareLink';

defineProps<{
  /** Why the link that was opened gave no program. */
  problem: ShareProblem | null;
}>();
const emit = defineEmits<{ dismiss: [] }>();
</script>

<!-- What a share link needs said: that it could not be read. -->
<template>
  <AlertDialog :open="problem !== null" @update:open="$event || emit('dismiss')">
    <AlertDialogContent v-if="problem">
      <AlertDialogHeader>
        <AlertDialogTitle>This link could not be opened</AlertDialogTitle>
        <AlertDialogDescription>
          {{
            problem === 'newer'
              ? 'It was made by a newer version of CPU Playground. Reload the page to get the latest version, then open the link again.'
              : 'It holds no program this app can read: it may have been cut short on the way. Ask for the link again.'
          }}
          Your own programs were not changed.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogAction @click="emit('dismiss')">OK</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
