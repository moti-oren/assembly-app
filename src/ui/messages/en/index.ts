import { glossary } from './glossary';
import type { Widen } from '../widen';

/** The messages of the interface in English; its shape is what every language must have. */
export const en = { glossary };

export type Messages = Widen<typeof en>;
