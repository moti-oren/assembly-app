import { useTemplateRef } from 'vue';
import type { MemoryPlace } from './flatMemory';
import type { WorkbenchPage } from './useWorkbench';

/** What the instruction builder exposes to the page. */
interface BuilderHandle {
  focus: () => void;
  fold: () => void;
  clear: () => void;
}

/** What a memory panel exposes to the page. */
export interface MemoryHandle {
  showStackTop: () => void;
  showLastAccess: () => void;
  /** Jumps to one of the places the panel was given, by its label. */
  showPlace?: (label: string) => void;
}

/** The memory panel of an architecture, which its own workbench puts in the stage. */
export interface MemoryPanel {
  handle: () => MemoryHandle | null;
  /** Whether the last instruction touched memory, so there is an access to show. */
  hasLastAccess: () => boolean;
  /** The places to jump to, when it has any besides the stack. */
  places?: readonly MemoryPlace[];
}

/**
 * The page actions that reach into a workbench's builder, which its template marks with
 * `ref="builder"`, and into its architecture's memory panel.
 */
export function useWorkbenchPage(memory: MemoryPanel): WorkbenchPage {
  const places = memory.places ?? [];
  const labels = places.filter((place) => !place.stack).map((place) => place.label);
  const builder = useTemplateRef<BuilderHandle>('builder');
  return {
    focusBuilder: () => builder.value?.focus(),
    foldBuilder: () => builder.value?.fold(),
    clearBuilder: () => builder.value?.clear(),
    showStackTop: () => memory.handle()?.showStackTop(),
    showLastAccess: () => memory.handle()?.showLastAccess(),
    memoryPlaces: () => labels,
    showMemoryPlace: (label) => memory.handle()?.showPlace?.(label),
    hasLastAccess: memory.hasLastAccess
  };
}
