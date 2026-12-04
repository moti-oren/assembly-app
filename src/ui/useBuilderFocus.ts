import { onMounted } from 'vue';

/** Where the builder's focus goes: its input, or on a touch screen its card. */
export function useBuilderFocus(
  card: () => HTMLElement | null | undefined,
  input: () => { focus: () => void } | null
) {
  const focusInput = (): void => input()?.focus();

  const onTouchScreen = (): boolean => window.matchMedia('(pointer: coarse)').matches;

  /**
   * The page opens ready to type. Not on a touch screen: focusing there opens the on-screen
   * keyboard over half the page.
   */
  function focusInputOnLoad(): void {
    // A dialog that opened first (a shared link asking) keeps the focus: this workbench loads late.
    const dialogOpen = document.querySelector('[role="dialog"], [role="alertdialog"]') !== null;
    if (!onTouchScreen() && !dialogOpen) focusInput();
  }

  /**
   * Brings the focus to the builder when an edit starts or ends. On a touch screen that is the
   * card itself, not its input: a screen reader lands on the builder and no keyboard opens.
   */
  function focusBuilder(): void {
    if (onTouchScreen()) card()?.focus();
    else focusInput();
  }

  /**
   * After a pick, the button that was pressed or the word that was removed is gone: the focus goes
   * back to the builder. Typing goes on where it was; a tap on a touch screen opens no keyboard.
   */
  function refocus(): void {
    const element = card();
    if (element?.contains(document.activeElement) && document.activeElement?.tagName === 'INPUT')
      return;
    focusBuilder();
  }

  onMounted(focusInputOnLoad);

  return { focusInput, focusBuilder, refocus };
}
