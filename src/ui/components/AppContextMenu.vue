<script setup lang="ts">
import { Check } from '@lucide/vue';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useClipboardCopy } from '@/ui/useClipboardCopy';
import { useContextMenu } from '@/ui/useContextMenu';

const menu = useContextMenu();
const { open, opening, point, content, groups } = menu;
const { said } = useClipboardCopy();
</script>

<!--
  The app's context menu, mounted once beside the shell: a menu whose trigger is only the point
  it opens at, and which names what it is the menu of.
-->
<template>
  <!-- What a copy from the menu did, which nothing else on the page shows. -->
  <p class="sr-only" aria-live="polite">{{ said }}</p>
  <!-- A menu of its own at each opening, placed where it was asked for. -->
  <DropdownMenu :key="opening" v-model:open="open" :modal="false">
    <DropdownMenuTrigger as-child>
      <!-- Names the menu (its aria-labelledby) and is read nowhere else. -->
      <span
        aria-hidden="true"
        tabindex="-1"
        class="pointer-events-none fixed size-0 overflow-hidden"
        :style="{ left: `${point.x}px`, top: `${point.y}px` }"
        >{{ content.label }}</span
      >
    </DropdownMenuTrigger>
    <DropdownMenuContent
      data-context-menu
      class="w-auto max-w-[calc(100vw-1rem)] min-w-52"
      align="start"
      :side-offset="2"
      :collision-padding="8"
      @interact-outside="menu.onInteractOutside"
      @close-auto-focus="menu.onCloseAutoFocus"
    >
      <template v-for="([group, commands], index) in groups" :key="group">
        <DropdownMenuSeparator v-if="index > 0" />
        <DropdownMenuItem
          v-for="command in commands"
          :key="command.label"
          class="pointer-coarse:min-h-11"
          :disabled="command.disabled"
          @select="menu.choose(command)"
        >
          {{ command.label }}
          <Check v-if="command.current" class="size-4" aria-hidden="true" />
          <span v-if="command.current" class="sr-only">(current)</span>
          <DropdownMenuShortcut v-if="command.keys" class="touch:hidden">{{
            menu.shortcutOf(command)
          }}</DropdownMenuShortcut>
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
