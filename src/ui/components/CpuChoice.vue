<script setup lang="ts">
import { nextTick } from 'vue';
import { ChevronsUpDown, Cpu } from '@lucide/vue';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ARCHITECTURE_CHOICES, architectureLabel } from '@/ui/architectures';
import { focusStage } from '@/ui/pageFocus';
import { useShownArchitecture } from '@/ui/useShownArchitecture';
import { useTabs } from '@/ui/useTabs';

/** The class of the row, of the list it stands in. */
withDefaults(defineProps<{ rowClass?: string }>(), { rowClass: 'start-row' });

const architecture = useShownArchitecture();
const { chooseCpu } = useTabs();

/**
 * The CPU picked, chosen once the menu has closed: another CPU is another page, and a menu taken
 * away with its page would leave the focus nowhere. It goes to the new page's own choice.
 */
let picked: string | null = null;
function pick(id: unknown): void {
  picked = String(id);
}

function onCloseAutoFocus(event: Event): void {
  const id = picked;
  picked = null;
  if (id === null) return;
  event.preventDefault();
  chooseCpu(id);
  void nextTick(() => {
    const next = document.querySelector<HTMLElement>('[data-cpu-choice]');
    if (next) next.focus();
    else focusStage();
  });
}
</script>

<!--
  The CPU being begun on, and the way to another: shown where work begins (the start page, a phone's
  empty program), so that the others are out of sight the rest of the time.
-->
<template>
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <button
        type="button"
        class="w-full"
        :class="rowClass"
        :aria-label="`CPU: ${architectureLabel(architecture)}. Change the CPU`"
        data-cpu-choice
      >
        <Cpu aria-hidden="true" />
        <span>CPU: {{ architectureLabel(architecture) }}</span>
        <ChevronsUpDown class="ml-auto text-muted-foreground" aria-hidden="true" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" class="w-48" @close-auto-focus="onCloseAutoFocus">
      <DropdownMenuLabel class="text-xs font-normal text-muted-foreground">
        New tabs open with it
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup :model-value="architecture" @update:model-value="pick">
        <DropdownMenuRadioItem
          v-for="choice in ARCHITECTURE_CHOICES"
          :key="choice.id"
          :value="choice.id"
          class="pointer-coarse:min-h-11"
        >
          {{ choice.label }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
