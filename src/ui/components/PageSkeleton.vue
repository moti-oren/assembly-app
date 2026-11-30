<script setup lang="ts">
import { nextTick, onBeforeUnmount, useId, useTemplateRef, watch } from 'vue';
import { CircleAlert, RotateCw } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { focusOncePageShown, focusStage } from '@/ui/pageFocus';
import type { PageLoad } from '@/ui/usePageLoad';
import PaneFrame from './PaneFrame.vue';

const props = defineProps<{ load: PageLoad }>();

const { retry, failures } = props.load;

const messageId = useId();
const again = useTemplateRef<{ $el: HTMLElement }>('again');
let asked = false;

/** The button goes with the message: the focus waits on the page, which is loading. */
async function tryAgain(): Promise<void> {
  asked = true;
  retry.value?.();
  await nextTick();
  focusStage();
}

// It failed again: back on the button, which says what happened.
watch(retry, async (failed) => {
  if (!failed || !asked) return;
  await nextTick();
  again.value?.$el.focus();
});

// The page came, and takes the place of the one the focus waited on.
onBeforeUnmount(() => {
  const waiting = document.activeElement?.matches('.workbench[aria-busy="true"]');
  if (asked && waiting) setTimeout(() => focusOncePageShown(focusStage));
});

function reload(): void {
  location.reload();
}
</script>

<!--
  A page's two panes while its chunk is on its way: empty, in the shell that stays around them,
  so a switch only fills them in. When the chunk does not arrive, what can be done about it.
-->
<template>
  <PaneFrame :aria-busy="retry === null ? 'true' : undefined">
    <template v-if="retry === null">
      <p class="sr-only" role="status">Loading…</p>
      <div class="workbench-pane" data-pane="sidebar" />
      <div class="workbench-pane" data-pane="stage" />
    </template>
    <!-- Over both panes, so no view of a phone hides it. -->
    <div
      v-else
      class="workbench-pane col-span-full row-span-full flex flex-col items-center justify-center gap-4 p-6 text-center"
      data-page-failed
    >
      <div :id="messageId" role="alert" class="flex max-w-prose flex-col items-center gap-2">
        <CircleAlert class="size-6 text-muted-foreground" aria-hidden="true" />
        <p class="text-sm font-semibold">This page could not be loaded.</p>
        <p class="text-sm text-pretty text-muted-foreground">
          The connection may be down, or the app was updated since you opened it.
          <template v-if="failures > 1">
            Reloading brings the newest version: your programs are kept, what they ran is not.
          </template>
        </p>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <Button
          ref="again"
          class="pointer-coarse:h-11"
          :aria-describedby="messageId"
          @click="tryAgain"
        >
          <RotateCw />
          Try again
        </Button>
        <!-- A file a new version took away never comes, however often it is asked for. -->
        <Button v-if="failures > 1" variant="outline" class="pointer-coarse:h-11" @click="reload">
          Reload the app
        </Button>
      </div>
    </div>
  </PaneFrame>
</template>
