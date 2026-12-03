import { GLOSSARY_BASICS } from './glossaryBasics';
import { GLOSSARY_CIRCUITS } from './glossaryCircuits';
import { GLOSSARY_EXECUTION } from './glossaryExecution';
import { GLOSSARY_NUMBERS } from './glossaryNumbers';
import { GLOSSARY_OLDER_CPUS } from './glossaryOlderCpus';
import { GLOSSARY_RV32 } from './glossaryRv32';
import type { GlossaryAreaId, GlossaryTerm } from './glossaryTypes';

export type { GlossaryTerm } from './glossaryTypes';

/** The areas in the order the glossary lists them. */
export const GLOSSARY_AREAS: readonly { id: GlossaryAreaId; name: string }[] = [
  { id: 'general', name: 'General' },
  { id: 'numbers', name: 'Numbers and bits' },
  { id: 'x86', name: '8086' },
  { id: 'rv32', name: 'RISC-V' },
  { id: 'mos6502', name: '6502' },
  { id: 'logic', name: 'Logic' },
  { id: 'storage', name: 'Storage' },
  { id: 'control', name: 'Control' }
];

/** Every term; the order within an area is the order it is listed in. */
export const GLOSSARY: readonly GlossaryTerm[] = [
  ...GLOSSARY_BASICS,
  ...GLOSSARY_EXECUTION,
  ...GLOSSARY_NUMBERS,
  ...GLOSSARY_OLDER_CPUS,
  ...GLOSSARY_RV32,
  ...GLOSSARY_CIRCUITS
];

const BY_ID = new Map(GLOSSARY.map((each) => [each.id, each]));

/** The term with this id, if there is one. */
export function termById(id: string): GlossaryTerm | undefined {
  return BY_ID.get(id);
}
