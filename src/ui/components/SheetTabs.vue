<script setup lang="ts">
import { Plus, X } from '@lucide/vue';
import { architectureLabel } from '@/ui/architectures';
import { RECENT_LIMIT } from '@/ui/recentPrograms';
import { useTabs } from '@/ui/useTabs';
import { useTopic } from '@/ui/useTopic';
import BottomSheet from './BottomSheet.vue';
import RecentPrograms from './RecentPrograms.vue';

const open = defineModel<boolean>('open', { required: true });

const { tabs, activeId, onStart, show, close } = useTabs();
const { topic } = useTopic();

/** Shows a tab, or with null a blank CPU to begin in. */
function go(id: string | null): void {
  open.value = false;
  show(id);
  if (id === null) topic.value = 'cpu';
}
</script>

<!-- A phone's tabs, which has no strip of them and no start page: the open ones, and the recent. -->
<template>
  <BottomSheet
    v-model:open="open"
    title="Tabs"
    description="The open tabs, a new one, and the programs worked on before"
  >
    <div class="scroll-fade -mx-1 flex min-h-0 flex-col gap-2 px-1" data-sheet-scroll>
      <ul v-if="tabs.length > 0" aria-label="Open tabs">
        <li v-for="tab in tabs" :key="tab.id" class="flex items-center">
          <button
            type="button"
            class="sheet-row min-w-0"
            :class="{ 'font-semibold': tab.id === activeId }"
            :aria-current="tab.id === activeId ? 'page' : undefined"
            @click="go(tab.id)"
          >
            <span class="min-w-0 truncate">{{ tab.name.value }}</span>
            <span class="ml-auto shrink-0 pl-2 text-xs font-normal text-muted-foreground">
              {{ architectureLabel(tab.architecture) }}
            </span>
          </button>
          <button
            type="button"
            class="sheet-row w-11 shrink-0 justify-center"
            :aria-label="`Close ${tab.name.value}`"
            @click="close(tab.id)"
          >
            <X aria-hidden="true" />
          </button>
        </li>
      </ul>
      <button v-if="!onStart" type="button" class="sheet-row" @click="go(null)">
        <Plus aria-hidden="true" />
        New tab
      </button>
      <RecentPrograms row-class="sheet-row" :limit="RECENT_LIMIT" @opened="open = false" />
    </div>
  </BottomSheet>
</template>
