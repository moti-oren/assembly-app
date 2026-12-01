/** The element of what a template ref was given: an element itself, or a component's own. */
export function elementOf(given: unknown): HTMLElement | null {
  if (given instanceof HTMLElement) return given;
  if (typeof given !== 'object' || given === null || !('$el' in given)) return null;
  return given.$el instanceof HTMLElement ? given.$el : null;
}
