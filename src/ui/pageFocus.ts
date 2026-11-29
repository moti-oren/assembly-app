/** Where the focus goes when what held it is gone: plain DOM, for whoever took it away. */

function focusOn(selector: string): boolean {
  const element = document.querySelector<HTMLElement>(selector);
  element?.focus();
  return element !== null && document.activeElement === element;
}

/** The stage, or the whole page where the stage is out of sight (a phone's other views). */
export function focusStage(): void {
  if (!focusOn('[data-pane="stage"]')) focusOn('.workbench');
}

/** The tab on show in the strip, or the stage where there is no strip. */
export function focusShownTab(): void {
  if (!focusOn('[data-tab][aria-current]')) focusStage();
}
