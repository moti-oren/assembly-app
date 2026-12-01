<script setup lang="ts">
import { computed, nextTick, onActivated, onMounted, ref, useTemplateRef } from 'vue';
import type { CpuMoment } from '@/ui/cpuMoment';
import { momentCommands } from '@/ui/momentCommands';
import { SOURCE_SECTION } from '@/ui/topicSections';
import { TOPIC_PAGES, type LinkedTopic } from '@/ui/topics';
import { TOPIC_WAYS } from '@/ui/topicWays';
import { useAppCommands } from '@/ui/useAppCommands';
import { useStageCommands } from '@/ui/useStageSections';
import { useTopicColumn } from '@/ui/useTopicColumn';
import type { TopicView } from '@/ui/useTopicPart';
import { useTopicViewCommands } from '@/ui/useTopicViewCommands';
import CommandPalette from './CommandPalette.vue';
import PaneFrame from './PaneFrame.vue';
import ShellParts from './ShellParts.vue';
import TopicBar from './TopicBar.vue';
import TopicStrip from './TopicStrip.vue';

const props = defineProps<{
  topic: LinkedTopic;
  view: TopicView;
  /** The moment of the CPU the topic follows. */
  moment: CpuMoment<unknown>;
}>();
const emit = defineEmits<{ seek: [position: number]; back: [] }>();

const paletteOpen = ref(false);
/** What the stage shows, for a screen reader and on a phone's tab: `Circuit`. */
const stageLabel = computed(() => TOPIC_PAGES[props.topic].stage);

const column = useTopicColumn(props.topic, () => [SOURCE_SECTION, ...props.view.sections.value]);
const { switches } = column;
const viewCommands = useTopicViewCommands(() => stageLabel.value, column);
const stageCommands = useStageCommands();
const app = useAppCommands();
const allCommands = computed(() => [
  ...momentCommands(props.moment, {
    seek: (position) => emit('seek', position),
    back: () => emit('back')
  }),
  ...props.view.commands.value,
  ...app.value,
  ...stageCommands.value,
  ...viewCommands.value
]);

// A page opened from a control that is gone (a link in the last page's bar) starts at its stage;
// a control of the shell, such as a tab, keeps the focus it has. The last
// page's bar leaves the shell only once this page has filled it, a flush later.
const stage = useTemplateRef<HTMLElement>('stage');
async function focusStage(): Promise<void> {
  await nextTick();
  const held = document.activeElement;
  if (held && held !== document.body && held.isConnected) return;
  stage.value?.focus({ preventScroll: true });
}
onMounted(() => void focusStage());
onActivated(() => void focusStage());
</script>

<!--
  What a topic's page, below a desktop, puts in the shell, the same three zones as a CPU's
  workbench: what is set in a sidebar, what is drawn on the stage, and a bar under both; also the
  strip that keeps the operation in sight.
-->
<template>
  <ShellParts @commands="paletteOpen = true">
    <template #strip>
      <TopicStrip
        :moment="moment"
        :equation="view.equation.value"
        :edited="view.edited.value"
        :unavailable="!view.edited.value && view.unavailable.value !== null"
        @back="$emit('back')"
      />
    </template>
    <template #bar>
      <TopicBar
        :moment="moment"
        :edited="view.edited.value"
        :from-cpu="view.fromCpu.value"
        :ways="TOPIC_WAYS[topic]"
        :switches="switches"
        @seek="$emit('seek', $event)"
        @restore="view.restore()"
      >
        <slot name="bar" />
        <template v-if="$slots.above" #above><slot name="above" /></template>
        <template v-if="$slots.more" #more="more"><slot name="more" v-bind="more" /></template>
      </TopicBar>
    </template>
  </ShellParts>
  <CommandPalette v-model:open="paletteOpen" :commands="allCommands" />

  <PaneFrame>
    <slot name="sidebar" :column="column" />
    <!-- Sections query the stage's width, not the window's: the sidebar takes a share of that. -->
    <div
      ref="stage"
      class="@container workbench-pane outline-none"
      data-pane="stage"
      role="region"
      tabindex="-1"
      :aria-label="stageLabel"
    >
      <slot name="stage" />
    </div>
  </PaneFrame>
</template>
