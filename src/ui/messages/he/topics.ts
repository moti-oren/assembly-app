import { isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['topics'] = {
  of: {
    cpu: { label: 'מעבד', name: 'המעבד', title: 'המעבד' },
    logic: { label: 'לוגיקה', name: 'לוגיקה ספרתית', title: 'לוגיקה ספרתית' },
    numbers: { label: 'מספרים', name: 'ייצוג מספרים', title: 'ייצוג מספרים' },
    storage: { label: 'אחסון', name: 'איך ערך נשמר', title: 'איך ערך נשמר' },
    control: { label: 'בקרה', name: 'יחידת הבקרה', title: 'יחידת הבקרה' }
  },
  stages: {
    logic: 'מעגל',
    numbers: 'מספרים',
    storage: 'Flip-flops',
    control: 'יחידת הבקרה'
  },
  barName: 'נושאים',
  feedback: 'משוב',
  sendFeedback: 'שליחת משוב',
  glossary: 'מילון',
  settings: 'הגדרות',
  said: (label, place, detail) =>
    place === 'page'
      ? `דף ${label}: ${detail}`
      : place === 'section'
        ? `החלק ${label}: ${detail}`
        : `סרגל ${label}: ${detail}`
};

export const topics = isolated(text);
