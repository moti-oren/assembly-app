import { describe, expect, it } from 'vitest';
import { ENGLISH } from './messages';
import { he } from './messages/he';
import { pageSaid, tabSaid } from './pageNews';
import { TOPIC_CHOICES } from './topics';

const said = (
  ...args: [Parameters<typeof pageSaid>[0], 'x86' | 'rv32', 'page' | 'section' | 'sidebar']
) => pageSaid(...args, ENGLISH.topics);

describe('pageSaid', () => {
  it('names a topic, whatever the CPU it follows', () => {
    expect(said('logic', 'x86', 'page')).toBe('Logic page: digital logic');
    expect(said('logic', 'rv32', 'page')).toBe('Logic page: digital logic');
  });

  it('calls a topic under the CPU a section, and the CPU a page still', () => {
    expect(said('logic', 'x86', 'section')).toBe('Logic section: digital logic');
    expect(said('cpu', 'x86', 'section')).toBe('CPU page: 8086');
  });

  it('says the sidebar where nothing else changed', () => {
    expect(said('logic', 'x86', 'sidebar')).toBe('Logic sidebar: digital logic');
    expect(said('cpu', 'x86', 'sidebar')).toBe('CPU sidebar: 8086');
  });

  it('names the CPU on show', () => {
    expect(said('cpu', 'x86', 'page')).toBe('CPU page: 8086');
    expect(said('cpu', 'rv32', 'page')).toBe('CPU page: RISC-V');
  });

  it('says something else for every topic, so a live region never stays silent', () => {
    const lines = TOPIC_CHOICES.map(({ id }) => said(id, 'x86', 'page'));
    expect(new Set(lines).size).toBe(lines.length);
  });

  it('writes each language its own sentence, with the topic and the detail in it', () => {
    expect(pageSaid('logic', 'x86', 'page', he.topics)).toContain('דף לוגיקה');
    expect(pageSaid('logic', 'x86', 'section', he.topics)).toContain('החלק לוגיקה');
    expect(pageSaid('logic', 'x86', 'sidebar', he.topics)).toContain('סרגל לוגיקה');
    expect(pageSaid('numbers', 'x86', 'page', he.topics)).toContain('ייצוג מספרים');
    expect(pageSaid('cpu', 'rv32', 'section', he.topics)).toMatch(/דף מעבד.*RISC-V/);
  });

  it('says something else for every topic in Hebrew too', () => {
    const lines = TOPIC_CHOICES.map(({ id }) => pageSaid(id, 'x86', 'page', he.topics));
    expect(new Set(lines).size).toBe(lines.length);
  });
});

describe('tabSaid', () => {
  it('names the tab and its CPU', () => {
    expect(tabSaid({ name: 'Loop', architecture: 'rv32' }, ENGLISH.tabs)).toBe(
      'Loop, RISC-V, is on show'
    );
  });

  it('says a new tab where there is no tab', () => {
    expect(tabSaid(undefined, ENGLISH.tabs)).toBe('New tab is on show');
  });

  it('is spoken without direction characters in Hebrew', () => {
    const said = tabSaid({ name: 'Loop', architecture: 'x86' }, he.tabs);
    expect(said).toContain('Loop');
    const isolates = new RegExp(`[${String.fromCharCode(0x2066)}${String.fromCharCode(0x2069)}]`);
    expect(said).not.toMatch(isolates);
  });
});
