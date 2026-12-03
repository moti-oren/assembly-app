import { tabs } from './tabs';

/** The words of the header, and of its menu below a desktop. */
export const header = {
  commands: 'Commands',
  menu: 'Menu',
  menuLabelCpu: 'Topics, share, compare, examples and settings',
  menuLabelTopic: 'Topics and settings',
  tabsOpen: (count: number) => `· ${count} open`,
  tabsNone: '· new and recent',
  goTo: (label: string) => `Go to ${label}`,
  topicName: (name: string) => `· ${name}`,
  moreLabel: 'More: share, compare and challenges',
  more: 'More',
  share: 'Share this program',
  shareEmpty: 'The program is empty',
  shareHint: 'A link that opens this program',
  compare: 'Compare the CPUs',
  compareHint: 'One task on all three CPUs',
  challenges: 'Challenges',
  challengesHint: 'Small tasks, checked as you go',
  examples: 'Examples',
  examplesHint: 'Each opens in a new tab',
  close: 'Close',
  drawer: {
    code: { word: tabs.views.code, label: 'Code: the instruction and the program' },
    controls: {
      word: tabs.views.controls,
      label: 'Controls: what this page shows, and where it came from'
    }
  }
};
