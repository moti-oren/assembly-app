import { ref } from 'vue';
import { useEventListener } from '@vueuse/core';
import { decodeShare, isShareHash, type ShareProblem, type SharedProgram } from './shareLink';

/**
 * The program in the address, when the page was opened through a share link or one is pasted
 * later: `open` opens it, and `problem` says why one could not be read.
 */
export function useSharedProgram(open: (shared: SharedProgram) => void) {
  const problem = ref<ShareProblem | null>(null);

  async function read(): Promise<void> {
    const hash = location.hash;
    if (!isShareHash(hash)) return;
    // The link is taken out of the address at once: a reload, or a copy of the address, should
    // give the program as it is by then, not this one again.
    history.replaceState(history.state, '', location.pathname + location.search);
    const shared = await decodeShare(hash);
    if (shared === null) return;
    problem.value = null;
    if (typeof shared === 'string') problem.value = shared;
    else open(shared);
  }

  function dismiss(): void {
    problem.value = null;
  }

  useEventListener(window, 'hashchange', read);
  void read();

  return { problem, dismiss };
}
