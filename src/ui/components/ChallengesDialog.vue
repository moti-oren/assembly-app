<script setup lang="ts">
import { watch } from 'vue';
import { Check } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { architectureLabel, type ArchitectureId } from '@/ui/architectures';
import { solvedText, type ChallengeInfo } from '@/ui/challengeView';
import { useChallenges } from '@/ui/useChallenges';

defineProps<{
  /** The CPU on show, whose challenges these are. */
  architecture: ArchitectureId;
  challenges: readonly ChallengeInfo[];
  /** The challenge of the tab on show, which its button starts over there. */
  active: string | null;
}>();

const emit = defineEmits<{ start: [id: string] }>();

const { open, solved } = useChallenges();

/**
 * A challenge is started once the list has closed: the page then puts the focus on its panel,
 * and the list must not hand it back to the button that opened it.
 */
let starting: string | null = null;
watch(open, (isOpen) => {
  if (isOpen) starting = null;
});
function start(id: string): void {
  starting = id;
  open.value = false;
}
function onCloseAutoFocus(event: Event): void {
  const id = starting;
  starting = null;
  if (id === null) return;
  event.preventDefault();
  emit('start', id);
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="max-h-[calc(100svh-2rem)] grid-rows-[auto_minmax(0,1fr)] sm:max-w-xl max-md:top-0 max-md:left-0 max-md:h-dvh max-md:max-h-none max-md:max-w-none sm:max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:pt-[calc(1.5rem+env(safe-area-inset-top))] max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom))] pointer-coarse:[&>button]:size-11"
      @close-auto-focus="onCloseAutoFocus"
    >
      <DialogHeader>
        <DialogTitle>Challenges for the {{ architectureLabel(architecture) }}</DialogTitle>
        <DialogDescription>
          A small task each. Write the program; it is checked as you go, by running it on a CPU of
          its own.
        </DialogDescription>
        <!-- Said before the Start buttons, not after them: it is what pressing one will do. -->
        <p class="text-xs text-muted-foreground">
          A challenge starts in a new tab, as an example does.
        </p>
      </DialogHeader>
      <ul class="-mr-2 flex min-h-0 flex-col gap-2 overflow-y-auto pr-2">
        <li
          v-for="challenge in challenges"
          :key="challenge.id"
          class="flex items-start gap-3 rounded-lg border bg-card/60 px-3 py-2.5"
        >
          <div class="min-w-0 flex-1">
            <h3 class="flex items-center gap-1.5 text-sm font-semibold">
              {{ challenge.title }}
              <Check
                v-if="solved[challenge.id] !== undefined"
                class="size-4 stroke-[3]"
                aria-hidden="true"
              />
            </h3>
            <p class="mt-0.5 text-sm leading-relaxed text-pretty text-muted-foreground">
              {{ challenge.brief }}
            </p>
            <p v-if="solved[challenge.id] !== undefined" class="mt-1 text-xs">
              {{ solvedText(solved[challenge.id], challenge.par) }}
            </p>
          </div>
          <Button
            :variant="active === challenge.id ? 'outline' : 'secondary'"
            size="sm"
            class="min-w-24 shrink-0 pointer-coarse:h-11"
            :aria-label="`${active === challenge.id ? 'Start over' : 'Start'}: ${challenge.title}`"
            @click="start(challenge.id)"
          >
            {{ active === challenge.id ? 'Start over' : 'Start' }}
          </Button>
        </li>
      </ul>
    </DialogContent>
  </Dialog>
</template>
