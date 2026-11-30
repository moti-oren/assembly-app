import { describe, expect, it } from 'vitest';
import { pageSaid } from './pageNews';
import { TOPIC_CHOICES } from './topics';

describe('pageSaid', () => {
  it('names a topic, whatever the CPU it follows', () => {
    expect(pageSaid('logic', 'x86')).toBe('Logic page: digital logic');
    expect(pageSaid('logic', 'rv32')).toBe('Logic page: digital logic');
  });

  it('names the CPU on show', () => {
    expect(pageSaid('cpu', 'x86')).toBe('CPU page: 8086');
    expect(pageSaid('cpu', 'rv32')).toBe('CPU page: RISC-V');
  });

  it('says something else for every topic, so a live region never stays silent', () => {
    const said = TOPIC_CHOICES.map(({ id }) => pageSaid(id, 'x86'));
    expect(new Set(said).size).toBe(said.length);
  });
});
