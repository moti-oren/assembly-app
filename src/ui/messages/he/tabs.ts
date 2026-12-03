import { isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['tabs'] = {
  viewName: 'תצוגה',
  newTab: 'לשונית חדשה',
  views: { code: 'קוד', cpu: 'מעבד', memory: 'זיכרון וקלט/פלט', controls: 'פקדים' },
  strip: {
    name: 'לשוניות פתוחות',
    said: (name, cpu) => `${name}, ${cpu}, מוצגת עכשיו`,
    saidNew: 'לשונית חדשה מוצגת עכשיו'
  },
  item: {
    field: 'שם הלשונית',
    close: (name) => `סגירת ${name}`,
    rename: (name, cpu) => `${name} (${cpu}): לחיצה כפולה משנה את השם`
  },
  sheet: {
    title: 'לשוניות',
    description: 'הלשוניות הפתוחות, לשונית חדשה, והתוכניות שעבדו עליהן קודם',
    open: 'לשוניות פתוחות'
  }
};

export const tabs = isolated(text);
