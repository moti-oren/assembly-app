<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { ChevronRight, X } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { glossaryGroups, isSearching, openAreas } from '@/ui/glossaryView';
import { useGlossary } from '@/ui/useGlossary';
import { useLanguage } from '@/ui/useLanguage';
import { useListFocusKeeper } from '@/ui/useListFocusKeeper';

const { open, termId, origin, popoverId, folded, toggleFold } = useGlossary();
const { messages, isHebrew, glossaryHe } = useLanguage();
const m = computed(() => messages.value.glossary);

const query = ref('');
const groups = computed(() => glossaryGroups(query.value, m.value, glossaryHe.value));
const shown = computed(() => openAreas(groups.value, query.value, folded.value));
const searching = computed(() => isSearching(query.value));
const list = useTemplateRef<HTMLElement>('list');
useListFocusKeeper(list, [query, folded]);
/** A screen worked by touch: a search field in focus would raise the keyboard over the list. */
const touchOnly = useMediaQuery('(hover: none) and (pointer: coarse)');

watch(open, (isOpen) => {
  if (isOpen) query.value = '';
});

/** Opened at a term, it comes into view with the focus on it; otherwise the search is first. */
function placeFocus(event: Event): void {
  const target = termId.value ? document.getElementById(`glossary-${termId.value}`) : null;
  if (target) {
    event.preventDefault();
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  } else if (touchOnly.value) {
    event.preventDefault();
    void nextTick(() => list.value?.focus());
  }
}

function popoverTrigger(): HTMLElement | null {
  if (!popoverId.value) return null;
  return document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(popoverId.value)}"]`);
}

/**
 * Back to the word that opened it if it is still there, else to the button of the popover it
 * stood in, else to the button that opens the glossary, as what opened it may be gone (the
 * palette, a sheet).
 */
function returnFocus(event: Event): void {
  const back = origin.value?.isConnected
    ? origin.value
    : (popoverTrigger() ?? document.querySelector<HTMLElement>('[data-glossary-opener]'));
  origin.value = null;
  popoverId.value = null;
  if (!back) return;
  event.preventDefault();
  back.focus();
}
</script>

<!--
  Every term of the app in one place, by area, with a search over the names and the explanations.
  Opened at a term (from a marked word of a text) it shows that term and keeps the focus on it.
  Below a tablet it takes the whole screen, inside the safe area.
-->
<template>
  <Dialog v-model:open="open">
    <DialogContent
      :show-close-button="false"
      class="glossary-dialog grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 max-md:top-0 max-md:left-0 max-md:h-dvh max-md:max-w-none sm:max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:pt-[env(safe-area-inset-top)] max-md:pr-[env(safe-area-inset-right)] max-md:pb-[env(safe-area-inset-bottom)] max-md:pl-[env(safe-area-inset-left)] max-md:[&>button]:top-[calc(0.5rem+env(safe-area-inset-top))] max-md:[&>button]:right-[calc(0.5rem+env(safe-area-inset-right))] rtl:[&>button]:right-auto rtl:[&>button]:left-2 rtl:max-md:[&>button]:right-auto rtl:max-md:[&>button]:left-[calc(0.5rem+env(safe-area-inset-left))] pointer-coarse:[&>button]:size-11 md:h-[min(44rem,calc(100svh-4rem))] md:max-w-[min(46rem,calc(100%-2rem))] md:p-0"
      :dir="isHebrew ? 'rtl' : undefined"
      :lang="isHebrew ? 'he' : undefined"
      @open-auto-focus="placeFocus"
      @close-auto-focus="returnFocus"
    >
      <DialogHeader class="gap-3 border-b px-4 pt-4 pe-12 pb-3 md:px-6 md:pt-5">
        <DialogTitle>{{ m.title }}</DialogTitle>
        <DialogDescription class="sr-only">{{ m.description }}</DialogDescription>
        <Input
          v-model="query"
          type="search"
          :dir="isHebrew && !query.trim() ? 'rtl' : 'auto'"
          :placeholder="m.search"
          :aria-label="m.search"
          autocomplete="off"
        />
      </DialogHeader>

      <div
        ref="list"
        class="glossary-list min-h-0 overflow-y-auto pb-4 outline-none md:pb-6"
        tabindex="-1"
        role="region"
        :aria-label="m.list"
      >
        <p
          v-if="groups.length === 0"
          class="px-4 py-6 text-sm text-muted-foreground md:px-6"
          role="status"
        >
          {{ m.noMatch(query.trim()) }}
        </p>
        <div v-for="group in groups" :key="group.id">
          <h3 :id="`glossary-area-${group.id}`" class="sticky top-0 z-10 border-b bg-popover">
            <button
              type="button"
              class="glossary-fold flex min-h-10 w-full items-center gap-2 px-4 text-start md:px-6 pointer-coarse:min-h-11"
              :class="{ 'cursor-default': searching }"
              :aria-expanded="shown.has(group.id)"
              :aria-controls="`glossary-list-${group.id}`"
              :aria-disabled="searching"
              @click="toggleFold(group.id, query)"
            >
              <ChevronRight
                class="size-4 shrink-0 text-muted-foreground"
                :class="{ invisible: searching }"
                aria-hidden="true"
              />
              <span class="text-sm font-semibold text-foreground">{{ group.name }}</span>
              <span class="text-xs text-muted-foreground tabular-nums">{{
                m.terms(group.terms.length)
              }}</span>
            </button>
          </h3>
          <dl
            v-show="shown.has(group.id)"
            :id="`glossary-list-${group.id}`"
            class="divide-y px-4 md:px-6"
          >
            <div
              v-for="each in group.terms"
              :id="`glossary-${each.id}`"
              :key="each.id"
              class="glossary-term py-3 ps-3"
              :data-target="each.id === termId ? '' : undefined"
              tabindex="-1"
            >
              <!-- An English name inside Hebrew keeps its own order, so each is isolated. -->
              <dt class="text-base font-semibold text-foreground">
                <bdi
                  :dir="isHebrew && each.english === null ? 'ltr' : undefined"
                  :class="each.english ? 'me-2' : undefined"
                  >{{ each.name }}</bdi
                >
                <bdi
                  v-if="each.english"
                  dir="ltr"
                  class="text-sm font-normal text-muted-foreground"
                  >{{ each.english }}</bdi
                >
              </dt>
              <dd v-if="each.also" class="mt-0.5 text-xs text-muted-foreground">{{ each.also }}</dd>
              <dd class="mt-1 text-sm leading-relaxed text-foreground">{{ each.text }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <DialogClose as-child>
        <Button variant="ghost" size="icon-sm" class="absolute top-2 right-2">
          <X />
          <span class="sr-only">{{ m.close }}</span>
        </Button>
      </DialogClose>
    </DialogContent>
  </Dialog>
</template>
