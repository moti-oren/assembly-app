import type { Messages } from '../en';

/** The words of the glossary dialog, in Hebrew. */
export const glossary: Messages['glossary'] = {
  title: 'מילון מונחים',
  description: 'המונחים של האפליקציה ומה פירושם. אפשר לחפש לפי שם או לפי ההסבר.',
  search: 'חיפוש מונח',
  list: 'מונחים',
  close: 'סגירה',
  noMatch: (query: string) => `אין מונח שמתאים לחיפוש “${query}”.`,
  terms: (n: number) => (n === 1 ? 'מונח אחד' : `${n} מונחים`),
  alsoCalled: 'נקרא גם',
  inHebrew: 'בעברית',
  areas: {
    general: 'כללי',
    numbers: 'מספרים וסיביות',
    x86: '8086',
    rv32: 'RISC-V',
    mos6502: '6502',
    logic: 'לוגיקה',
    storage: 'אחסון',
    control: 'בקרה'
  }
};
