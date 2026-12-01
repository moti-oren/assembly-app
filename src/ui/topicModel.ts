import type { PaletteCommand } from './paletteCommand';
import type { TopicSectionInfo } from './topicSections';

/** A value that is followed as it changes. */
interface Read<Value> {
  readonly value: Value;
}

/** A topic over a CPU's moment, wherever it is shown: on a page of its own or under the CPU. */
export interface TopicModel {
  /** The operation on show, on one line. */
  equation: Read<string>;
  /** Whether the learner changed what the CPU gave. */
  edited: Read<boolean>;
  /** Whether the CPU's last instruction gave the topic something to show. */
  fromCpu: Read<boolean>;
  /** Why the CPU's last instruction has nothing to show here, when it has nothing. */
  unavailable: Read<string | null>;
  /** A quiet remark on what is shown, such as a result the CPU threw away. */
  aside: Read<string | null>;
  /** The sections of the sidebar under the first. */
  sections: Read<readonly TopicSectionInfo[]>;
  /** The topic's own palette commands. */
  commands: Read<PaletteCommand[]>;
  /** Back to the CPU's own values. */
  restore: () => void;
  /** Stops what moves by itself, as the topic goes out of sight. */
  rest?: () => void;
}

/** What a topic asks of where it is shown. */
export interface TopicHost {
  /** Brings a section of its drawing in sight. */
  reveal: (section: () => HTMLElement | null | undefined) => Promise<void>;
  /** Brings its sidebar in sight. */
  showControls: () => void;
}
