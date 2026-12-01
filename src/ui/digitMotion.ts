/** How a changed character takes the place of the old one; each has its classes in styles.css. */
const MOTIONS = ['roll-up', 'roll-down', 'flip'] as const;
export type DigitMotion = (typeof MOTIONS)[number];

/** Marks what waits for a value in flight to land (styles.css), while there is one. */
const WAITS = 'flight-wait';

/** The properties a motion moves: a roll slides, and the bit under a flip goes. */
const MOVES = ['transform', 'opacity'];

/**
 * Ends a motion that never started, as in a panel out of sight. Longer than any of them takes
 * (--motion-slower) after the longest wait (--flight).
 */
const MOTION_RESET_MS = 1000;

/** Calls `done` when the motion of `element` ends, without asking the page to lay itself out. */
function whenStill(element: Element, done: () => void): void {
  const finish = (): void => {
    clearTimeout(timer);
    element.removeEventListener('transitionend', onTransition);
    element.removeEventListener('animationend', finish);
    done();
  };
  // A digit can turn colour on its way, which is not its motion.
  const onTransition = (event: Event): void => {
    if (MOVES.includes((event as TransitionEvent).propertyName)) finish();
  };
  const timer = setTimeout(finish, MOTION_RESET_MS);
  element.addEventListener('transitionend', onTransition);
  element.addEventListener('animationend', finish);
}

/** Puts a new character where its motion starts; called before it is in the page. */
export function startDigit(element: Element, motion: DigitMotion): void {
  element.classList.add(WAITS, `${motion}-enter`);
}

/** Calls `done` once a new character has come in. */
export function enterDigit(element: Element, done: () => void): void {
  whenStill(element, done);
}

/** Takes the motion off a character that has come in, or that is replaced on its way in. */
export function settleDigit(element: Element): void {
  element.classList.remove(WAITS, ...MOTIONS.map((motion) => `${motion}-enter`));
}

/** Takes an old character out, from wherever it has got to, and calls `done` when it is gone. */
export function leaveDigit(element: Element, motion: DigitMotion, done: () => void): void {
  element.classList.add(WAITS, `${motion}-leave`);
  whenStill(element, done);
}
