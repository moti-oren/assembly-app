import { describe, expect, it } from 'vitest';
import { goToLabel } from './stagePlace';

describe('goToLabel', () => {
  it('reads as one sentence, and leaves a name in capitals as it is', () => {
    expect(goToLabel('The main decoder')).toBe('Go to the main decoder');
    expect(goToLabel('PC')).toBe('Go to PC');
  });
});
