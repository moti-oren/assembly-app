<script
  setup
  lang="ts"
  generic="
    Action,
    Instruction extends ChallengeInstruction,
    State extends CpuState,
    Record extends ExecutionRecord<Instruction>,
    Line
  "
>
import { computed, useTemplateRef } from 'vue';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import type { ChallengeInstruction } from '@/core/shared/challenge';
import type { CpuState } from '@/core/shared/state';
import { Card, CardContent } from '@/components/ui/card';
import { vContextMenu } from '@/ui/contextMenu';
import type { EncodingShown } from '@/ui/encodingShown';
import { CLOSE_LABELS, translatedPanelNames } from '@/ui/sidebarLayout';
import { useLanguage } from '@/ui/useLanguage';
import { useChallenges } from '@/ui/useChallenges';
import type { CpuOf } from '@/ui/useCpu';
import { useCpuWorkbench, type LastRun, type WorkbenchKit } from '@/ui/useCpuWorkbench';
import { useCpuTopics } from '@/ui/useCpuTopics';
import { PANEL_LABELS } from '@/ui/usePanelOrder';
import AppChrome from './AppChrome.vue';
import ChallengePanel from './ChallengePanel.vue';
import DevicesPanel from './DevicesPanel.vue';
import HistoryLog from './HistoryLog.vue';
import InstructionBuilder from './InstructionBuilder.vue';
import CpuTopics from './CpuTopics.vue';
import PaneFrame from './PaneFrame.vue';
import PredictionBar from './PredictionBar.vue';
import ProgramPanel from './ProgramPanel.vue';
import SidebarColumn from './SidebarColumn.vue';
import StackPanel from './StackPanel.vue';
import StageColumn from './StageColumn.vue';
import TopicControls from './TopicControls.vue';
import TransportBar from './TransportBar.vue';

const props = defineProps<{
  cpu: CpuOf<Instruction, State, Record>;
  kit: WorkbenchKit<Action, Instruction, State, Record, Line>;
}>();

defineSlots<{
  /** The last result, under the header below a desktop. */
  strip(props: { running: boolean }): unknown;
  encoding(props: { shown: EncodingShown<Instruction, Line> | null }): unknown;
  cpu(props: LastRun): unknown;
  cycle(props: LastRun): unknown;
  registers(props: LastRun): unknown;
  operation(): unknown;
  flags(): unknown;
  memory(): unknown;
}>();

// Both are the same objects for the life of the workbench; App keeps the CPU across switches.
const { cpu, kit } = props;
const {
  state,
  history,
  error,
  errorFrom,
  program,
  programSource,
  programStale,
  lastLineChange,
  lockedLines,
  editing,
  insertAt,
  lastRecord,
  future,
  nextLine,
  finished,
  pending,
  speed
} = cpu;

const { page, controls, prediction, challenge, workbench, code, lineCodes, ran, stack, valueMenu } =
  useCpuWorkbench(cpu, kit);
const { asking, last, tally, skipped, answer, skip } = prediction;
const { running } = controls;
const {
  panels,
  commands,
  columns,
  paletteOpen,
  examplesOpen,
  clearAsked,
  resetAsked,
  historyLength,
  askReset,
  runAgain,
  confirmReset,
  clearProgram,
  focusBuilder,
  tabName,
  startShown,
  leaveStart,
  openExample
} = workbench;
const { devicesShown, inspect } = panels;
const { leftKeys, rightKeys, state: sidebarState, closable, move, close } = columns;
const { programLines, draft, encodingShown } = code;
const { open: challengesOpen } = useChallenges();
const topics = useCpuTopics(useTemplateRef<HTMLElement>('topicFolds'));
const { inPage: topicsHere, sidebar: topicSidebar } = topics;
const historySwitch = topics.sidebarSwitch(panels.historyShown);
const bytesSwitch = topics.sidebarSwitch(panels.bytesShown);
const { messages } = useLanguage();
const panelNames = computed(() => translatedPanelNames(messages.value));
const allCommands = computed(() => [...commands.value, ...topics.commands.value]);
</script>

<!--
  The page of any CPU: the shell's parts, the sidebar, and the stage, whose panels are the
  architecture's own and come through the slots of their names.
