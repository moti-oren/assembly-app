import { describe, expect, it } from 'vitest';
import { movedTo, tabKeyAction, tabStep } from './tabKeys';

const press = (
  key: string,
  held: Partial<Record<'altKey' | 'ctrlKey' | 'shiftKey', boolean>> = {}
) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...held
});

describe('tabKeyAction', () => {
  it('reads the keys of a tab, and leaves the rest', () => {
    expect(tabKeyAction(press('Delete'))).toBe('close');
    expect(tabKeyAction(press('F2'))).toBe('rename');
    expect(tabKeyAction(press('ArrowRight'))).toBe('next');
    expect(tabKeyAction(press('a'))).toBeNull();
    expect(tabKeyAction(press('Delete', { shiftKey: true }))).toBeNull();
  });
});

describe('movedTo', () => {
  it('goes round the ends', () => {
    expect(movedTo('next', 2, 3)).toBe(0);
    expect(movedTo('previous', 0, 3)).toBe(2);
    expect(movedTo('first', 2, 3)).toBe(0);
    expect(movedTo('last', 0, 3)).toBe(2);
  });
});

describe('tabStep', () => {
  it('is Alt with Page Up or Page Down alone', () => {
    expect(tabStep(press('PageDown', { altKey: true }))).toBe(1);
    expect(tabStep(press('PageUp', { altKey: true }))).toBe(-1);
    expect(tabStep(press('PageDown'))).toBeNull();
    expect(tabStep(press('PageDown', { altKey: true, ctrlKey: true }))).toBeNull();
  });
});
