import { glossary } from './glossary';
import { header } from './header';
import { rv32Pipeline } from './rv32Pipeline';
import { startPage } from './startPage';
import { tabs } from './tabs';
import { topics } from './topics';
import { transport } from './transport';
import type { Widen } from '../widen';

/** The messages of the interface in English; its shape is what every language must have. */
export const en = { glossary, header, rv32Pipeline, startPage, tabs, topics, transport };

export type Messages = Widen<typeof en>;
