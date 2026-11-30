import { describe, expect, it } from 'vitest';
import {
  defaultTopicLayout,
  firstSize,
  leastSection,
  readTopicLayout,
  wholeOrder
} from './topicLayout';

describe('readTopicLayout', () => {
  it('reads what was stored', () => {
    const layout = {
      order: { logic: ['flags', 'source'] },
      sizes: { 'logic.flags': 120 },
      closed: ['logic.flags']
    };
    expect(readTopicLayout(JSON.stringify(layout))).toEqual(layout);
  });

  it('drops what is not a name or a size', () => {
    expect(
      readTopicLayout(
        '{"order":{"logic":["a",1,"a"],"x":3},"sizes":{"a":-1,"b":"2","c":9},"closed":[null,"z"]}'
      )
    ).toEqual({ order: { logic: ['a'], x: [] }, sizes: { c: 9 }, closed: ['z'] });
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

describe('leastSection', () => {
  it('keeps more of a section that is only read, the first to be cut', () => {
    expect(leastSection(true)).toBeGreaterThan(leastSection(false));
  });
});

describe('firstSize', () => {
  it('has what is only read give its room up before what is set', () => {
    expect(firstSize(true)).toBeLessThan(firstSize(false));
  });
});
