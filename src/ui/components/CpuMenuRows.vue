<script setup lang="ts">
import { computed } from 'vue';
import { Columns3, Puzzle, Share2 } from '@lucide/vue';
import { useChallenges } from '@/ui/useChallenges';
import { useComparison } from '@/ui/useComparison';
import { useLanguage } from '@/ui/useLanguage';
import { useShare } from '@/ui/useShare';

defineProps<{
  /** Lines of the program on show; an empty one has nothing to share. */
  programLength: number;
}>();
/** The header's menu, which closes first: each row opens a dialog of its own. */
const menuOpen = defineModel<boolean>('menuOpen', { required: true });

const { messages } = useLanguage();
const m = computed(() => messages.value.header);

const dialogs = {
  share: useShare().open,
  compare: useComparison().open,
  challenges: useChallenges().open
};

function openFromMenu(dialog: keyof typeof dialogs): void {
  menuOpen.value = false;
  dialogs[dialog].value = true;
}
</script>

<!-- The CPU's rows in the header's menu below a desktop: sharing, the comparison, challenges. -->
<template>
  <button
    type="button"
    class="sheet-row"
    :disabled="programLength === 0"
    @click="openFromMenu('share')"
  >
    <Share2 aria-hidden="true" />
    {{ m.share }}
    <span v-if="programLength === 0" class="ms-auto text-xs">{{ m.shareEmpty }}</span>
  </button>
  <button type="button" class="sheet-row" @click="openFromMenu('compare')">
    <Columns3 aria-hidden="true" />
    {{ m.compare }}
  </button>
  <button type="button" class="sheet-row" @click="openFromMenu('challenges')">
    <Puzzle aria-hidden="true" />
    {{ m.challenges }}
  </button>
</template>
