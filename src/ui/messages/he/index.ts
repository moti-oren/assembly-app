import type { Messages } from '../en';
import { glossary } from './glossary';
import { rv32Pipeline } from './rv32Pipeline';

/** The messages of the interface in Hebrew; the shape is English's, so a missing text fails the typecheck. */
export const he: Messages = { glossary, rv32Pipeline };
