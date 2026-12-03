<script setup lang="ts">
import { BookA, MessageSquare, Settings } from '@lucide/vue';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { TOPIC_CHOICES } from '@/ui/topics';
import { useFeedback } from '@/ui/useFeedback';
import { useGlossary } from '@/ui/useGlossary';
import { useSettings } from '@/ui/useSettings';
import { useTopic } from '@/ui/useTopic';
import TopicIcon from './TopicIcon.vue';

const { topic, goTo } = useTopic();
const feedback = useFeedback();
const glossary = useGlossary();
const settings = useSettings();
</script>

<!--
  The column down the left edge of a desktop, VS Code style: the topics at the top, and at the
  foot what belongs to the app rather than to a page. Part of the shell, so it stays as pages
  change, and a topic pressed keeps the focus. Over the start page a topic changes only the
  sidebar (useCpuTopics.ts).
-->
<template>
  <div class="activity-bar">
    <nav class="flex flex-col" aria-label="Topics">
      <Tooltip v-for="choice in TOPIC_CHOICES" :key="choice.id">
        <TooltipTrigger as-child>
          <button
            type="button"
            class="activity-item"
            :aria-current="topic === choice.id ? 'page' : undefined"
            @click="goTo(choice.id)"
          >
            <TopicIcon :topic="choice.id" />
            <span>{{ choice.label }}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">{{ choice.title }}</TooltipContent>
      </Tooltip>
    </nav>
    <div class="mt-auto flex flex-col">
      <Tooltip v-if="feedback.available">
        <TooltipTrigger as-child>
          <button
            type="button"
            class="activity-item"
            aria-label="Send feedback"
            aria-haspopup="dialog"
            data-feedback-opener
            @click="feedback.open.value = true"
          >
            <MessageSquare aria-hidden="true" />
            <span aria-hidden="true">Feedback</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">Send feedback</TooltipContent>
      </Tooltip>
      <button
        type="button"
        class="activity-item"
        aria-haspopup="dialog"
        data-glossary-opener
        @click="glossary.openTop()"
      >
        <BookA aria-hidden="true" />
        <span>Glossary</span>
      </button>
      <button
        type="button"
        class="activity-item"
        aria-haspopup="dialog"
        data-settings-opener
        @click="settings.open.value = true"
      >
        <Settings aria-hidden="true" />
        <span>Settings</span>
      </button>
    </div>
  </div>
</template>
