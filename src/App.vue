<script setup lang="ts">
import {
  defineAsyncComponent,
  defineComponent,
  h,
  markRaw,
  nextTick,
  onMounted,
  watch,
  type Component,
  type VNode
} from 'vue';
import type { ComparedId } from '@/core/comparison';
import type { ComparisonTask } from '@/core/comparisonTasks';
import ActivityBar from '@/ui/components/ActivityBar.vue';
import AppErrorNotice from '@/ui/components/AppErrorNotice.vue';
import HeaderShell from '@/ui/components/HeaderShell.vue';
import PageSkeleton from '@/ui/components/PageSkeleton.vue';
import ShellOutlet from '@/ui/components/ShellOutlet.vue';
import TabStrip from '@/ui/components/TabStrip.vue';
import ViewTabs from '@/ui/components/ViewTabs.vue';
import ClearRecentDialog from '@/ui/components/ClearRecentDialog.vue';
import ReplaceProgramDialog from '@/ui/components/ReplaceProgramDialog.vue';
import SharedProgramDialog from '@/ui/components/SharedProgramDialog.vue';
import { Button } from '@/components/ui/button';
import { TooltipProvider } from '@/components/ui/tooltip';
import { PanelLeft } from '@lucide/vue';
import { useAppAnalytics } from '@/ui/useAppAnalytics';
import { focusChallenge, restartChallenge } from '@/ui/useChallenge';
import { useChallenges } from '@/ui/useChallenges';
import { useComparison } from '@/ui/useComparison';
import type { CpuSession } from '@/ui/useCpuSession';
import { sound } from '@/ui/soundEngine';
import { useFeedback } from '@/ui/useFeedback';
import { useKeyboardInset } from '@/ui/useKeyboardInset';
import { useLayoutMode } from '@/ui/useLayoutMode';
import { challengesOf, useOpenProgram } from '@/ui/useOpenProgram';
import { usePageLoad } from '@/ui/usePageLoad';
import { usePageNews } from '@/ui/usePageNews';
import { useShownArchitecture } from '@/ui/useShownArchitecture';
import { useSettings } from '@/ui/useSettings';
import { useSidebarLayout } from '@/ui/useSidebarLayout';
import { useWorkbenchView } from '@/ui/useWorkbenchView';
import { useShare } from '@/ui/useShare';
import { providePageSession } from '@/ui/usePageSession';
import { useShellFrame } from '@/ui/useShellFrame';
import { useShellParts } from '@/ui/useShellParts';
import { useSharedProgram } from '@/ui/useSharedProgram';
import { useTabKeys } from '@/ui/useTabKeys';
import { useTabs } from '@/ui/useTabs';
import { useTopic } from '@/ui/useTopic';
import { useTopicMoments } from '@/ui/useTopicMoments';

// Each page is its own chunk, loaded the first time it is shown. Until it has arrived its panes
// stand empty in the shell, which stays as it is, so a switch never leaves the window empty.
function page(loader: () => Promise<Component>): Component {
  const load = usePageLoad();
  const loadingComponent = { render: () => h(PageSkeleton, { load }) };
  return defineAsyncComponent({ loader, loadingComponent, delay: 0, onError: load.onError });
}
const loadX86 = () => import('@/ui/components/X86Workbench.vue');
const loadRv32 = () => import('@/ui/components/Rv32Workbench.vue');
const loadMos6502 = () => import('@/ui/components/Mos6502Workbench.vue');
const X86Workbench = page(loadX86);
const Rv32Workbench = page(loadRv32);
const Mos6502Workbench = page(loadMos6502);
const LogicWorkbench = page(() => import('@/ui/components/LogicWorkbench.vue'));
const NumbersWorkbench = page(() => import('@/ui/components/NumbersWorkbench.vue'));
const StorageWorkbench = page(() => import('@/ui/components/StorageWorkbench.vue'));
const ControlWorkbench = page(() => import('@/ui/components/ControlWorkbench.vue'));
const ChallengesDialog = defineAsyncComponent(() => import('@/ui/components/ChallengesDialog.vue'));
const CompareDialog = defineAsyncComponent(() => import('@/ui/components/CompareDialog.vue'));
const FeedbackDialog = defineAsyncComponent(() => import('@/ui/components/FeedbackDialog.vue'));
const SettingsDialog = defineAsyncComponent(() => import('@/ui/components/SettingsDialog.vue'));
const ShareDialog = defineAsyncComponent(() => import('@/ui/components/ShareDialog.vue'));

