import { describe, expect, it } from 'vitest';
import { he } from './messages/he';
import { ENGLISH } from './messages';
import { blockedReason, nextPhaseLabel, phaseButtonLayout } from './transportLabels';

const en = ENGLISH.transport;

describe('nextPhaseLabel', () => {
  it('names the phase that runs next and its place among the three', () => {
    expect(nextPhaseLabel(null, en)).toMatchObject({ name: 'Fetch', place: '1/3' });
    expect(nextPhaseLabel('fetch', en)).toMatchObject({ name: 'Decode', place: '2/3' });
    expect(nextPhaseLabel('decode', en)).toMatchObject({ name: 'Execute', place: '3/3' });
  });

  it('starts over after execute', () => {
    expect(nextPhaseLabel('execute', en)).toMatchObject({ name: 'Fetch', place: '1/3' });
  });

  it('speaks the text on the button first', () => {
    expect(nextPhaseLabel('fetch', en).spoken).toBe('Decode 2/3: step one phase');
  });

  it('is worded by the messages it is given, and keeps the place as it is', () => {
    const label = nextPhaseLabel('decode', he.transport);
    expect(label.name).not.toBe('');
    expect(label.name).not.toBe('Execute');
    expect(label.place).toBe('3/3');
    expect(label.spoken).toContain('3/3');
  });
});

describe('blockedReason', () => {
  it('is null while there is a line to run', () => {
    expect(blockedReason(false, false, en)).toBeNull();
  });

  it('tells an empty program from one that ended', () => {
    expect(blockedReason(true, true, en)).toBe('Add a line to the program first');
    expect(blockedReason(true, false, en)).toContain('The program has ended');
  });

  it('gives a reason in Hebrew too', () => {
    expect(blockedReason(true, true, he.transport)).toBeTruthy();
    expect(blockedReason(true, false, he.transport)).not.toBe(
      blockedReason(true, true, he.transport)
    );
  });
});

describe('phaseButtonLayout', () => {
  it('names the phase and puts its place after, on a desktop', () => {
    expect(phaseButtonLayout(false, false)).toEqual({
      classes: 'w-34',
      icon: true,
      place: 'after'
    });
    expect(phaseButtonLayout(false, true)).toEqual({ classes: 'w-34', icon: true, place: 'after' });
  });

  it('puts the place first and drops the icon on a phone while the program runs', () => {
    expect(phaseButtonLayout(true, false)).toEqual({
      classes: 'h-11 w-25 gap-1.5 px-2.5',
      icon: false,
      place: 'before'
    });
  });

  it('is an icon alone on a phone once the program has ended', () => {
    expect(phaseButtonLayout(true, true)).toEqual({
      classes: 'size-11 justify-center p-0',
      icon: true,
      place: 'none'
    });
  });
});
