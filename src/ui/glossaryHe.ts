import { GLOSSARY_HE_BASICS } from './glossaryHeBasics';
import { GLOSSARY_HE_CIRCUITS } from './glossaryHeCircuits';
import { GLOSSARY_HE_EXECUTION } from './glossaryHeExecution';
import { GLOSSARY_HE_NUMBERS } from './glossaryHeNumbers';
import { GLOSSARY_HE_OLDER_CPUS } from './glossaryHeOlderCpus';
import { GLOSSARY_HE_RV32 } from './glossaryHeRv32';
import type { GlossaryHeTerm } from './glossaryTypes';

/** The Hebrew of every term of the glossary, by its id. */
export const GLOSSARY_HE: Readonly<Record<string, GlossaryHeTerm>> = {
  ...GLOSSARY_HE_BASICS,
  ...GLOSSARY_HE_EXECUTION,
  ...GLOSSARY_HE_NUMBERS,
  ...GLOSSARY_HE_OLDER_CPUS,
  ...GLOSSARY_HE_RV32,
  ...GLOSSARY_HE_CIRCUITS
};