const architecture = useShownArchitecture();
const tabs = useTabs();
const { shown } = tabs;
const { topic, page: pageTopic } = useTopic();
useKeyboardInset();
useTabKeys();
useAppAnalytics();
const { open: comparisonOpen, wanted: comparisonWanted } = useComparison();
const { open: challengesOpen, wanted: challengesWanted } = useChallenges();
const workbenchView = useWorkbenchView();
const sidebar = useSidebarLayout();
const { wanted: feedbackWanted } = useFeedback();
const { wanted: settingsWanted } = useSettings();
const { wanted: shareWanted } = useShare();
const mode = useLayoutMode();
const shell = useShellParts();
const { frame, view } = useShellFrame();
const pageNews = usePageNews();
const { drawerOpen } = workbenchView;

const { openSolution, openShared, openChallenge } = useOpenProgram();

/** Opens a task's program, from the comparison. */
function loadSolution(task: ComparisonTask, id: ComparedId): void {
  comparisonOpen.value = false;
  openSolution(task, id);
}

/** Starts a challenge of the CPU on show, from the list; the one of this tab starts over in it. */
function beginChallenge(id: string): void {
  const session = shown.value;
  const started = (): void => void nextTick(focusChallenge);
  if (session.cpu.challengeId.value !== id) {
    openChallenge(session.architecture, id);
    started();
  } else if (session.architecture === 'x86') restartChallenge(session.cpu, started);
  else if (session.architecture === 'rv32') restartChallenge(session.cpu, started);
  else restartChallenge(session.cpu, started);
  topic.value = 'cpu';
  challengesOpen.value = false;
  // Its panel is in the sidebar, which may be folded, behind a drawer or another view.
  workbenchView.show('code');
  sidebar.expand('challenge');
}

const shared = useSharedProgram(openShared);

// The other topics show the last instruction of the CPU on show.
const moments = useTopicMoments(() => shown.value);

function workbenchOf(session: CpuSession): VNode {
  if (session.architecture === 'x86') return h(X86Workbench, { cpu: session.cpu });
  if (session.architecture === 'rv32') return h(Rv32Workbench, { cpu: session.cpu });
  return h(Mos6502Workbench, { cpu: session.cpu });
}

/**
 * The page of each session, a component of its own named by the session's id: KeepAlive lets go
 * of a page only by its name, once its tab is closed.
 */
const pages = new WeakMap<CpuSession, Component>();
function pageOf(session: CpuSession): Component {
  const found =
    pages.get(session) ??
    markRaw(
      defineComponent({
        name: session.id,
        setup() {
          providePageSession(session);
          return () => workbenchOf(session);
        }
      })
    );
  pages.set(session, found);
  return found;
}

// The other CPUs are fetched once the page is idle, so switching between them seldom waits.
onMounted(() => {
  // One that does not arrive is asked for again, and reported, when its page is shown.
  const prefetch = (): void => void Promise.allSettled([loadX86(), loadRv32(), loadMos6502()]);
  if ('requestIdleCallback' in window) requestIdleCallback(prefetch);
  else setTimeout(prefetch, 1500);
});

// A program left running on a timer would keep stepping out of sight.
watch([() => shown.value.id, pageTopic], () => {
  shown.value.cpu.pause();
  sound.play('detent');
});
</script>

