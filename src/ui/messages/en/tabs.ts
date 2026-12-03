import { PHONE_VIEW_LABELS } from '../../layoutMode';

/** The words of the tabs: a phone's views, the strip of open tabs and the sheet that lists them. */
export const tabs = {
  viewName: 'View',
  newTab: 'New tab',
  views: { ...PHONE_VIEW_LABELS, controls: 'Controls' },
  strip: {
    name: 'Open tabs',
    said: (name: string, cpu: string) => `${name}, ${cpu}, is on show`,
    saidNew: 'New tab is on show'
  },
  item: {
    field: 'Name of the tab',
    close: (name: string) => `Close ${name}`,
    rename: (name: string, cpu: string) => `${name} (${cpu}): double-click to rename`
  },
  sheet: {
    title: 'Tabs',
    description: 'The open tabs, a new one, and the programs worked on before',
    open: 'Open tabs'
  }
};
