<script setup lang="ts">
import { computed, nextTick } from 'vue';
import { ChevronDown, Cpu } from '@lucide/vue';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ARCHITECTURE_CHOICES, architectureLabel } from '@/ui/architectures';
import { spoken } from '@/ui/hebrewText';
import { focusCpuChoice, focusOncePageShown } from '@/ui/pageFocus';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useShownArchitecture } from '@/ui/useShownArchitecture';
import { useTabs } from '@/ui/useTabs';

/** The class of the row, of the list it stands in. */
withDefaults(defineProps<{ rowClass?: string }>(), { rowClass: 'start-row' });

const architecture = useShownArchitecture();
const { chooseCpu } = useTabs();
const { messages } = useLanguage();
const m = computed(() => messages.value.startPage.cpuChoice);
/** The row and the menu, a portal, read right to left in Hebrew; a CPU's name stays English. */
const { rtl, ltr } = useLanguageAttrs();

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
  void nextTick(() => focusOncePageShown(focusCpuChoice));
}
</script>

<!--
  The CPU being begun on, and the way to another: shown where work begins (the start page, a phone's
  empty program), so that the others are out of sight the rest of the time.
-->
<template>
  <DropdownMenu :modal="false" :dir="rtl.dir">
    <DropdownMenuTrigger as-child>
      <button
        type="button"
        v-bind="rtl"
        class="w-full"
        :class="rowClass"
        :aria-label="spoken(m.label(architectureLabel(architecture)))"
        data-cpu-choice
      >
        <Cpu aria-hidden="true" />
        <span>{{ m.row(architectureLabel(architecture)) }}</span>
        <ChevronDown class="ms-auto text-muted-foreground" aria-hidden="true" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent
      v-bind="rtl"
      align="start"
      class="w-48"
      @close-auto-focus="onCloseAutoFocus"
    >
      <DropdownMenuLabel class="text-xs font-normal text-muted-foreground">
        {{ m.newTabs }}
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        :model-value="architecture"
        :aria-label="spoken(m.group)"
        @update:model-value="pick"
      >
        <DropdownMenuRadioItem
          v-for="choice in ARCHITECTURE_CHOICES"
          :key="choice.id"
          :value="choice.id"
          class="pointer-coarse:min-h-11"
        >
          <span v-bind="ltr">{{ choice.label }}</span>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
