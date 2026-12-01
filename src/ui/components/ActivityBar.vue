<script setup lang="ts">
import { computed } from 'vue';
import { MessageSquare, Settings } from '@lucide/vue';
import { TOPIC_CHOICES, type TopicId } from '@/ui/topics';
import { useFeedback } from '@/ui/useFeedback';
import { useSettings } from '@/ui/useSettings';
import { useStartPage } from '@/ui/useStartPage';
import { useTopic } from '@/ui/useTopic';
import TopicIcon from './TopicIcon.vue';

const { topic, goTo: goToTopic } = useTopic();
const feedback = useFeedback();
const settings = useSettings();
const startPage = useStartPage();

/** The start page stands in the CPU's place, with the topics that are parts of its page. */
const current = computed(() => (startPage.shown.value ? 'cpu' : topic.value));

/** From the start page any of them opens the CPU, which they are parts of. */
function goTo(id: TopicId): void {
  if (startPage.shown.value) startPage.leave();
  goToTopic(id);
}
</script>

<!--
  The column down the left edge of a desktop, VS Code style: the topics at the top, and at the
  foot what belongs to the app rather than to a page. Part of the shell, so it stays as pages
  change, and a topic pressed keeps the focus.
-->
<template>
  <div class="activity-bar">
    <nav class="flex flex-col" aria-label="Topics">
      <button
        v-for="choice in TOPIC_CHOICES"
        :key="choice.id"
        type="button"
        class="activity-item"
        :title="choice.title"
        :aria-current="current === choice.id ? 'page' : undefined"
        @click="goTo(choice.id)"
      >
        <TopicIcon :topic="choice.id" />
        <span>{{ choice.label }}</span>
      </button>
    </nav>
    <div class="mt-auto flex flex-col">
      <button
        v-if="feedback.available"
        type="button"
        class="activity-item"
        title="Send feedback"
        aria-label="Send feedback"
        aria-haspopup="dialog"
        data-feedback-opener
        @click="feedback.open.value = true"
      >
        <MessageSquare aria-hidden="true" />
        <span aria-hidden="true">Feedback</span>
      </button>
      <button
        type="button"
        class="activity-item"
        title="Settings"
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
