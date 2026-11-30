import { computed } from 'vue';
import { moveAmongVisible } from './reorder';
import type { SidebarState } from './sidebarColumn';
import { movedHeight, topicSectionStyle, wholeOrder } from './topicLayout';
import { sectionKey, type TopicSectionInfo, type TopicSwitch } from './topicSections';
import type { LinkedTopic } from './topics';
import { useTopicSections } from './useTopicSections';

/** A topic's sidebar, as the column every page shares takes it. */
export function useTopicColumn(topic: LinkedTopic, sections: () => readonly TopicSectionInfo[]) {
  const kept = useTopicSections();
  const nameOf = (id: string): string => sectionKey(topic, id);
  const isClosed = (id: string): boolean => kept.isClosed(nameOf(id));

  const whole = computed(() =>
    wholeOrder(
      kept.orderOf(topic),
      sections().map((section) => section.id)
    )
  );
  const switched = computed(() => sections().filter((section) => section.switchName));
  const closable = computed(() => switched.value.map((section) => section.id));
  const keys = computed(() =>
    whole.value.filter((id) => {
      const section = sections().find((each) => each.id === id);
      return section !== undefined && !(section.switchName && isClosed(id));
    })
  );
  const labels = computed<Record<string, string>>(() =>
    Object.fromEntries(sections().map((section) => [section.id, section.label]))
  );

  const state: SidebarState<string> = {
    isCollapsed: (id) => kept.isCollapsed(nameOf(id)),
    toggle: (id) => kept.toggle(nameOf(id)),
    styleOf: (id) => topicSectionStyle(kept.isCollapsed(nameOf(id)), kept.heightOf(nameOf(id))),
    resize: ({ above, dy, heights, natural }) =>
      kept.setHeight(nameOf(above), movedHeight(heights.get(above) ?? 0, natural, dy))
  };

  /** Makes a section visible number `to`; those not on show keep their places. */
  function move(id: string, to: number): void {
    kept.setOrder(topic, moveAmongVisible(whole.value, keys.value, id, to));
  }

  /** The sections that can be closed, for their switches in the bar and the palette. */
  const switches = computed<TopicSwitch[]>(() =>
    switched.value.map((section) => ({
      id: section.id,
      name: section.switchName ?? section.label,
      shown: !isClosed(section.id),
      flip: () => kept.setClosed(nameOf(section.id), !isClosed(section.id))
    }))
  );

  return {
    keys,
    labels,
    closable,
    state,
    move,
    close: (id: string) => kept.setClosed(nameOf(id), true),
    switches
  };
}

export type TopicColumn = ReturnType<typeof useTopicColumn>;
