import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  provide,
  shallowReactive,
  type ComputedRef,
  type InjectionKey,
  type Ref
} from 'vue';
import type { PaletteCommand } from './paletteCommand';
import { goToLabel } from './stagePlace';
import { useTopicView } from './useTopicView';

/** A section of the stage as the page's palette knows it. */
interface StagePlace {
  place: () => string;
  element: HTMLElement;
}

const PLACES: InjectionKey<Set<StagePlace>> = Symbol('the sections of the stage');

/** Brings a section of a topic's stage in sight, whatever the layout shows of the page. */
export function useStageReveal(): (section: HTMLElement | null | undefined) => Promise<void> {
  const { showStage } = useTopicView();
  return async (section) => {
    showStage();
    await nextTick();
    section?.scrollIntoView({ block: 'start' });
  };
}

/** The palette commands that go to each section the page's stage holds, from the top down. */
export function useStageCommands(): ComputedRef<PaletteCommand[]> {
  const places = shallowReactive(new Set<StagePlace>());
  provide(PLACES, places);
  const reveal = useStageReveal();

  async function goTo(section: HTMLElement): Promise<void> {
    await reveal(section);
    section.focus({ preventScroll: true });
  }

  return computed(() =>
    [...places]
      .sort((a, b) =>
        a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      )
      .map(({ place, element }) => ({
        group: 'Go to',
        label: goToLabel(place()),
        keywords: 'jump scroll section',
        // The palette must not take the focus back from the section as it closes.
        moves: 'focus',
        run: () => void goTo(element)
      }))
  );
}

const LEVEL: InjectionKey<number> = Symbol('the level of a section of the stage');

/** Says which heading the sections drawn under this one have: a topic under the CPU has its own. */
export function provideStageLevel(level: number): void {
  provide(LEVEL, level);
}

export function useStageLevel(): number {
  return inject(LEVEL, 2);
}

/** Makes a section of the stage a place the palette goes to, for as long as it is drawn. */
export function useStageSection(
  section: Readonly<Ref<HTMLElement | null>>,
  place: () => string
): void {
  const places = inject(PLACES, null);
  let here: StagePlace | null = null;
  onMounted(() => {
    if (!places || !section.value) return;
    here = { place, element: section.value };
    places.add(here);
  });
  onBeforeUnmount(() => here && places?.delete(here));
}
