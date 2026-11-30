<script setup lang="ts">
import { x86AluLink } from '@/core/x86AluLink';
import { x86NumberLink } from '@/core/x86NumberLink';
import { x86ControlLink } from '@/core/x86ControlLink';
import { x86RegisterLink } from '@/core/x86RegisterLink';
import { formatInstruction, type Instruction } from '@/core/x86/instructions';
import { assemble, encode } from '@/core/x86/encode';
import type { ExecutionRecord } from '@/core/x86/execute';
import type { CpuState } from '@/core/x86/state';
import { formatLabel } from '@/core/shared/program';
import { Card, CardContent } from '@/components/ui/card';
import { X86_DEVICE_ACCESS } from '@/ui/deviceAccess';
import { describeMemoryAccess } from '@/ui/describe';
import { X86_CODE_PLACE, x86LineCode } from '@/ui/programCode';
import { x86Sounds } from '@/ui/sounds';
import { CLOSE_LABELS } from '@/ui/sidebarLayout';
import type { CpuOf } from '@/ui/useCpu';
import { useDataFlow } from '@/ui/useDataFlow';
import { PANEL_LABELS } from '@/ui/usePanelOrder';
import { usePrediction } from '@/ui/usePrediction';
import { usePreferences } from '@/ui/usePreferences';
import { x86UsesDevices } from '@/ui/usesDevices';
import { useProgramCode } from '@/ui/useProgramCode';
import { useChallenge } from '@/ui/useChallenge';
import { useChallenges } from '@/ui/useChallenges';
import { useStack } from '@/ui/useStack';
import { useWorkbench } from '@/ui/useWorkbench';
import { x86Stack } from '@/ui/x86Stack';
import { useWorkbenchPage } from '@/ui/useWorkbenchPage';
import { x86Predictor } from '@/ui/x86Prediction';
import { X86_GRAMMAR } from '@/ui/x86Grammar';
import AppChrome from './AppChrome.vue';
import ChangeStrip from './ChangeStrip.vue';
import CpuCycle from './CpuCycle.vue';
import CpuDiagram from './CpuDiagram.vue';
import DevicesPanel from './DevicesPanel.vue';
import EncodingPanel from './EncodingPanel.vue';
import FlagsPanel from './FlagsPanel.vue';
import HistoryLog from './HistoryLog.vue';
import InstructionBuilder from './InstructionBuilder.vue';
import LastOperation from './LastOperation.vue';
import MemoryView from './MemoryView.vue';
import PaneFrame from './PaneFrame.vue';
import PredictionBar from './PredictionBar.vue';
import ChallengePanel from './ChallengePanel.vue';
import ProgramPanel from './ProgramPanel.vue';
import RegistersPanel from './RegistersPanel.vue';
import SidebarColumn from './SidebarColumn.vue';
import StackPanel from './StackPanel.vue';
import StageColumn from './StageColumn.vue';
import TransportBar from './TransportBar.vue';

const props = defineProps<{
  cpu: CpuOf<Instruction, CpuState, ExecutionRecord>;
}>();

// The CPU is the same object for the life of the workbench; App keeps it across switches.
const { cpu } = props;
const {
  state,
  history,
  error,
  errorFrom,
  program,
  programSource,
  programStale,
  lastLineMove,
  lockedLines,
  editing,
  insertAt,
  lastRecord,
  lastAfter,
  lastWrites,
  future,
  memoryHeat,
  nextLine,
  finished,
  pending,
  speed
} = cpu;

useDataFlow(state, history);

const { registerBits } = usePreferences();

const page = useWorkbenchPage(() => {
  void state.memoryVersion;
  return lastRecord.value !== null && describeMemoryAccess(state, lastRecord.value) !== null;
});
const { asking, last, tally, skipped, answer, skip, followBuilder, controls } = usePrediction(
  cpu,
  x86Predictor,
  { clearBuilder: page.clearBuilder }
);
const { running } = controls;

const challenge = useChallenge(cpu);
const {
  panels,
  commands,
  registerLink,
  controlUnavailable,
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
} = useWorkbench(controls, {
  aluLink: x86AluLink,
  numberLink: x86NumberLink,
  registerLink: x86RegisterLink,
  controlUnavailable: () => x86ControlLink().unavailable,
  usesDevices: x86UsesDevices,
  commands: () => [
    {
      group: 'CPU',
      label: registerBits.value ? 'Hide the register bits' : 'Show the register bits',
      run: () => {
        registerBits.value = !registerBits.value;
      }
    },
    ...challenge.commands.value
  ],
  soundOf: (record) => x86Sounds(record, state),
  page
});
const { historyShown, bytesShown, devicesShown, inspectedLine, inspect } = panels;
const { leftKeys, rightKeys, state: sidebarState, closable, move, close } = columns;
const stack = useStack(cpu, x86Stack);
const { open: challengesOpen } = useChallenges();

