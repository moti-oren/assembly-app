import { isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['history'] = {
  title: 'היסטוריה',
  about: 'על ההיסטוריה',
  intro: 'כל [[instruction|הוראה]] שרצה מופיעה כאן. בחירה באחת מהן מחזירה לרגע שאחרי שהיא רצה.',
  empty: 'עוד לא רץ כלום',
  executed: (count) => (count === 1 ? 'הוראה אחת רצה' : `${count} הוראות רצו`),
  position: (at, total) => `${at} מתוך ${total}`,
  hidden: (count) =>
    count === 1 ? 'הוראה מוקדמת אחת לא מוצגת.' : `${count} הוראות מוקדמות יותר לא מוצגות.`,
  undone: 'בוטלו: ביצוע מחדש יריץ אותן שוב',
  directTip: 'רצה מפאנל ההוראה, לא מהתוכנית',
  direct: 'ישירה'
};

export const history = isolated(text);
