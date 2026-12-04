import { code, isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['panel'] = {
  resize: (label) => `שינוי גודל הפאנל ${label}`,
  resizeValue: (percent) => `${code(`${percent}%`)} לפאנל שמעל`,
  resizeTip: 'גרירה משנה את הגודל',
  moveTip: `${code('Alt+Up')} או ${code('Alt+Down')} מזיזים את הפאנל; גם גרירה של הכותרת שלו`,
  expand: (label) => `הרחבת הפאנל ${label}`,
  collapse: (label) => `כיווץ הפאנל ${label}`,
  close: (label) => `סגירת הפאנל ${label}`,
  closeTip: (label) => `סגירת ${label}`
};

export const panel = isolated(text);
