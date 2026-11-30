import { shallowRef, type ShallowRef } from 'vue';

/** The loading of one page's chunk, for the page that stands in its place meanwhile. */
export interface PageLoad {
  /** Loads the chunk again, once loading it failed; null before that, and while it is tried. */
  retry: Readonly<ShallowRef<(() => void) | null>>;
  /** How many times it failed. */
  failures: Readonly<ShallowRef<number>>;
  /** Told by the page's async component that its chunk did not arrive. */
  onError: (error: Error, retry: () => void) => void;
}

/**
 * Follows the loading of a page's chunk, so a page that did not arrive (no connection, or a new
 * version of the app took its file away) can be asked for again.
 */
export function usePageLoad(): PageLoad {
  const retry = shallowRef<(() => void) | null>(null);
  const failures = shallowRef(0);

  function onError(error: Error, again: () => void): void {
    console.error(error);
    failures.value += 1;
    retry.value = () => {
      retry.value = null;
      again();
    };
  }

  return { retry, failures, onError };
}
