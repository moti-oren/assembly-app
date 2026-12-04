import { code, isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['program'] = {
  title: 'תוכנית',
  noLines: 'עוד אין שורות',
  finished: 'הסתיימה',
  next: (label) => `השורה הבאה: ${label}`,
  clear: 'ניקוי התוכנית',
  stale: {
    before:
      'התוכנית נערכה אחרי שהתחילה לרוץ: [[return-address|כתובת חזרה]] שהמעבד כבר מחזיק עלולה להצביע עכשיו על שורה אחרת.',
    button: 'איפוס',
    after: 'יריץ אותה מההתחלה.'
  },
  empty: {
    build: 'בונים הוראה',
    press: 'ולוחצים',
    tap: 'ומקישים על',
    toAdd: 'כדי להוסיף אותה כשורה, או',
    example: 'מתחילים מדוגמה'
  },
  lines: 'שורות התוכנית',
  insertHere: 'שורות חדשות נכנסות כאן ·',
  addAtEnd: 'הוספה בסוף במקום זה',
  endOfProgram: 'סוף התוכנית',
  row: {
    ranLast: 'רצה אחרונה',
    takeApartProblem: (bytes, problem) => `פירוק של ${bytes}: ${code(problem)}`,
    takeApart: (label, bytes) => `פירוק קוד המכונה של ${label}, ${bytes}`,
    codeTip: (place) => `קוד המכונה ב${place}. לחיצה מפרקת אותו לחלקים.`,
    givenTip: 'ניתנה באתגר: היא נשארת כמו שהיא',
    locked: 'נעולה'
  },
  place: {
    offset: (number) => `היסט ${code(number)}`,
    address: (number) => `כתובת ${code(number)}`
  },
  actions: {
    edit: 'עריכה',
    moveUp: 'העברה למעלה',
    moveDown: 'העברה למטה',
    insertAbove: 'הוספת שורות חדשות מעליה',
    inspect: 'פירוק קוד המכונה',
    delete: 'מחיקה'
  },
  line: {
    toolbar: (label) => `שורה ${label}`,
    edit: (label) => `עריכת ${label}`,
    editTip: 'עריכת השורה',
    more: (label) => `עוד עבור ${label}: העברה, הוספה, פירוק, מחיקה`,
    sheetDescription: 'עריכה, העברה, הוספה מעליה, פירוק או מחיקה של השורה.',
    remove: (label) => `מחיקת ${label}`,
    removeTip: 'מחיקת השורה'
  },
  news: {
    moved: (from, to) => `${from} עברה ל-${to}`,
    deleted: (line) => `${line} נמחקה`,
    atEnd: 'שורות חדשות נכנסות בסוף התוכנית',
    above: (label) => `שורות חדשות נכנסות מעל ${label}`,
    stays: (label) => `${label} ניתנה באתגר: היא נשארת במקומה`,
    cannotEnter: (label) => `${label} לא יכולה לעבור אל בין השורות שהאתגר נותן`
  }
};

export const program = isolated(text);
