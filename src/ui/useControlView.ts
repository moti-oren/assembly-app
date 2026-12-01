import { computed, nextTick, shallowRef } from 'vue';
import type { ControlLink } from '@/core/controlLink';
import { equationText, unavailableText } from './controlView';
import type { CpuMoment } from './cpuMoment';
import { sectionKey, type TopicSectionInfo } from './topicSections';
import { useControlCommands } from './useControlCommands';
import { useControlLens } from './useControlLens';
import { useLayoutMode } from './useLayoutMode';
import type { TopicHost, TopicModel } from './topicModel';
import { useTopicSections } from './useTopicSections';

/** The control topic over a CPU's moment. */
export function useControlView(moment: () => CpuMoment<ControlLink> | null, host: TopicHost) {
  const lens = useControlLens(() => moment()?.link ?? null);
  const mode = useLayoutMode();
  const folded = useTopicSections();

  /** The section of the program counter, and the box the word is typed in, once drawn. */
  const places = {
    pc: shallowRef<HTMLElement | null>(null),
    entry: shallowRef<HTMLElement | null>(null)
  };

  // The box is in the sidebar, which may be hidden, or its section folded.
  async function focusWord(): Promise<void> {
    host.showControls();
    folded.expand(sectionKey('control', 'word'));
    await nextTick();
    places.entry.value?.querySelector<HTMLElement>('[data-control-word]')?.focus();
  }

  return {
    lens,
    /** Takes one of them as it is drawn, and null as it goes. */
    place: (id: keyof typeof places, element: HTMLElement | null): void => {
      places[id].value = element;
    },
    // The word as it decodes with every line working; a line the learner broke is said after it.
    equation: computed(() => equationText(lens.word.value, lens.healthy.value, lens.faults.value)),
    edited: lens.isEdited,
    fromCpu: computed(() => lens.fromCpu.value !== null),
    unavailable: computed(() => unavailableText(moment()?.link ?? null)),
    aside: computed(() => null),
    set: [() => lens.faults.value],
    /** A phone's sidebar is another view, so there the fields stay under the bits they are made of. */
    sections: computed<readonly TopicSectionInfo[]>(() => [
      { id: 'word', label: 'Instruction word' },
      ...(mode.value === 'phone'
        ? []
        : [{ id: 'fields', label: 'Fields of the word', switchName: 'Fields' }])
    ]),
    commands: useControlCommands(lens, {
      focusWord: () => void focusWord(),
      revealPc: () => void host.reveal(() => places.pc.value)
    }),
    restore: lens.restore
  } satisfies TopicModel & Record<string, unknown>;
}

export type ControlView = ReturnType<typeof useControlView>;
