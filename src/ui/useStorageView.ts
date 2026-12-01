import { computed, nextTick, shallowRef } from 'vue';
import type { RegisterLink, RegisterWrite } from '@/core/registerLink';
import type { CpuMoment } from './cpuMoment';
import { equationText, registerChoices, unavailableText } from './storageView';
import type { TopicSectionInfo } from './topicSections';
import { useHexStyle } from './useHexStyle';
import { useStorageCommands, type StorageCircuit } from './useStorageCommands';
import { useStorageFile } from './useStorageFile';
import { useStorageLens } from './useStorageLens';
import { useStorageSequence } from './useStorageSequence';
import type { TopicHost, TopicModel } from './topicModel';

/** The sidebar's sections: which circuit each part of the drawing shows. */
const SECTIONS: readonly TopicSectionInfo[] = [
  { id: 'register', label: 'Register' },
  { id: 'cell', label: 'Memory cell' },
  { id: 'sequence', label: 'Flip-flops in a row' }
];

/** The storage topic over a CPU's moment. */
export function useStorageView(moment: () => CpuMoment<RegisterLink> | null, host: TopicHost) {
  const lens = useStorageLens(() => moment()?.link ?? null);
  const file = useStorageFile(() => moment()?.link ?? null);
  const sequence = useStorageSequence();
  const hexStyle = useHexStyle();

  /** The sections of the drawing, while they are drawn. */
  const places = {
    register: shallowRef<HTMLElement | null>(null),
    cell: shallowRef<HTMLElement | null>(null),
    file: shallowRef<HTMLElement | null>(null),
    sequence: shallowRef<HTMLElement | null>(null)
  };
  const reveal = (circuit: StorageCircuit): void => void host.reveal(() => places[circuit].value);

  // A circuit picked in the sidebar may be far down the drawing, or out of sight: the page goes
  // to it, so the pick is seen to do something.
  function pickCell(id: Parameters<typeof lens.cell.pick>[0]): void {
    lens.cell.pick(id);
    reveal('cell');
  }
  function pickSequence(id: Parameters<typeof sequence.pick>[0]): void {
    sequence.pick(id);
    reveal('sequence');
  }

  /** A register picked in the file is shown where a register is: the focus follows it there. */
  async function showRegister(write: RegisterWrite): Promise<void> {
    lens.show(write);
    // Once the section is named for the new register, so that name is what is read out.
    await nextTick();
    places.register.value?.focus();
    // A press of the pointer shows no focus ring: the section itself comes into sight.
    places.register.value?.scrollIntoView({ block: 'nearest' });
  }

  return {
    lens,
    file,
    sequence,
    /** Takes a section of the drawing as it is drawn, and null as it goes. */
    place: (circuit: StorageCircuit, element: HTMLElement | null): void => {
      places[circuit].value = element;
    },
    pickCell,
    pickSequence,
    showRegister,
    /** The registers the CPU's instruction wrote, when it wrote more than one. */
    written: computed(() =>
      registerChoices(lens.fromCpu.value?.writes ?? []).map((each, index) => ({
        id: index,
        label: each.register
      }))
    ),
    equation: computed(() =>
      equationText(lens.write.value, lens.solution.value.stored, hexStyle.value)
    ),
    edited: lens.isEdited,
    fromCpu: computed(() => lens.fromCpu.value !== null),
    unavailable: computed(() => unavailableText(moment()?.link ?? null)),
    aside: computed(() => (lens.asRun.value ? (lens.fromCpu.value?.note ?? null) : null)),
    // Its circuits are brought in sight as they are worked.
    set: [],
    sections: computed(() => SECTIONS),
    commands: useStorageCommands(lens, file, sequence, reveal),
    restore: lens.restore
  } satisfies TopicModel & Record<string, unknown>;
}

export type StorageView = ReturnType<typeof useStorageView>;
