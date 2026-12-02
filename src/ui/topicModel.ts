import type { PaletteCommand } from './paletteCommand';
import type { TopicSectionInfo, TopicSwitch } from './topicSections';
import type { TopicId } from './topics';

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
  /** What else the learner sets in it, beside `edited`. */
  set: readonly (() => unknown)[];
  /** The sections of the sidebar under the first. */
  sections: Read<readonly TopicSectionInfo[]>;
  /** The topic's own palette commands. */
  commands: Read<PaletteCommand[]>;
  /** Back to the CPU's own values. */
  restore: () => void;
  /** Stops what moves by itself, as the topic goes out of sight. */
  rest?: () => void;
}

/** A section of a CPU's page as its header shows it: the CPU's own, or a topic under it. */
export interface FoldPart {
  topic: TopicId;
  label: string;
  open: Read<boolean>;
  /** Whether it is the one gone to, whose sidebar is on the left. */
  current: Read<boolean>;
  /** All there is of it while it is folded, on one line. */
  summary: Read<string>;
  /** Whether the learner changed what the CPU gave. */
  edited: Read<boolean>;
  /** The switches of its sidebar's sections, while that is the sidebar. */
  switches: Read<readonly TopicSwitch[]>;
  toggle: () => void;
  restore: () => void;
}

/** How much of a CPU's page is in sight. */
export interface PageInSight {
  /** Whether the page is on show. */
  onShow: () => boolean;
  /** Whether it is, with the start page in the CPU's place. */
  onStart: () => boolean;
}

/** What a topic asks of where it is shown. */
export interface TopicHost {
  /** Brings a section of its drawing in sight. */
  reveal: (section: () => HTMLElement | null | undefined) => Promise<void>;
  /** Brings its sidebar in sight. */
  showControls: () => void;
}
