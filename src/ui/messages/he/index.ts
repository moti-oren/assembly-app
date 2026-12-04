import type { Messages } from '../en';
import { builder } from './builder';
import { glossary } from './glossary';
import { grammar } from './grammar';
import { header } from './header';
import { history } from './history';
import { panel } from './panel';
import { program } from './program';
import { rv32Pipeline } from './rv32Pipeline';
import { startPage } from './startPage';
import { tabs } from './tabs';
import { topics } from './topics';
import { transport } from './transport';

/** The messages of the interface in Hebrew; the shape is English's, so a missing text fails the typecheck. */
export const he: Messages = {
  builder,
  glossary,
  grammar,
  header,
  history,
  panel,
  program,
  rv32Pipeline,
  startPage,
  tabs,
  topics,
  transport
};
