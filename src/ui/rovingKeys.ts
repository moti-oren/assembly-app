/** Whether a key is pressed by itself: with a modifier it is another shortcut's. */
export function isPlainKey(
  event: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>
): boolean {
  return !(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey);
}
