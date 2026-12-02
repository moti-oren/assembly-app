<script setup lang="ts">
import {
  computed,
  nextTick,
  onActivated,
  onDeactivated,
  onMounted,
  ref,
  useTemplateRef
} from 'vue';
import { Timer } from '@lucide/vue';
import { Button } from '@/components/ui/button';
import { momentCommands } from '@/ui/momentCommands';
import { SOURCE_SECTION } from '@/ui/topicSections';
import { TOPIC_PAGES, type LinkedTopic } from '@/ui/topics';
import { TOPIC_WAYS } from '@/ui/topicWays';
import { useAppCommands } from '@/ui/useAppCommands';
import { useLayoutMode } from '@/ui/useLayoutMode';
import { useShownTopic } from '@/ui/useShownTopic';
import { useStageCommands } from '@/ui/useStageSections';
import { useTopic } from '@/ui/useTopic';
import { useTopicColumn } from '@/ui/useTopicColumn';
import { useHeldMoments, type TopicMoments } from '@/ui/useTopicMoments';
import { useTopicPageHost } from '@/ui/useTopicPageHost';
import type { TopicModel } from '@/ui/topicModel';
import { useTopicViewCommands } from '@/ui/useTopicViewCommands';
import CommandPalette from './CommandPalette.vue';
import LogicTimeSteps from './LogicTimeSteps.vue';
import LogicTimeSwitch from './LogicTimeSwitch.vue';
import PaneFrame from './PaneFrame.vue';
import ShellParts from './ShellParts.vue';
import TopicBar from './TopicBar.vue';
import TopicControls from './TopicControls.vue';
import TopicStage from './TopicStage.vue';
import TopicStrip from './TopicStrip.vue';

const props = defineProps<{
  topic: LinkedTopic;
  /** The moments of the CPU on show. */
  moments: TopicMoments;
}>();

const { topic: goneTo } = useTopic();
const mode = useLayoutMode();
// Kept alive as another page is shown, it follows nothing there.
const onShow = ref(true);
onActivated(() => (onShow.value = true));
onDeactivated(() => (onShow.value = false));
const moments = useHeldMoments(props.moments, () => onShow.value);
// A page is of one topic for as long as it lives.
const shown = useShownTopic(props.topic, moments, {
  host: useTopicPageHost(),
  follows: () => true,
  drawn: () => true
});
const view: TopicModel = shown.view;
const moment = computed(() => shown.moment.value);
const { seek } = moments;
const back = (): void => {
  goneTo.value = 'cpu';
};
/** The lens of the logic topic, whose adder can be slowed down. */
const logic = shown.topic === 'logic' ? shown.view.lens : null;
const logicSlowed = computed(() => logic?.time.on.value ?? false);

const paletteOpen = ref(false);
/** What the stage shows, for a screen reader and on a phone's tab: `Circuit`. */
const stageLabel = computed(() => TOPIC_PAGES[props.topic].stage);

const column = useTopicColumn(props.topic, () => [SOURCE_SECTION, ...view.sections.value]);
const { switches } = column;
const viewCommands = useTopicViewCommands(() => stageLabel.value, column);
const stageCommands = useStageCommands();
const app = useAppCommands();
const allCommands = computed(() => [
  ...momentCommands(moment.value, { seek, back }),
  ...view.commands.value,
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
  The page of any topic, below a desktop, and what it puts in the shell, the same three zones as a CPU's
  workbench: what is set in a sidebar, what is drawn on the stage, and a bar under both; also the
  strip that keeps the operation in sight.
-->
<template>
  <ShellParts :command-list="allCommands" @commands="paletteOpen = true">
    <template #strip>
      <TopicStrip
        :moment="moment"
        :equation="view.equation.value"
        :edited="view.edited.value"
        :unavailable="!view.edited.value && view.unavailable.value !== null"
        @back="back"
      />
    </template>
    <template #bar>
      <TopicBar
        :moment="moment"
        :edited="view.edited.value"
        :from-cpu="view.fromCpu.value"
        :ways="TOPIC_WAYS[topic]"
        :switches="switches"
        @seek="seek"
        @restore="view.restore()"
      >
        <template v-if="logic">
          <LogicTimeSwitch :lens="logic" :compact="mode === 'phone'" />
          <LogicTimeSteps v-if="mode !== 'phone' && logicSlowed" :lens="logic" />
        </template>
        <template v-if="logic && mode === 'phone' && logicSlowed" #above>
          <LogicTimeSteps :lens="logic" compact />
        </template>
        <!-- A phone's row of gate delays has no room for it. -->
        <template v-if="logic && mode === 'phone' && logic.time.available.value" #more="{ close }">
          <Button
            variant="outline"
            size="sm"
            class="justify-start pointer-coarse:h-11"
            @click="(logic.tryLongestCarry(), close())"
          >
            <Timer />
            Longest carry
          </Button>
        </template>
      </TopicBar>
    </template>
  </ShellParts>
  <CommandPalette v-model:open="paletteOpen" :commands="allCommands" />

  <PaneFrame>
    <TopicControls :shown="shown" :column="column" />
    <!-- Sections query the stage's width, not the window's: the sidebar takes a share of that. -->
    <div
      ref="stage"
      class="@container workbench-pane outline-none"
      data-pane="stage"
      role="region"
      tabindex="-1"
      :aria-label="stageLabel"
    >
      <TopicStage :shown="shown" @seek="seek" />
    </div>
  </PaneFrame>
</template>
