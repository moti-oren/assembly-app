import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePageLoad } from './usePageLoad';

describe('usePageLoad', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('offers nothing until a load fails', () => {
    const { retry, failures } = usePageLoad();
    expect(retry.value).toBeNull();
    expect(failures.value).toBe(0);
  });

  it('loads again once, and offers it again only if that fails too', () => {
    const load = usePageLoad();
    const again = vi.fn();
    load.onError(new Error('gone'), again);
    load.retry.value?.();
    expect(again).toHaveBeenCalledOnce();
    expect(load.retry.value).toBeNull();
    load.onError(new Error('gone'), again);
    expect(load.failures.value).toBe(2);
    expect(load.retry.value).not.toBeNull();
  });
});
