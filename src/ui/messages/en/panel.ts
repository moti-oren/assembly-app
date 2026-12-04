/** The words of a sidebar panel's own chrome: its fold button, its close button and its resize line. */
export const panel = {
  resize: (label: string) => `Resize the ${label} panel`,
  resizeValue: (percent: number) => `${percent}% to the panel above`,
  resizeTip: 'Drag to resize',
  moveTip: 'Alt+Up or Alt+Down moves the panel; so does dragging its header',
  expand: (label: string) => `Expand the ${label} panel`,
  collapse: (label: string) => `Collapse the ${label} panel`,
  close: (label: string) => `Close the ${label} panel`,
  closeTip: (label: string) => `Close ${label}`
};
