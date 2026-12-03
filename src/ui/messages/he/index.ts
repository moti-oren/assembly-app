import type { Messages } from '../en';
import { glossary } from './glossary';
import { header } from './header';
import { rv32Pipeline } from './rv32Pipeline';
import { startPage } from './startPage';
import { tabs } from './tabs';
import { topics } from './topics';
import { transport } from './transport';

/** The messages of the interface in Hebrew; the shape is English's, so a missing text fails the typecheck. */
export const he: Messages = { glossary, header, rv32Pipeline, startPage, tabs, topics, transport };
