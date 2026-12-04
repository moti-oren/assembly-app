import { code, isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['builder'] = {
  title: 'הוראה',
  ready: 'מוכנה להרצה',
  readyReplace: (label) => `מוכנה להחליף את ${label}`,
  editing: (label) => `עריכת ${label}`,
  showChoices: 'הצגת האפשרויות',
  complete: {
    replace: {
      before: 'ההוראה שלמה. אפשר להחליף בה את שורה',
      after: ', או לבטל ולהשאיר את השורה כמו שהייתה.'
    },
    run: { before: 'ההוראה שלמה. אפשר להריץ אותה עכשיו, או להוסיף אותה לתוכנית בשורה', after: '.' }
  },
  remove: (label, more) => `הסרת ${code(label)}${more ? ' והמילים שאחריה' : ''}`,
  removeTip: 'הסרת המילה הזו ואלה שאחריה',
  clear: 'ניקוי ההוראה',
  options: {
    name: 'אפשרויות למילה הבאה',
    enterPicks: 'Enter בוחר באפשרות הזו',
    nothing: {
      lead: 'שום דבר לא מתאים ל-“',
      press: '”. לוחצים',
      toEdit: 'כדי לתקן או',
      toStart: 'כדי להתחיל מחדש.'
    }
  },
  actions: {
    cancel: 'ביטול',
    replace: (label) => `החלפת ${label}`,
    add: (label) => `הוספה ב-${label}`,
    run: 'הרצה עכשיו'
  },
  keys: {
    move: 'תזוזה',
    replace: 'החלפה',
    runNow: 'הרצה עכשיו',
    add: 'הוספה',
    pick: 'בחירה',
    cancel: 'ביטול',
    clear: 'ניקוי'
  }
};

export const builder = isolated(text);
