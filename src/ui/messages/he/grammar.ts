import { code, isolated } from '../../hebrewText';
import type { Messages } from '../en';

const text: Messages['grammar'] = {
  endOfProgram: 'סוף התוכנית, היכן שיהיה כשההוראה תרוץ',
  filterInstructions: 'מקלידים כדי לסנן הוראות',
  filter: 'מקלידים כדי לסנן',
  runOrAdd: 'Enter: הרצה עכשיו · Shift+Enter: הוספה לתוכנית',
  pickLine: 'בוחרים שורה לקפוץ אליה, או מקלידים את המספר שלה',
  jumpTo: 'קפיצה לשורה בתוכנית',
  branchTo: 'הסתעפות לשורה בתוכנית',
  lineNumber: 'מספר של שורה בתוכנית',
  x86: {
    categories: {
      transfer: 'העברת נתונים',
      arithmetic: 'אריתמטיקה',
      logic: 'לוגיקה',
      shift: 'הזזה וסיבוב',
      string: 'מחרוזות',
      io: 'קלט ופלט',
      control: 'קפיצות וקריאות',
      interrupt: 'פסיקות',
      flags: 'דגלים ומעבד'
    },
    repeatPrefix: 'קידומת חזרה',
    stringNext: 'עכשיו בוחרים את הוראת המחרוזת.',
    registerAddress: 'כתובת באוגר',
    directAddress: 'כתובת ישירה',
    number: (size) => `מספר (${size} סיביות)`,
    numberHint: (other, size) => `= ${code(other)}, immediate של ${size} סיביות`,
    count: 'מספר הפעמים',
    byteRegisters: 'אוגרים של 8 סיביות',
    segmentRegisters: 'אוגרי מקטע',
    wordRegisters: 'אוגרים של 16 סיביות',
    memory: 'זיכרון',
    memoryValue: (size) => `ערך של ${size} סיביות בזיכרון`,
    pickToRepeat: 'בוחרים את הוראת המחרוזת שתחזור',
    pickAddress: 'בוחרים אוגר או מקלידים היסט (למשל 10h)',
    tooBig: (filter, size) => `${code(filter)} לא נכנס ב-${size} סיביות`,
    typeNumber: 'מקלידים מספר: 42 (עשרוני), 0x2A או 2Ah (הקסדצימלי), 101010b (בינארי)'
  },
  rv32: {
    categories: {
      arithmetic: 'אריתמטיקה',
      logic: 'לוגיקה',
      shift: 'הזזה',
      compare: 'השוואה',
      multiply: 'כפל וחילוק (M)',
      load: 'טעינה מהזיכרון',
      store: 'שמירה בזיכרון',
      branch: 'הסתעפות',
      jump: 'קפיצה וקישור',
      upper: 'immediate עליון'
    },
    immediates: {
      imm12: `12 סיביות, ${code('-2048')} עד 2047`,
      shamt: 'גודל ההזזה, 0 עד 31',
      imm20: '20 הסיביות העליונות, 0 עד 0xFFFFF',
      imm32: 'כל ערך של 32 סיביות',
      mem: `היסט של 12 סיביות, ${code('-2048')} עד 2047`
    },
    roles: {
      special: 'מיוחדים: אפס, כתובת חזרה, מצביע מחסנית, מצביע גלובלי ומצביע thread',
      argument: `ארגומנטים וערכי החזרה (${code('a0–a7')})`,
      temporary: `זמניים (${code('t0–t6')})`,
      saved: `נשמרים בין קריאות (${code('s0–s11')})`
    },
    format: (format) => `(סוג ${format})`,
    pseudoGroup: 'פסאודו-הוראות: האסמבלר הופך כל אחת להוראות אמיתיות',
    zero: 'x0: תמיד נקרא כ-0; כתיבות אליו נזרקות',
    offsetGroup: 'היסט מאוגר בסיס',
    offsetHint: 'אחר כך בוחרים את האוגר שההיסט מתווסף אליו',
    immediateGroup: (label) => `Immediate (${label})`,
    pickBase: 'בוחרים את אוגר הבסיס שההיסט מתווסף אליו',
    tooBig: (filter, label) => `${code(filter)} לא מתאים: ${label}`,
    typeOffset: `מקלידים היסט (למשל 8 או ${code('-4')}), או בוחרים את אוגר הבסיס`,
    pickRegister: 'בוחרים אוגר, או מקלידים את שמו (a0, t1, sp…)',
    typeNumber: `מקלידים מספר: 42 (עשרוני), ${code('-5')}, 0x2A או 101010b`,
    becomes: (...lines) => `הופכת ל-${lines.map(code).join(', ואז ')}`
  },
  mos6502: {
    categories: {
      load: 'טעינה ושמירה',
      transfer: 'העברה בין אוגרים',
      stack: 'מחסנית',
      arithmetic: 'אריתמטיקה והשוואה',
      logic: 'לוגיקה',
      shift: 'הזזה וסיבוב',
      jump: 'קפיצה ותת-שגרה',
      branch: 'הסתעפות',
      flags: 'דגלים',
      interrupt: 'פסיקה ואחרות'
    },
    cycles: (count) => `${count} מחזורים`,
    cyclesShort: (count, pageCross) => `${code(`${count}${pageCross ? '+' : ''}`)} מחזורים`,
    pageCross: ', ועוד 1 בחציית עמוד',
    meaning: {
      imm: (value) => `הערך ${code(value)} עצמו`,
      zp: (a) => `הבית שבכתובת ${code(a)}, ב-zero page: קצר בבית אחד מ-absolute`,
      zpx: (a) => `הבית שבכתובת ${code(a)} + X, עם גלישה בתוך ה-zero page`,
      zpy: (a) => `הבית שבכתובת ${code(a)} + Y, עם גלישה בתוך ה-zero page`,
      abs: (a) => `הבית שבכתובת ${code(a)}`,
      abx: (a) => `הבית שבכתובת ${code(a)} + X`,
      aby: (a) => `הבית שבכתובת ${code(a)} + Y`,
      ind: (a) => `קפיצה לכתובת ששמורה ב-${code(a)}`,
      izx: (a) => `הבית שבכתובת ששמורה ב-${code(a)} + X שב-zero page`,
      izy: (a) => `הבית שבכתובת ששמורה ב-${code(a)}, ועוד Y`
    },
    jumpToLine: '. כדי לקפוץ לשורה, בוחרים במקום זה אחת מ-L0, L1, …',
    accumulatorHint: (cycles) => `${cycles} · A עצמו`,
    fitsNone: (filter, mnemonic) => `${code(filter)} לא מתאים לאף שיטת מיעון של ${code(mnemonic)}`,
    pickLineOrType: 'בוחרים שורה, או מקלידים את המספר שלה',
    orPickA: ', או בוחרים a בשביל A',
    typeNumber: `מקלידים מספר (${code('$2A')}, 42, 0x2A): מוצעת כל שיטת מיעון שהוא מתאים לה`,
    modes: (...names) => ({ note: 'שיטות מיעון:', tail: names.join(', ') }),
    chosen: (mode, opcode, cycles) => `${code(mode)}, opcode ${code(opcode)}, ${cycles}`
  }
};

export const grammar = isolated(text);
