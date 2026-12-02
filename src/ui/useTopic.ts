import { computed, ref } from 'vue';
import { createGlobalState, useLocalStorage } from '@vueuse/core';
import { analytics } from './analyticsClient';
import { STORAGE_KEYS } from './storageKeys';
import { isTopicId, type TopicId } from './topics';
import { useLayoutMode } from './useLayoutMode';
import { useTabs } from './useTabs';

/**
 * Which topic is gone to. The activity bar, the header, the palette and the links between topics
 * all change it. On a desktop the topics are parts of the CPU's page; below one, pages of their own.
 */
export const useTopic = createGlobalState(() => {
  const topic = useLocalStorage<TopicId>(STORAGE_KEYS.topic, 'cpu', {
    serializer: { read: (raw) => (isTopicId(raw) ? raw : 'cpu'), write: (id) => id }
  });

  /** Raised each time a topic is gone to, also the one on show: it is brought in sight. */
  const visits = ref(0);
  const mode = useLayoutMode();

  /** Whether the topics are parts of the CPU's own page, rather than pages of their own. */
  const inPage = computed(() => mode.value === 'desktop');
  /** The page on show: that of the topic, or of the CPU when the topics are parts of it. */
  const page = computed<TopicId>(() => (inPage.value ? 'cpu' : topic.value));

  function goTo(id: TopicId): void {
    topic.value = id;
    visits.value++;
  }

  /** Raised each time something of the CPU's stage is asked for: its section opens. */
  const cpuAsks = ref(0);

  /** Opens the CPU's section, for what was asked of its stage, with the sidebar left as it is. */
  function showCpuStage(): void {
    if (inPage.value) cpuAsks.value++;
  }

  /** Puts the CPU's sidebar in the place of a topic's, with nothing else of the page moved. */
  function showCpuSidebar(): void {
    if (inPage.value) topic.value = 'cpu';
  }

  /** Opens the circuit behind the last instruction of the CPU on show. */
  function showCircuit(): void {
    analytics.track({ name: 'circuit-opened', architecture: useTabs().shown.value.architecture });
    goTo('logic');
  }

  /** Opens the last instruction of the CPU on show as arithmetic on numbers. */
  function showNumbers(): void {
    analytics.track({ name: 'numbers-opened', architecture: useTabs().shown.value.architecture });
    goTo('numbers');
  }

  /** Opens the registers the last instruction of the CPU on show wrote, as flip-flops. */
  function showStorage(): void {
    analytics.track({ name: 'storage-opened', architecture: useTabs().shown.value.architecture });
    goTo('storage');
  }

  /** Opens the last instruction of the CPU on show as the control lines it was decoded into. */
  function showControl(): void {
    analytics.track({ name: 'control-opened', architecture: useTabs().shown.value.architecture });
    goTo('control');
  }

  return {
    topic,
    page,
    visits,
    inPage,
    goTo,
    showCpuSidebar,
    cpuAsks,
    showCpuStage,
    showCircuit,
    showNumbers,
    showStorage,
    showControl
  };
});
