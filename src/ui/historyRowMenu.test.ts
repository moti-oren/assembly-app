import { describe, expect, it, vi } from 'vitest';
import { historyRowMenu } from './historyRowMenu';

describe('historyRowMenu', () => {
  it("goes to the moment after the row's instruction, then offers the history's commands", () => {
    const seek = vi.fn();
    const menu = historyRowMenu(2, 5, seek);
    expect(menu.label).toBe('Instruction 2');
    expect(menu.then).toBe('history');
    expect(menu.commands[0].disabled).toBe(false);
    menu.commands[0].run();
    expect(seek).toHaveBeenCalledOnce();
  });

  it('has nowhere to go from the moment on show', () => {
    const menu = historyRowMenu(5, 5, () => {});
    expect(menu.commands[0].disabled).toBe(true);
    expect(menu.commands[0].label).toBe('This is the moment on show');
  });
});
