import { isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['startPage'] = {
  example: 'פתיחת דוגמה',
  write: 'כתיבת הוראה',
  showCpu: 'הצגת המעבד',
  commands: 'כל הפקודות',
  cpuChoice: {
    label: (cpu) => `מעבד: ${cpu}. החלפת המעבד`,
    row: (cpu) => `מעבד: ${cpu}`,
    newTabs: 'לשוניות חדשות נפתחות איתו',
    group: 'מעבד: לשוניות חדשות נפתחות איתו'
  },
  recent: {
    name: 'תוכניות אחרונות',
    heading: 'אחרונות',
    clear: 'ניקוי התוכניות האחרונות',
    summary: (cpu, lines) => `${cpu} · ${lines}`,
    remove: (name, cpu, lines) => `הסרת ${name}, ${cpu}, ${lines}, מהתוכניות האחרונות`,
    removeTip: 'הסרה מהרשימה'
  },
  lines: (count) => (count === 1 ? 'שורה אחת' : `${count} שורות`)
};

export const startPage = isolated(text);
