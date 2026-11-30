import { describe, expect, it } from 'vitest';
import {
  defaultTopicLayout,
  movedHeight,
  readTopicLayout,
  topicSectionStyle,
  wholeOrder
} from './topicLayout';

describe('readTopicLayout', () => {
  it('reads what was stored', () => {
    const layout = {
      order: { logic: ['flags', 'source'] },
      heights: { 'logic.flags': 120 },
      closed: ['logic.flags']
    };
    expect(readTopicLayout(JSON.stringify(layout))).toEqual(layout);
  });

  it('drops what is not a name or a height', () => {
    expect(
      readTopicLayout(
        '{"order":{"logic":["a",1,"a"],"x":3},"heights":{"a":-1,"b":"2","c":9},"closed":[null,"z"]}'
      )
    ).toEqual({ order: { logic: ['a'], x: [] }, heights: { c: 9 }, closed: ['z'] });
  });

  it('reads anything else as the defaults', () => {
    for (const raw of ['not json', 'null', '[1]', '3']) {
      expect(readTopicLayout(raw)).toEqual(defaultTopicLayout());
    }
  });
});

describe('wholeOrder', () => {
  it('puts sections the stored order lacks after it', () => {
    expect(wholeOrder(['flags'], ['source', 'flags', 'gate'])).toEqual(['flags', 'source', 'gate']);
  });

  it('keeps the place of a stored section the topic lacks just now', () => {
    expect(wholeOrder(['flags', 'source'], ['source'])).toEqual(['flags', 'source']);
  });
});

describe('topicSectionStyle', () => {
  it('is as tall as what it holds until it is given a height', () => {
    expect(topicSectionStyle(false, undefined)['--section-flex']).toBe('0 0 auto');
    expect(topicSectionStyle(false, 140)['--section-flex']).toBe('0 0 140px');
    // A flex item's own least is all it holds: without one it could not be made shorter.
    expect(topicSectionStyle(false, 140)['--section-min']).toBe('96px');
  });

  it('folds to its header whatever its height', () => {
    expect(topicSectionStyle(true, 140)['--section-flex']).toBe('0 0 auto');
  });
});

describe('movedHeight', () => {
  it('follows the line, down to the least height', () => {
    expect(movedHeight(200, 200, -50)).toBe(150);
    expect(movedHeight(200, 200, -500)).toBe(96);
  });

  it('has no height of its own once all it holds is in sight', () => {
    expect(movedHeight(150, 200, 50)).toBeUndefined();
    expect(movedHeight(60, 60, -10)).toBeUndefined();
  });
});
