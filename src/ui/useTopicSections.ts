import { computed } from 'vue';
import { createGlobalState, useLocalStorage } from '@vueuse/core';
import { STORAGE_KEYS } from './storageKeys';
import { defaultTopicLayout, readTopicLayout, type TopicLayout } from './topicLayout';
import { readCollapsed } from './topicSections';
import type { LinkedTopic } from './topics';

/**
 * How the sections of the topics' sidebars were left, remembered: which are collapsed to their
 * headers or closed, their order, and the ones made shorter.
 */
export const useTopicSections = createGlobalState(() => {
  const collapsed = useLocalStorage<string[]>(STORAGE_KEYS.topicSections, [], {
    serializer: { read: readCollapsed, write: (value) => JSON.stringify(value) }
  });
  const layout = useLocalStorage<TopicLayout>(STORAGE_KEYS.topicLayout, defaultTopicLayout(), {
    serializer: { read: readTopicLayout, write: (value) => JSON.stringify(value) }
  });

  /** Whether every section is open, in its first place and as tall as what it holds. */
  const isDefault = computed(
    () =>
      collapsed.value.length === 0 &&
      Object.keys(layout.value.order).length === 0 &&
      Object.keys(layout.value.heights).length === 0
  );

  function isCollapsed(key: string): boolean {
    return collapsed.value.includes(key);
  }

  function toggle(key: string): void {
    collapsed.value = isCollapsed(key)
      ? collapsed.value.filter((each) => each !== key)
      : [...collapsed.value, key];
  }

  function expand(key: string): void {
    if (isCollapsed(key)) toggle(key);
  }

  function isClosed(key: string): boolean {
    return layout.value.closed.includes(key);
  }

  /** A section asked for again opens up, even if it was collapsed when it was closed. */
  function setClosed(key: string, closed: boolean): void {
    const others = layout.value.closed.filter((each) => each !== key);
    layout.value = { ...layout.value, closed: closed ? [...others, key] : others };
    if (!closed) expand(key);
  }

  function orderOf(topic: LinkedTopic): readonly string[] {
    return layout.value.order[topic] ?? [];
  }

  function setOrder(topic: LinkedTopic, order: string[]): void {
    layout.value = { ...layout.value, order: { ...layout.value.order, [topic]: order } };
  }

  function heightOf(key: string): number | undefined {
    return layout.value.heights[key];
  }

  /** Gives a section a height, or (undefined) the height of what it holds again. */
  function setHeight(key: string, height: number | undefined): void {
    const heights = { ...layout.value.heights };
    if (height === undefined) delete heights[key];
    else heights[key] = height;
    layout.value = { ...layout.value, heights };
  }

  /** The order, the heights and what is collapsed; a section closed stays closed. */
  function reset(): void {
    collapsed.value = [];
    layout.value = { ...defaultTopicLayout(), closed: layout.value.closed };
  }

  return {
    isDefault,
    isCollapsed,
    toggle,
    expand,
    isClosed,
    setClosed,
    orderOf,
    setOrder,
    heightOf,
    setHeight,
    reset
  };
});
