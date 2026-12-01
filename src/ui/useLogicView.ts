import { computed } from 'vue';
import type { AluLink } from '@/core/aluLink';
import type { CpuMoment } from './cpuMoment';
import { equationText, logicSections, unavailableText } from './logicView';
import { useHexStyle } from './useHexStyle';
import { useLayoutMode } from './useLayoutMode';
import { useLogicCommands } from './useLogicCommands';
import { useLogicLens } from './useLogicLens';
import type { TopicModel } from './topicModel';

/** The logic topic over a CPU's moment. */
export function useLogicView(moment: () => CpuMoment<AluLink> | null, drawn?: () => boolean) {
  const lens = useLogicLens(() => moment()?.link ?? null, drawn);
  const hexStyle = useHexStyle();
  const mode = useLayoutMode();

  return {
    lens,
    // What a working circuit makes of it: a broken gate is the circuit's own affair.
    equation: computed(() =>
      equationText(lens.request.value, lens.healthy.value.result, hexStyle.value)
    ),
    edited: lens.isEdited,
    fromCpu: computed(() => lens.fromCpu.value !== null),
    unavailable: computed(() => unavailableText(moment()?.link ?? null)),
    aside: computed(() =>
      lens.discarded.value
        ? 'The CPU throws this result away and keeps only what the circuit’s wires say about it.'
        : null
    ),
    set: [() => lens.faultCount.value, () => lens.nandShown.value, () => lens.time.on.value],
    sections: computed(() => logicSections(mode.value === 'phone', lens.followsCpu.value)),
    commands: useLogicCommands(lens),
    restore: lens.restore,
    rest: lens.time.pause
  } satisfies TopicModel & { lens: unknown };
}

export type LogicView = ReturnType<typeof useLogicView>;