<template>
  <TooltipProvider :delay-duration="250">
    <!--
      The shell, mounted once for the whole visit: the header, the strip under it, the activity
      bar beside the panes and the bar under them. A page fills its own parts into it
      (ShellParts.vue), so going to another page changes only what is in them.
    -->
    <div class="app-surface">
      <!-- `aria-live` rather than a role alone: an open dialog hides everything else of the page. -->
      <p class="sr-only" aria-live="polite" data-page-news>{{ pageNews }}</p>
      <HeaderShell
        v-model:menu-open="shell.menuOpen.value"
        :badge="frame.badge"
        :menu-label="frame.menuLabel"
        @commands="shell.commands"
      >
        <template #lead>
          <!-- On a tablet the sidebar is a drawer over the stage; this opens and closes it. -->
          <Button
            v-if="mode === 'tablet'"
            variant="outline"
            size="sm"
            class="pointer-coarse:h-11"
            :class="drawerOpen ? 'border-foreground/60 bg-muted text-foreground' : ''"
            :aria-pressed="drawerOpen"
            data-drawer-toggle
            :aria-label="frame.drawer.label"
            @click="drawerOpen = !drawerOpen"
          >
            <PanelLeft />
            {{ frame.drawer.word }}
          </Button>
        </template>
        <template #actions><ShellOutlet part="actions" /></template>
        <template #menu-actions><ShellOutlet part="menuActions" /></template>
        <template #menu><ShellOutlet part="menu" /></template>
      </HeaderShell>
      <AppErrorNotice />
      <ShellOutlet v-if="mode !== 'desktop'" part="strip">
        <!-- The strip's height while a page is on its way. -->
        <div
          class="h-8.25 flex-none border-b bg-card max-md:h-7.5 max-md:border-b-0 max-md:bg-recessed"
        />
      </ShellOutlet>
      <ViewTabs
        v-if="mode === 'phone'"
        v-model:view="view"
        :views="frame.views"
        :labels="frame.viewLabels"
      />
      <div class="workbench-frame">
        <ActivityBar v-if="mode === 'desktop'" />
        <div class="page-area">
          <TabStrip v-if="mode !== 'phone' && tabs.tabs.value.length > 0" />
          <!-- A page once shown is kept until its tab is closed, so going back to it is instant. -->
          <KeepAlive :exclude="tabs.gone.value">
            <LogicWorkbench
              v-if="pageTopic === 'logic'"
              :moment="moments.circuit.value"
              @seek="moments.seek"
              @back="topic = 'cpu'"
            />
            <NumbersWorkbench
              v-else-if="pageTopic === 'numbers'"
              :moment="moments.numbers.value"
              @seek="moments.seek"
              @back="topic = 'cpu'"
            />
            <StorageWorkbench
              v-else-if="pageTopic === 'storage'"
              :moment="moments.registers.value"
              @seek="moments.seek"
              @back="topic = 'cpu'"
            />
            <ControlWorkbench
              v-else-if="pageTopic === 'control'"
              :moment="moments.control.value"
              @seek="moments.seek"
              @back="topic = 'cpu'"
            />
            <component :is="pageOf(shown)" v-else :key="shown.id" />
          </KeepAlive>
        </div>
      </div>
      <ShellOutlet part="above" />
      <!-- Part of the shell, with nothing of the page behind it. -->
      <footer class="transport">
        <ShellOutlet part="bar">
          <!-- The bar's own rhythm: its padding around a control's height, a mouse's or a finger's. -->
          <div class="py-2"><div class="h-7 pointer-coarse:h-11" /></div>
        </ShellOutlet>
      </footer>
    </div>
    <ChallengesDialog
      v-if="challengesWanted"
      :architecture="architecture"
      :challenges="challengesOf(architecture)"
      :active="shown.cpu.challengeId.value"
      @start="beginChallenge"
    />
    <CompareDialog v-if="comparisonWanted" v-model:open="comparisonOpen" @load="loadSolution" />
    <FeedbackDialog v-if="feedbackWanted" />
    <SettingsDialog v-if="settingsWanted" />
    <ShareDialog
      v-if="shareWanted"
      :architecture="architecture"
      :program="shown.cpu.program.value"
    />
    <SharedProgramDialog :problem="shared.problem.value" @dismiss="shared.dismiss" />
    <ReplaceProgramDialog />
    <ClearRecentDialog />
  </TooltipProvider>
</template>
