/** Where the focus goes when what held it is gone: plain DOM, for whoever took it away. */

import type { LinkedTopic, TopicId } from './topics';

function focusOn(selector: string, options?: FocusOptions): boolean {
  const element = document.querySelector<HTMLElement>(selector);
  element?.focus(options);
  return element !== null && document.activeElement === element;
}

/** The stage, or the whole page where the stage is out of sight (a phone's other views). */
export function focusStage(): void {
  if (!focusOn('[data-pane="stage"]')) focusOn('.workbench');
}

/** The header of a topic under the CPU; it comes in sight unless told otherwise. */
export function focusTopic(topic: TopicId, options?: FocusOptions): void {
  focusOn(`[data-topic="${topic}"] [aria-expanded]`, options);
}

/** The first header of the sidebar on show. */
export function focusSidebar(): void {
  const toggles = document.querySelectorAll<HTMLElement>('[data-pane="sidebar"] .sidebar-toggle');
  [...toggles].find((toggle) => toggle.checkVisibility())?.focus();
}

/** Whether what holds the focus keeps it as a topic is gone to: it is there still. */
export function staysPut(held: Element | null): boolean {
  if (!held || !held.checkVisibility()) return false;
  return held.closest('.activity-bar, [data-pane="sidebar"]') !== null;
}

/** Whether a topic's header holds the focus, and so was read out. */
export function topicHasFocus(topic: LinkedTopic): boolean {
  return document.activeElement?.closest(`[data-topic="${topic}"] [aria-expanded]`) != null;
}

/** The CPU's own choice, on the start page or in a phone's empty program, or the stage. */
export function focusCpuChoice(): void {
  if (!focusOn('[data-cpu-choice]')) focusStage();
}

/**
 * Runs `focus` once the page on show has arrived: a CPU shown for the first time is a chunk that is
 * still on its way, with an empty page in its place that would take the focus with it when it goes.
 */
export function focusOncePageShown(focus: () => void, tries = 40): void {
  if (tries > 0 && document.querySelector('.workbench[aria-busy="true"]')) {
    setTimeout(() => focusOncePageShown(focus, tries - 1), 50);
    return;
  }
  focus();
}

/** The recent program at a place of the list, or the last one, or the stage with none left. */
export function focusRecentRow(place: number): void {
  // A list in a view a phone does not show stays in the page, and takes no focus.
  const rows = [...document.querySelectorAll<HTMLElement>('[data-recent-row]')].filter(
    (row) => row.getClientRects().length > 0
  );
  const row = rows[Math.min(Math.max(place, 0), rows.length - 1)];
  if (row) row.focus();
  else focusStage();
}

/** The tab on show in the strip, or the stage where there is no strip. */
export function focusShownTab(): void {
  if (!focusOn('[data-tab][aria-current]')) focusStage();
}
