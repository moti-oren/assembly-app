import { isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['transport'] = {
  toolbar: 'פקדי התוכנית וההיסטוריה',
  run: {
    group: 'הרצה',
    run: 'הרצה',
    pause: 'השהיה',
    again: 'הרצה מחדש'
  },
  step: 'צעד',
  phase: {
    hint: 'צעד של שלב אחד בשורה הבאה: הבאה, פענוח ואז ביצוע',
    names: { fetch: 'הבאה', decode: 'פענוח', execute: 'ביצוע' },
    spoken: (name, place) => `${name} ${place}: צעד של שלב אחד`
  },
  blocked: {
    empty: 'קודם מוסיפים שורה לתוכנית',
    ended: 'התוכנית הסתיימה. אפשר להריץ אותה מחדש, או לבטל צעד כדי לחזור אחורה.'
  },
  reset: {
    name: 'איפוס המעבד',
    word: 'איפוס',
    tip: 'מנקה את האוגרים, הדגלים, הזיכרון וההיסטוריה. התוכנית נשארת.'
  },
  speed: {
    name: (speed) => `מהירות ההרצה: ${speed}`,
    labels: { slow: 'איטית', normal: 'רגילה', fast: 'מהירה', instant: 'מיידית' }
  },
  history: {
    group: 'היסטוריה',
    undo: 'ביטול ההוראה האחרונה',
    redo: 'ביצוע מחדש של ההוראה שבוטלה',
    nothingToUndo: 'עוד לא רץ כלום: אין מה לבטל',
    nothingToRedo: 'שום דבר לא בוטל: אין מה לבצע מחדש',
    nothingToMove: 'עוד לא רץ כלום: אין במה לעבור',
    timeline: 'מעבר בין ההוראות שרצו',
    position: (executed, total) => `${executed} מתוך ${total} הוראות רצו`
  },
  panels: {
    group: 'פאנלים וניחוש',
    history: 'היסטוריה',
    io: 'קלט/פלט',
    machineCode: 'קוד מכונה',
    stack: 'מחסנית',
    guess: 'ניחוש'
  },
  more: {
    label: 'פקדים נוספים',
    description: 'ההיסטוריה, מהירות ההרצה, איפוס והפאנלים שמוצגים.'
  },
  unavailable: (label) => `${label}, לא זמין`
};

export const transport = isolated(text);
