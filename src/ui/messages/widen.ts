/**
 * A shape of messages with every string literal widened to `string`, and every function's result
 * too. A result that is not a string (a note and its tail) keeps its own type.
 */
export type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => R extends string ? string : R
    : { [K in keyof T]: Widen<T[K]> };
