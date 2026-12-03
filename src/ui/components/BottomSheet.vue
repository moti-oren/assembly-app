<script setup lang="ts">
import { computed } from 'vue';
import { X } from '@lucide/vue';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogRoot,
  DialogTitle
} from 'reka-ui';
import { Button } from '@/components/ui/button';
import { DialogOverlay } from '@/components/ui/dialog';
import { spoken } from '@/ui/hebrewText';
import { useTranslatedParts } from '@/ui/useLanguageAttrs';

const props = withDefaults(
  defineProps<{
    /** What the sheet holds: its heading. */
    title: string;
    /** One line under the heading, for a screen reader. */
    description: string;
    /** A caller whose words are translated: the sheet takes the page's language and its own Close. */
    translated?: boolean;
  }>(),
  { translated: false }
);

/** As the sheet closes, before the focus goes back: prevent it to send the focus elsewhere. */
const emit = defineEmits<{ closeAutoFocus: [event: Event] }>();

const open = defineModel<boolean>('open', { default: false });

/** The sheet is a portal: its direction and language go on its content. */
const { attrs, messages } = useTranslatedParts(() => props.translated);
const close = computed(() =>
  props.translated ? spoken(messages.value.header.close) : messages.value.header.close
);
</script>

<!--
  A phone's sheet: the full width of the screen, risen from its foot over a scrim that closes it.
  What is inside sets its own rows; a part marked `data-sheet-scroll` takes the room left and scrolls.
-->
<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay />
      <DialogContent
        v-bind="attrs"
        class="bottom-sheet data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom"
        @close-auto-focus="emit('closeAutoFocus', $event)"
      >
        <div class="bottom-sheet-handle" aria-hidden="true" />
        <div class="flex items-center justify-between gap-2 ps-1">
          <DialogTitle class="text-sm font-semibold">{{ title }}</DialogTitle>
          <DialogClose as-child>
            <Button variant="ghost" size="icon-sm" class="size-11 text-muted-foreground">
              <X />
              <span class="sr-only">{{ close }}</span>
            </Button>
          </DialogClose>
        </div>
        <DialogDescription class="sr-only">{{ description }}</DialogDescription>
        <slot />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
