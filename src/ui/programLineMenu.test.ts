import { describe, expect, it, vi } from 'vitest';
import { programLineMenu, type LineActions, type MenuLine } from './programLineMenu';

const line = (over: Partial<MenuLine> = {}): MenuLine => ({
  index: 2,
  length: 5,
  locked: 0,
  insertAt: null,
  code: '93 02 A0 00',
  ...over
});

function actions(): LineActions {
  return {
    edit: vi.fn(),
    moveUp: vi.fn(),
    moveDown: vi.fn(),
    insertAbove: vi.fn(),
    inspect: vi.fn(),
    remove: vi.fn(),
    copy: vi.fn()
  };
}

const find = (menu: ReturnType<typeof programLineMenu>, start: string) =>
  menu.commands.find(({ label }) => label.startsWith(start));

describe('programLineMenu', () => {
  it("names the line and offers what the line's own menu does", () => {
    const menu = programLineMenu(line(), actions(), false);
    expect(menu.label).toBe('Line L2');
    expect(menu.commands.map(({ label }) => label)).toEqual([
      'Edit',
      'Move up',
      'Move down',
      'Insert new lines above',
      'Inspect machine code',
      'Copy the machine code (93 02 A0 00)',
      'Delete'
    ]);
    expect(menu.commands.every(({ disabled }) => !disabled)).toBe(true);
  });

  it('runs the action of each command', () => {
    const done = actions();
    const menu = programLineMenu(line(), done, false);
    menu.commands.forEach((command) => command.run());
    for (const action of Object.values(done)) expect(action).toHaveBeenCalledOnce();
  });

  it('cannot move the first line up, or the last one down', () => {
    expect(find(programLineMenu(line({ index: 0 }), actions(), false), 'Move up')?.disabled).toBe(
      true
    );
    expect(find(programLineMenu(line({ index: 4 }), actions(), false), 'Move down')?.disabled).toBe(
      true
    );
  });

  it('says why a line a challenge gives is not changed', () => {
    const menu = programLineMenu(line({ index: 1, locked: 2 }), actions(), false);
    const edit = find(menu, 'Edit');
    expect(edit?.disabled).toBe(true);
    expect(edit?.label).toBe('Edit: it is given by the challenge');
    expect(find(menu, 'Delete')?.disabled).toBe(true);
    expect(find(menu, 'Inspect')?.disabled).toBe(false);
  });

  it('cannot move a line in among the lines a challenge gives', () => {
    const up = find(programLineMenu(line({ index: 2, locked: 2 }), actions(), false), 'Move up');
    expect(up?.disabled).toBe(true);
    expect(up?.label).toBe('Move up: the lines above it are given by the challenge');
  });

  it('has nothing to insert above a line new lines already go above', () => {
    const menu = programLineMenu(line({ insertAt: 2 }), actions(), false);
    expect(find(menu, 'Insert')?.disabled).toBe(true);
  });

  it('has no machine code to take apart where the line has none', () => {
    const menu = programLineMenu(line({ code: null }), actions(), false);
    expect(find(menu, 'Inspect')?.disabled).toBe(true);
    expect(find(menu, 'Copy')?.disabled).toBe(true);
  });

  it('copies the bytes of the line, named for a screen reader', () => {
    const done = actions();
    find(programLineMenu(line(), done, false), 'Copy')?.run();
    expect(done.copy).toHaveBeenCalledWith('93 02 A0 00', 'the machine code of L2');
  });

  it('shows the Option key on a Mac', () => {
    expect(find(programLineMenu(line(), actions(), true), 'Move up')?.keys).toEqual(['⌥', '↑']);
    expect(find(programLineMenu(line(), actions(), false), 'Move up')?.keys).toEqual(['Alt', '↑']);
  });
});
