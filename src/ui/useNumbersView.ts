import { computed } from 'vue';
import type { NumberLink } from '@/core/numberLink';
import type { CpuMoment } from './cpuMoment';
import { equationText, flagsTitle, unavailableText } from './numbersView';
import type { TopicSectionInfo } from './topicSections';
import { useHexStyle } from './useHexStyle';
import { useNumberLens } from './useNumberLens';
import { useNumbersCommands } from './useNumbersCommands';
import { usePageArchitecture } from './usePageSession';
import { architectureLabel } from './architectures';
import type { TopicModel } from './topicModel';

/** The number topic over a CPU's moment. */
export function useNumbersView(moment: () => CpuMoment<NumberLink> | null) {
  const lens = useNumberLens(() => moment()?.link ?? null);
  const hexStyle = useHexStyle();
  const architecture = usePageArchitecture();

  /** A value by itself, or one made wider, sets no flag: no section. */
  const sections = computed<TopicSectionInfo[]>(() => {
    const { flags, note } = lens.view.value;
    const cpu = moment()?.cpu ?? architectureLabel(architecture.value);
    return [
      { id: 'numbers', label: 'What to show' },
      ...(flags.length > 0 || note
        ? [
            {
              id: 'flags',
              label: flagsTitle(lens.view.value, lens.followsCpu.value, cpu),
              switchName: 'Flags'
            }
          ]
        : [])
    ];
  });

  return {
    lens,
    equation: computed(() => equationText(lens.request.value, lens.solution.value, hexStyle.value)),
    edited: lens.isEdited,
    fromCpu: computed(() => lens.fromCpu.value !== null),
    unavailable: computed(() => unavailableText(moment()?.link ?? null)),
    aside: computed(() =>
      lens.discarded.value
        ? 'The CPU throws this result away and keeps only what it says about the two numbers.'
        : null
    ),
    set: [() => lens.byteOrder.value],
    sections,
    commands: useNumbersCommands(lens),
    restore: lens.restore
  } satisfies TopicModel & { lens: unknown };
}

export type NumbersView = ReturnType<typeof useNumbersView>;
