import { glossary } from './glossary';
import { rv32Pipeline } from './rv32Pipeline';
import type { Widen } from '../widen';

/** The messages of the interface in English; its shape is what every language must have. */
export const en = { glossary, rv32Pipeline };

export type Messages = Widen<typeof en>;
