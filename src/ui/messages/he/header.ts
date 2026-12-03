import { isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['header'] = {
  commands: 'פקודות',
  menu: 'תפריט',
  menuLabelCpu: 'נושאים, שיתוף, השוואה, דוגמאות והגדרות',
  menuLabelTopic: 'נושאים והגדרות',
  tabsOpen: (count) => (count === 1 ? '· אחת פתוחה' : `· ${count} פתוחות`),
  tabsNone: '· חדשה ואחרונות',
  goTo: (label) => `מעבר אל ${label}`,
  topicName: (name) => `· ${name}`,
  moreLabel: 'עוד: שיתוף, השוואה ואתגרים',
  more: 'עוד',
  share: 'שיתוף התוכנית',
  shareEmpty: 'התוכנית ריקה',
  shareHint: 'קישור שפותח את התוכנית הזו',
  compare: 'השוואת המעבדים',
  compareHint: 'משימה אחת בשלושת המעבדים',
  challenges: 'אתגרים',
  challengesHint: 'משימות קטנות, שנבדקות תוך כדי כתיבה',
  examples: 'דוגמאות',
  examplesHint: 'כל דוגמה נפתחת בלשונית חדשה',
  close: 'סגירה',
  drawer: {
    code: { word: 'קוד', label: 'קוד: ההוראה והתוכנית' },
    controls: { word: 'פקדים', label: 'פקדים: מה הדף מציג, ומאיפה זה הגיע' }
  }
};

export const header = isolated(text);