const { programLines, assembled, draft, encodingShown } = useProgramCode(cpu, inspectedLine, {
  format: formatInstruction,
  assemble,
  encode
});
followBuilder(draft);
</script>

<!-- The 8086's panels, in the columns every architecture shares. -->
<template>
  <AppChrome
    v-model:examples-open="examplesOpen"
    v-model:palette-open="paletteOpen"
    v-model:clear-asked="clearAsked"
    v-model:reset-asked="resetAsked"
    :examples="cpu.architecture.examples"
    :commands="commands"
    :program-length="program.length"
    :history-length="historyLength"
    @load-example="openExample"
    @clear-program="clearProgram"
    @reset-cpu="confirmReset"
  >
    <template #strip>
      <ChangeStrip
        :after="lastAfter"
        :running="running"
        :record="lastRecord"
        :phase="pending?.phase ?? null"
        :next="finished ? null : formatLabel(nextLine)"
        :empty="program.length === 0"
      />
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
        v-model:history-shown="historyShown"
        v-model:devices-shown="devicesShown"
        v-model:bytes-shown="bytesShown"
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
  <PaneFrame>
    <!-- Each pane's panels can be dragged into any order, but never into the other pane. -->
    <SidebarColumn
      class="workbench-pane"
      data-pane="sidebar"
      label="The program and the instruction builder"
      :state="sidebarState"
      :keys="leftKeys"
      :labels="PANEL_LABELS"
      :closable="closable"
      :close-labels="CLOSE_LABELS"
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
          :grammar="X86_GRAMMAR"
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
          :format="formatInstruction"
          :code="assembled.lines.map(x86LineCode)"
          :code-place="X86_CODE_PLACE"
          :ip="nextLine"
          :last-line="lastRecord?.line ?? null"
          :finished="finished"
          :source="programSource"
          :editing-line="editing?.line ?? null"
          :stale="programStale"
          :last-move="lastLineMove"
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
          :format="formatInstruction"
          :running="running"
          @seek="cpu.seek"
        />
      </template>
      <template #encoding>
        <EncodingPanel :shown="encodingShown" />
      </template>
    </SidebarColumn>

    <StageColumn
      class="workbench-pane"
      data-pane="stage"
      :keys="rightKeys"
      :start-shown="startShown"
      @examples="examplesOpen = true"
      @write="focusBuilder"
      @commands="paletteOpen = true"
    >
      <template #cpu>
        <CpuDiagram
          :state="state"
          :record="lastRecord"
          :after="lastAfter"
          :pending="pending"
          :stored="registerLink"
          :tick="history.length"
        />
      </template>
      <template #cycle>
        <Card size="sm">
          <CardContent>
            <CpuCycle
              :state="state"
              :record="lastRecord"
              :pending="pending"
              :control-unavailable="controlUnavailable"
            />
          </CardContent>
        </Card>
      </template>
      <template #registers>
        <RegistersPanel
          :state="state"
          :previous="lastRecord?.before.registers ?? null"
          :record="lastRecord"
          :after="lastAfter"
          :stored="registerLink"
          :tick="history.length"
        />
      </template>
      <template #operation>
        <LastOperation :state="state" :record="lastRecord" />
      </template>
      <template #flags>
        <FlagsPanel
          :state="state"
          :previous="lastRecord?.before.flags ?? null"
          :record="lastRecord"
          :tick="history.length"
        />
      </template>
      <template #stack>
        <StackPanel :view="stack" :running="running" @memory="page.showStackTop" />
      </template>
      <template #devices>
        <DevicesPanel :state="state" :access="X86_DEVICE_ACCESS" @input="cpu.setInput" />
      </template>
      <template #memory>
        <MemoryView
          ref="memoryView"
          :state="state"
          :heat="memoryHeat"
          :record="lastRecord"
          :writes="lastWrites"
          :tick="history.length"
        />
      </template>
    </StageColumn>
  </PaneFrame>
</template>
