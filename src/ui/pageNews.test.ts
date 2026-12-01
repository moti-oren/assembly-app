import { describe, expect, it } from 'vitest';
import { pageSaid } from './pageNews';
import { TOPIC_CHOICES } from './topics';

describe('pageSaid', () => {
  it('names a topic, whatever the CPU it follows', () => {
    expect(pageSaid('logic', 'x86', false)).toBe('Logic page: digital logic');
    expect(pageSaid('logic', 'rv32', false)).toBe('Logic page: digital logic');
  });

  it('calls a topic under the CPU a section, and the CPU a page still', () => {
    expect(pageSaid('logic', 'x86', true)).toBe('Logic section: digital logic');
    expect(pageSaid('cpu', 'x86', true)).toBe('CPU page: 8086');
  });

  it('names the CPU on show', () => {
    expect(pageSaid('cpu', 'x86', false)).toBe('CPU page: 8086');
    expect(pageSaid('cpu', 'rv32', false)).toBe('CPU page: RISC-V');
  });

  it('says something else for every topic, so a live region never stays silent', () => {
    const said = TOPIC_CHOICES.map(({ id }) => pageSaid(id, 'x86', false));
    expect(new Set(said).size).toBe(said.length);
  });
});
