import { describe, expect, it } from 'vitest';
import { ENGLISH } from './messages';
import { he } from './messages/he';
import { shellFrame } from './shellFrame';
import { TOPIC_CHOICES } from './topics';

describe('shellFrame', () => {
  it('names the CPU page by the architecture on show', () => {
    expect(shellFrame('cpu', 'rv32', ENGLISH).badge).toBe('RV');
    expect(shellFrame('cpu', 'mos6502', ENGLISH).badge).toBe('65');
    expect(shellFrame('cpu', 'x86', ENGLISH).drawer.word).toBe('Code');
  });

  it('gives a topic its own chip whatever the CPU', () => {
    expect(shellFrame('logic', 'x86', ENGLISH).badge).toBe('LG');
    expect(shellFrame('logic', 'rv32', ENGLISH).badge).toBe('LG');
    expect(shellFrame('storage', 'x86', ENGLISH).drawer.word).toBe('Controls');
  });

  it('words the CPU page as it always was', () => {
    const frame = shellFrame('cpu', 'x86', ENGLISH);
    expect(frame.menuLabel).toBe('Topics, share, compare, examples and settings');
    expect(frame.drawer.label).toBe('Code: the instruction and the program');
    expect(frame.viewLabels).toEqual({ code: 'Code', cpu: 'CPU', memory: 'Memory & I/O' });
  });

  it('labels every view of every page, and its sidebar view is one of them', () => {
    for (const messages of [ENGLISH, he]) {
      for (const { id } of TOPIC_CHOICES) {
        const frame = shellFrame(id, 'x86', messages);
        expect(frame.views).toContain(frame.sidebarView);
        for (const view of frame.views) expect(frame.viewLabels[view]).toBeTruthy();
      }
    }
  });

  it("names a topic's stage tab after what it draws", () => {
    expect(shellFrame('logic', 'x86', ENGLISH).viewLabels.stage).toBe('Circuit');
    expect(shellFrame('control', 'x86', ENGLISH).viewLabels.stage).toBe('Control unit');
    expect(shellFrame('logic', 'x86', he).viewLabels.stage).toBe('מעגל');
  });

  it('words the same shell in Hebrew', () => {
    const frame = shellFrame('cpu', 'x86', he);
    expect(frame.drawer.word).toBe('קוד');
    expect(frame.viewLabels.memory).toBe('זיכרון וקלט/פלט');
    expect(shellFrame('numbers', 'rv32', he).menuLabel).toBe('נושאים והגדרות');
  });
});
