<script setup lang="ts">
import { Timer } from '@lucide/vue';
import type { AluLink } from '@/core/aluLink';
import type { CpuMoment } from '@/ui/cpuMoment';
import { Button } from '@/components/ui/button';
import { useLayoutMode } from '@/ui/useLayoutMode';
import { useLogicView } from '@/ui/useLogicView';
import LogicSidebar from './LogicSidebar.vue';
import LogicStage from './LogicStage.vue';
import LogicTimeSteps from './LogicTimeSteps.vue';
import LogicTimeSwitch from './LogicTimeSwitch.vue';
import TopicWorkbench from './TopicWorkbench.vue';

const props = defineProps<{
  /** The CPU on show in the CPU topic, at the instruction it ran last. */
  moment: CpuMoment<AluLink>;
}>();
defineEmits<{
  /** Move the CPU through its history, to the instruction to show. */
  seek: [position: number];
  back: [];
}>();

const view = useLogicView(() => props.moment);
const { lens } = view;
const mode = useLayoutMode();
</script>

<!-- The logic topic as a page of its own, below a desktop. -->
<template>
  <TopicWorkbench
    topic="logic"
    :view="view"
    :moment="moment"
    @seek="$emit('seek', $event)"
    @back="$emit('back')"
  >
    <template #sidebar="{ column }">
      <LogicSidebar :view="view" :column="column" :moment="moment" />
    </template>
    <template #stage><LogicStage :view="view" /></template>
    <template #bar>
      <LogicTimeSwitch :lens="lens" :compact="mode === 'phone'" />
      <LogicTimeSteps v-if="mode !== 'phone' && lens.time.on.value" :lens="lens" />
    </template>
    <template v-if="mode === 'phone' && lens.time.on.value" #above>
      <LogicTimeSteps :lens="lens" compact />
    </template>
    <!-- A phone's row of gate delays has no room for it. -->
    <template v-if="mode === 'phone' && lens.time.available.value" #more="{ close }">
      <Button
        variant="outline"
        size="sm"
        class="justify-start pointer-coarse:h-11"
        @click="(lens.tryLongestCarry(), close())"
      >
        <Timer />
        Longest carry
      </Button>
    </template>
  </TopicWorkbench>
</template>
