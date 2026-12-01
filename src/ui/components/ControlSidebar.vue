<script setup lang="ts">
import type { CpuMoment } from '@/ui/cpuMoment';
import type { TopicColumn } from '@/ui/useTopicColumn';
import { elementOf } from '@/ui/elementOf';
import type { ControlView } from '@/ui/useControlView';
import { useOpenRiscvTab } from '@/ui/useOpenRiscvTab';
import { Button } from '@/components/ui/button';
import ControlFields from './ControlFields.vue';
import ControlWordEntry from './ControlWordEntry.vue';
import TopicSidebar from './TopicSidebar.vue';

const props = defineProps<{ view: ControlView; column: TopicColumn; moment: CpuMoment<unknown> }>();

const riscv = useOpenRiscvTab();
/** The box is the view's to put the keyboard in, for as long as it is drawn. */
const setEntry = (element: unknown): void => {
  props.view.place('entry', elementOf(element));
};
</script>

<!-- The sidebar of the control topic. -->
<template>
  <TopicSidebar :view="view" :column="column" :moment="moment">
    <!-- Only RISC-V's control unit is drawn: the way to it, which leaves the CPU chosen as it is. -->
    <template v-if="riscv.offered.value" #source-action>
      <Button
        variant="outline"
        size="sm"
        class="self-start pointer-coarse:h-11"
        @click="riscv.openRiscvTab"
      >
        Open a RISC-V tab
      </Button>
    </template>
    <template #word>
      <div :ref="setEntry"><ControlWordEntry :lens="view.lens" /></div>
    </template>
    <template #fields><ControlFields :lens="view.lens" /></template>
  </TopicSidebar>
</template>
