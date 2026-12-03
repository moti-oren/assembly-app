<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ArrowRightLeft,
  BookA,
  Ellipsis,
  MessageSquare,
  PanelsTopLeft,
  Search,
  Settings
} from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { spoken } from '@/ui/hebrewText';
import { isApple } from '@/ui/platform';
import { TOPIC_CHOICES, type TopicId } from '@/ui/topics';
import { useFeedback } from '@/ui/useFeedback';
import { useGlossary } from '@/ui/useGlossary';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useLayoutMode } from '@/ui/useLayoutMode';
import { useSettings } from '@/ui/useSettings';
import { useTabs } from '@/ui/useTabs';
import { useTopic } from '@/ui/useTopic';
import BottomSheet from './BottomSheet.vue';
import SheetTabs from './SheetTabs.vue';

defineProps<{
  /** Two letters on the chip beside the name: what is on show. */
  badge: string;
  /** What the one menu below a desktop holds, for a screen reader. */
  menuLabel: string;
}>();
defineEmits<{ commands: [] }>();
/** The one menu below a desktop, which the page on show can also open. */
const menuOpen = defineModel<boolean>('menuOpen', { default: false });

const mode = useLayoutMode();
const { messages } = useLanguage();
const m = computed(() => messages.value.header);
const { rtl, ltr } = useLanguageAttrs();
/**
 * Below a desktop the bar has no room for every button beside the topics and the topic's own
 * switch: the commands become an icon, and the rest goes into one menu.
 */
const compact = computed(() => mode.value !== 'desktop');
const { topic, goTo: goToTopic } = useTopic();
const feedback = useFeedback();
const glossary = useGlossary();
const settings = useSettings();
const { tabs } = useTabs();
const tabsOpen = ref(false);
/** The words of the tabs row of the menu, said as they are shown. */
const tabsTitle = computed(() => messages.value.tabs.sheet.title);
const tabsNote = computed(() =>
  tabs.value.length > 0 ? m.value.tabsOpen(tabs.value.length) : m.value.tabsNone
);
/** There is no activity bar below a desktop: the topics other than the one on show are in the menu. */
const otherTopics = computed(() => TOPIC_CHOICES.filter((each) => each.id !== topic.value));

/** The palette opens with Cmd+K on Apple keyboards, Ctrl+K elsewhere. */
const shortcut = isApple ? '⌘K' : 'Ctrl K';

function goTo(id: TopicId): void {
  menuOpen.value = false;
  goToTopic(id);
}

function feedbackFromMenu(): void {
  menuOpen.value = false;
  feedback.open.value = true;
}

function tabsFromMenu(): void {
  menuOpen.value = false;
  tabsOpen.value = true;
}

/** From the menu's sheet, which closes first: the glossary is a dialog of its own. */
function glossaryFromMenu(): void {
  menuOpen.value = false;
  glossary.openTop();
}

/** From the menu's sheet, which closes first: the settings are a dialog of their own. */
function settingsFromMenu(): void {
  menuOpen.value = false;
  settings.open.value = true;
}
</script>

<!--
  The shell's bar, one for the whole visit: the mark and the name, and the commands; below a
  desktop also one menu with the topics, feedback, the glossary and the settings, which a desktop has in its
  activity bar. App.vue puts the drawer button in `lead`; the page on show fills `actions`, and
  below a desktop the rows of the sheet: what it does in `menu-actions`, and what it lists under
  them in `menu` (ShellParts.vue). The CPU is chosen where work begins and in the settings.