-->
<template>
  <AppChrome
    v-model:examples-open="examplesOpen"
    v-model:palette-open="paletteOpen"
    v-model:clear-asked="clearAsked"
    v-model:reset-asked="resetAsked"
    :examples="cpu.architecture.examples"
    :commands="allCommands"
    :program-length="program.length"
    :history-length="historyLength"
    @load-example="openExample"
    @clear-program="clearProgram"
    @reset-cpu="confirmReset"
  >
    <template #strip>
      <slot name="strip" :running="running" />
    </template>
    <template #above>
      <PredictionBar
        :asking="asking"
        :last="last"
        :skipped="skipped"
        :tally="tally"
        @answer="answer"
        @skip="skip"
      />
    </template>
    <template #bar>
      <TransportBar
        v-model:speed="speed"
        v-model:history-shown="historySwitch"
        v-model:devices-shown="devicesShown"
        v-model:bytes-shown="bytesSwitch"
        :finished="finished"
        :empty="program.length === 0"
        :running="running"
        :error="errorFrom === 'program' ? error : null"
        :phase="pending?.phase ?? null"
        :executed="history.length"
        :undone="future.length"
        @step="controls.stepProgram"
        @phase="controls.stepPhase"
        @run="controls.runProgram"
        @pause="controls.pause"
        @undo="cpu.undoLast"
        @redo="cpu.redo"
        @reset="askReset"
        @again="runAgain"
        @seek="cpu.seek"
      />
    </template>
  </AppChrome>

  <!-- Left: what you write. Right: the machine: the CPU, then what is on its bus. -->
  <PaneFrame v-context-menu="valueMenu">
    <!-- Each pane's panels can be dragged into any order, but never into the other pane. -->
    <TopicControls
      v-if="topicSidebar"
      :key="topicSidebar.topic"
      :shown="topicSidebar.shown"
      :column="topicSidebar.column"
    />
    <!-- Kept under a topic's, with the instruction that is being written. -->
    <SidebarColumn
      v-show="!topicSidebar"
      class="workbench-pane"
      data-pane="sidebar"
      label="The program and the instruction builder"
      :state="sidebarState"
      :keys="leftKeys"
      :labels="PANEL_LABELS"
      :closable="closable"
      :close-labels="CLOSE_LABELS"
      :names="panelNames"
      @move="move"
      @close="close"
    >
      <template #challenge>
        <ChallengePanel
          v-if="challenge.challenge.value && challenge.result.value"
          v-model:hint-shown="challenge.hintShown.value"
          :challenge="challenge.challenge.value"
          :result="challenge.result.value"
          :given="challenge.given.value"
          :next="challenge.next.value"
          @restart="challenge.restart"
          @next="challenge.startNext"
          @list="challengesOpen = true"
        />
      </template>
      <template #builder>
        <InstructionBuilder
          ref="builder"
          :grammar="kit.grammar"
          :run="controls.run"
          :add="cpu.addToProgram"
          :error="errorFrom === 'builder' ? error : null"
          :program-lines="programLines"
          :insert-line="insertAt ?? program.length"
          :editing="editing"
          :replace="cpu.replaceEditedLine"
          @cancel-edit="cpu.editLine(null)"
          @begin="leaveStart"
          @draft="draft = $event?.[0] ?? null"
        />
      </template>
      <template #program>
        <ProgramPanel
          v-model:insert-at="insertAt"
          :cpu-name="cpu.architecture.name"
          :tab="tabName"
          :program="program"
          :format="kit.coding.format"
          :code="lineCodes"
          :code-place="kit.codePlace"
          :line-address="kit.lineAddress"
          :ip="nextLine"
          :last-line="lastRecord?.line ?? null"
          :finished="finished"
          :source="programSource"
          :editing-line="editing?.line ?? null"
          :stale="programStale"
          :last-change="lastLineChange"
          :locked="lockedLines"
          @reset="askReset"
          @edit="cpu.editLine"
          @move="cpu.moveProgramLine"
          @clear="clearAsked = true"
          @remove="cpu.removeProgramLine"
          @inspect="inspect"
          @examples="examplesOpen = true"
        />
      </template>
      <template #history>
        <HistoryLog
          :history="history"
          :future="future"
          :format="kit.coding.format"
          :running="running"
          @seek="cpu.seek"
        />
      </template>
      <template #encoding>
        <slot name="encoding" :shown="encodingShown" />
      </template>
    </SidebarColumn>

    <StageColumn
      class="workbench-pane"
      data-pane="stage"
      :keys="rightKeys"
      :start-shown="startShown"
      :fold="topicsHere ? topics.cpu : null"
      @examples="examplesOpen = true"
      @write="focusBuilder"
      @commands="paletteOpen = true"
    >
      <template #cpu><slot name="cpu" v-bind="ran" /></template>
      <template #cycle>
        <Card size="sm">
          <CardContent><slot name="cycle" v-bind="ran" /></CardContent>
        </Card>
      </template>
      <template #registers><slot name="registers" v-bind="ran" /></template>
      <template #operation><slot name="operation" /></template>
      <template #flags><slot name="flags" /></template>
      <template #stack>
        <StackPanel :view="stack" :running="running" @memory="page.showStackTop" />
      </template>
      <template #devices>
        <DevicesPanel :state="state" :access="kit.deviceAccess" @input="cpu.setInput" />
      </template>
      <template #memory><slot name="memory" /></template>
      <template v-if="topicsHere" #topics>
        <div ref="topicFolds"><CpuTopics :topics="topics" /></div>
      </template>
    </StageColumn>
  </PaneFrame>
</template>
