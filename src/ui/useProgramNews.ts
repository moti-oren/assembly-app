import { nextTick, ref, watch } from 'vue';
import { changeSaid, insertionSaid, type LineChange } from './programNews';

/** What the news is worked out from. */
interface ProgramNewsSource {
  program: () => readonly unknown[];
  /** Line new instructions are inserted before; null = the end. */
  insertAt: () => number | null;
  /** The last move or delete of a line, wherever it was asked for. */
  lastChange: () => LineChange | null;
}

/**
 * What a screen reader is told of the program: a line moved or deleted, or another place for new
 * lines, from the panel or from the command palette, which change no text it would hear.
 */
export function useProgramNews(source: ProgramNewsSource) {
  const said = ref('');

  // Emptied first and filled a tick later: a live region stays silent when its text is set to
  // what it already says, as it would be for the same move made twice.
  function announce(text: string | null): void {
    said.value = '';
    if (text === null) return;
    void nextTick(() => {
      said.value = text;
    });
  }

  watch(source.lastChange, (change) => announce(change && changeSaid(change)));
  // With the program as it was, the place itself was chosen: an edit moves it along by itself.
  watch([source.program, source.insertAt], ([program, insertAt], [was]) => {
    if (program === was) announce(insertionSaid(insertAt));
  });

  return { said, announce };
}
