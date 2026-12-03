import type { Language } from '../language';
import { en, type Messages } from './en';
import { he } from './he';

export type { Messages } from './en';

/** The messages of every language of the interface. */
export const MESSAGES: Record<Language, Messages> = { en, he };
