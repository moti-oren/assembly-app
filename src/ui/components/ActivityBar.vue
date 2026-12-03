<script setup lang="ts">
import { computed } from 'vue';
import { BookA, MessageSquare, Settings } from '@lucide/vue';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { spoken } from '@/ui/hebrewText';
import { TOPIC_CHOICES } from '@/ui/topics';
import { useFeedback } from '@/ui/useFeedback';
import { useGlossary } from '@/ui/useGlossary';
import { useLanguage } from '@/ui/useLanguage';
import { useLanguageAttrs } from '@/ui/useLanguageAttrs';
import { useSettings } from '@/ui/useSettings';
import { useTopic } from '@/ui/useTopic';
import TopicIcon from './TopicIcon.vue';

const { topic, goTo } = useTopic();
const feedback = useFeedback();
const glossary = useGlossary();
const settings = useSettings();
const { messages } = useLanguage();
const m = computed(() => messages.value.topics);
/** The bar keeps its place; each item and each tooltip, a portal, reads right to left. */
const { rtl } = useLanguageAttrs();
</script>

<!--
  The column down the left edge of a desktop, VS Code style: the topics at the top, and at the
  foot what belongs to the app rather than to a page. Part of the shell, so it stays as pages
  change, and a topic pressed keeps the focus. Over the start page a topic changes only the
  sidebar (useCpuTopics.ts).
-->
<template>
  <div class="activity-bar">
    <nav class="flex flex-col" :aria-label="spoken(m.barName)">
      <Tooltip v-for="choice in TOPIC_CHOICES" :key="choice.id">
        <TooltipTrigger as-child>
          <button
            type="button"
            v-bind="rtl"
            class="activity-item"
            :aria-current="topic === choice.id ? 'page' : undefined"
            @click="goTo(choice.id)"
          >
            <TopicIcon :topic="choice.id" />
            <span>{{ m.of[choice.id].label }}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent v-bind="rtl" side="right">{{ m.of[choice.id].title }}</TooltipContent>
      </Tooltip>
    </nav>
    <div class="mt-auto flex flex-col">
      <Tooltip v-if="feedback.available">
        <TooltipTrigger as-child>
          <button
            type="button"
            v-bind="rtl"
            class="activity-item"
            :aria-label="spoken(m.sendFeedback)"
            aria-haspopup="dialog"
            data-feedback-opener
            @click="feedback.open.value = true"
          >
            <MessageSquare aria-hidden="true" />
            <span aria-hidden="true">{{ m.feedback }}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent v-bind="rtl" side="right">{{ m.sendFeedback }}</TooltipContent>
      </Tooltip>
      <button
        type="button"
        v-bind="rtl"
        class="activity-item"
        aria-haspopup="dialog"
        data-glossary-opener
        @click="glossary.openTop()"
      >
        <BookA aria-hidden="true" />
        <span>{{ m.glossary }}</span>
      </button>
      <button
        type="button"
        v-bind="rtl"
        class="activity-item"
        aria-haspopup="dialog"
        data-settings-opener
        @click="settings.open.value = true"
      >
        <Settings aria-hidden="true" />
        <span>{{ m.settings }}</span>
      </button>
    </div>
  </div>
</template>
