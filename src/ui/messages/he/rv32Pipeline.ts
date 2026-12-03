import { code, isolated } from '../../hebrewText';
import type { Messages } from '../en';

/** The words of the RISC-V pipeline panel, in Hebrew; Latin words are isolated once, below. */
const text: Messages['rv32Pipeline'] = {
  title: 'Pipeline',
  about: 'על ה-pipeline',
  intro:
    'במעבד עם [[pipeline|pipeline]] חמש הוראות נמצאות בעבודה באותו רגע, כל אחת בשלב אחר. כשמריצים את התוכנית או צועדים בה, כל הוראה מתווספת לטבלה, [[cycle|מחזור]] אחרי מחזור. רואים גם את המחיר של העבודה במקביל: מחזורי המתנה ([[stall|stall]]) והוראות שנזרקות ([[flush|flush]]).',
  branchIntro:
    '[[branch|הסתעפות]] מוכרעת רק בשלב [[ex|EX]], שני מחזורים אחרי שההוראה הובאה מהזיכרון. עד אז המעבד מנחש אילו הוראות להביא אחריה. ✓ ליד ה-EX שלה פירושו שהניחוש הצליח, ו-✗ פירושו ששתי הוראות נזרקו.',
  stages: {
    IF: 'הבאת ההוראה מהזיכרון',
    ID: 'פענוח ההוראה וקריאת האוגרים',
    EX: 'חישוב ב-ALU; כאן מוכרעת הסתעפות',
    MEM: 'קריאה מהזיכרון או כתיבה אליו',
    WB: 'כתיבת התוצאה לאוגר'
  },
  nothingYet: 'עוד לא רץ כלום.',
  cycleHeading: 'מחזור',
  flushedRow: '(נזרקה)',
  waiting: '(ממתינה)',
  guessedRight: '(הניחוש הצליח)',
  guessedWrong: '(הניחוש נכשל)',
  newestRow: 'ההוראה האחרונה שרצה',
  legend:
    '[[forwarding|Forwarding]]: התוצאה עוברת ישר אל שלב EX של ההוראה שמתחת, בלי לחכות שתיכתב לאוגר.',
  direct: 'ישירה',
  pastEnd: 'אחרי הסוף',
  guessTip: {
    right: 'ניחוש ההסתעפות הצליח',
    wrong: 'ניחוש ההסתעפות נכשל'
  },
  forwarded: (register, row, stage) => `${code(register)} הועבר מ-${code(row)}, בשלב ${stage}`,
  predictors: {
    'not-taken': {
      label: 'תמיד ממשיכים',
      info: `Not taken: מנחשים שאף הסתעפות לא קופצת, והמעבד ממשיך להביא את השורות הבאות.`
    },
    taken: {
      label: 'תמיד קופצים',
      info: `Taken: מנחשים שכל הסתעפות קופצת, והמעבד מביא הוראות מהיעד שלה.`
    },
    'one-bit': {
      label: 'כמו בפעם הקודמת',
      info: `חיזוי של סיבית אחת (1-bit): מנחשים שהסתעפות תעשה מה שעשתה בפעם הקודמת.`
    },
    'two-bit': {
      label: 'כמו ברוב הפעמים',
      info: `חיזוי של שתי סיביות (2-bit): מנחשים שהסתעפות תעשה מה שעשתה ברוב הפעמים. כשהניחוש כבר בטוח, טעות אחת לא משנה אותו.`
    }
  },
  options: {
    forwarding: 'Forwarding',
    forwardingHint: 'מסירת תוצאה ישר להוראה הבאה, לפני שהיא נכתבת לאוגר',
    predictor: 'חיזוי',
    predictorName: (label) => `חיזוי הסתעפויות: ${label}`
  },
  cycleView: {
    group: 'תצוגת המחזור',
    oneByOne: 'הוראה אחת',
    oneByOneHint: 'הצגת המחזור של הוראה אחת',
    pipeline: 'Pipeline',
    pipelineHint: 'הצגת ה-pipeline'
  },
  notes: {
    wait: (row, cycles, register, why) =>
      `${code(row)} ממתינה ${cycles === 1 ? 'מחזור אחד' : `${cycles} מחזורים`} בשלב ID ל-${code(register)}: ${why}.`,
    waitLoad: (source) => `הטעינה ב-${code(source)} מקבלת אותו רק אחרי MEM`,
    waitOff: (source) => `ה-forwarding כבוי, ולכן ${code(source)} חייבת קודם לכתוב אותו לאוגר`,
    jump: (row) =>
      `${code(row)} משנה את ה-PC בשלב EX: שתי ההוראות שהובאו אחריה נזרקות ([[flush|flush]]).`,
    wrongGuess: (row, guess) =>
      guess
        ? `ה[[branch-predictor|חיזוי]] היה ש-${code(row)} תקפוץ, אבל היא לא קפצה. שתי ההוראות שהובאו מהיעד שלה נזרקו ([[flush|flush]]).`
        : `ה[[branch-predictor|חיזוי]] היה ש-${code(row)} לא תקפוץ, אבל היא קפצה. שתי ההוראות שכבר נכנסו אחריה ל-pipeline נזרקו ([[flush|flush]]).`,
    rightGuess: (row) =>
      `ה[[branch-predictor|חיזוי]] היה ש-${code(row)} תקפוץ, וכך היה: ההוראות מהיעד שלה כבר הובאו, ושום דבר לא נזרק.`
  },
  summary: {
    line: (cycles, parts, cpi, guessed, pending) =>
      `${cycles} = ${parts} · ${cpi} מחזורים להוראה${guessed}${pending}`,
    cycles: (count) => (count === 1 ? '[[cycle|מחזור]] אחד' : `${count} [[cycle|מחזורים]]`),
    instructions: (count) => (count === 1 ? 'הוראה אחת' : `${count} הוראות`),
    fill: '4 למילוי ה-[[pipeline|pipeline]]',
    stalled: (count) => `${count} בהמתנה ([[stall|stall]])`,
    flushes: (count) => `${count} שאבדו ב-[[flush|flush]]`,
    guessed: (right, branches) => ` · חיזוי נכון: ${right} מתוך ${branches}`,
    pending: ' · ועוד 2 להוראה הבאה, אילו הייתה כזאת'
  }
};

export const rv32Pipeline = isolated(text);