-->
<template>
  <!-- Part of the shell, where only the panes scroll. -->
  <header class="relative z-(--z-sticky) flex-none border-b bg-card">
    <!-- The last button is an icon with no edge of its own: more room on its side sets it in. -->
    <div class="flex h-12 items-center gap-3 pr-5 pl-4 max-sm:gap-2 max-sm:px-3">
      <!--
        The mark is the first thing in the bar at every width, and says which CPU is on show; the
        opening animation lands on it where there is no start page. Below a desktop the name is for a screen reader only: a narrower bar would
        squeeze it away. The topics are the activity bar's, or the menu's below a desktop.
      -->
      <div class="flex min-w-0 items-center gap-2.5 max-lg:shrink-0">
        <div class="die-mark grid shrink-0" aria-hidden="true" data-splash-target="header">
          {{ badge }}
        </div>
        <h1 class="truncate text-sm font-semibold tracking-tight max-lg:sr-only" v-bind="ltr">
          CPU Playground
        </h1>
      </div>
      <slot name="lead" />

      <div class="ml-auto flex items-center gap-1">
        <!-- A page's own actions come first: Commands stays at the right end on every page. -->
        <slot v-if="!compact" name="actions" />
        <!-- Below a desktop it is an icon like the menu beside it: two buttons of one kind. -->
        <Button
          :variant="compact ? 'ghost' : 'outline'"
          :size="compact ? 'icon-sm' : 'sm'"
          v-bind="rtl"
          class="md:text-muted-foreground pointer-coarse:h-11 pointer-coarse:min-w-11"
          :class="compact ? 'mr-1 max-sm:mr-0' : 'ml-1'"
          :aria-label="spoken(m.commands)"
          aria-keyshortcuts="Control+K Meta+K"
          @click="$emit('commands')"
        >
          <Search />
          <template v-if="!compact">
            {{ m.commands }}
            <!-- A screen worked by touch has no keyboard to press it on. -->
            <Kbd class="touch:hidden" v-bind="ltr">{{ shortcut }}</Kbd>
          </template>
        </Button>

        <!--
          Below a desktop there is room for one menu: a sheet with the topics, the page's own
          actions, feedback and the settings, which a desktop has in its activity bar.
        -->
        <template v-if="compact">
          <Button
            variant="ghost"
            size="icon-sm"
            class="pointer-coarse:size-11"
            :aria-label="spoken(menuLabel)"
            aria-haspopup="dialog"
            :aria-expanded="menuOpen"
            data-feedback-opener
            data-glossary-opener
            data-share-opener
            data-settings-opener
            data-tabs-opener
            @click="menuOpen = true"
          >
            <Ellipsis aria-hidden="true" />
          </Button>
          <BottomSheet
            v-model:open="menuOpen"
            translated
            :title="m.menu"
            :description="spoken(menuLabel)"
          >
            <div>
              <!-- A phone has no strip of tabs: they are a sheet of their own. -->
              <button
                v-if="mode === 'phone'"
                type="button"
                class="sheet-row"
                aria-haspopup="dialog"
                :aria-label="spoken(`${tabsTitle} ${tabsNote}`)"
                @click="tabsFromMenu"
              >
                <PanelsTopLeft aria-hidden="true" />
                {{ tabsTitle }}
                <span class="text-muted-foreground">{{ tabsNote }}</span>
              </button>
              <button
                v-for="choice in otherTopics"
                :key="choice.id"
                type="button"
                class="sheet-row"
                @click="goTo(choice.id)"
              >
                <ArrowRightLeft aria-hidden="true" />
                {{ m.goTo(messages.topics.of[choice.id].label) }}
                <!-- The long name says more than the tab's word, except for the CPU's own. -->
                <span v-if="choice.id !== 'cpu'" class="text-muted-foreground">{{
                  m.topicName(messages.topics.of[choice.id].name)
                }}</span>
              </button>
              <slot name="menu-actions" />
              <button
                v-if="feedback.available"
                type="button"
                class="sheet-row"
                @click="feedbackFromMenu"
              >
                <MessageSquare aria-hidden="true" />
                {{ messages.topics.sendFeedback }}
              </button>
              <button type="button" class="sheet-row" @click="glossaryFromMenu">
                <BookA aria-hidden="true" />
                {{ messages.topics.glossary }}
              </button>
              <button type="button" class="sheet-row" @click="settingsFromMenu">
                <Settings aria-hidden="true" />
                {{ messages.topics.settings }}
              </button>
            </div>
            <slot name="menu" />
          </BottomSheet>
          <SheetTabs v-model:open="tabsOpen" />
        </template>
      </div>
    </div>
  </header>
</template>
