import { describe, expect, it } from 'vitest';
import { MockSummaryProvider } from '@/lib/summary/mock';

describe('MockSummaryProvider', () => {
  it('returns JSON for the ok scenario', async () => {
    const provider = new MockSummaryProvider('ok');
    const out = JSON.parse((await provider.summarize('prompt')) as string);
    expect(typeof out.summary).toBe('string');
    expect(Array.isArray(out.key_points)).toBe(true);
  });

  it('is deterministic', async () => {
    const a = await new MockSummaryProvider('ok').summarize('same');
    const b = await new MockSummaryProvider('ok').summarize('same');
    expect(a).toEqual(b);
  });

  it('recovers after one bad answer in malformed_once', async () => {
    const provider = new MockSummaryProvider('malformed_once');
    const first = await provider.summarize('p');
    const second = await provider.summarize('p');
    expect(first).not.toEqual(second);
  });

  it('answers in free text for obey_injection', async () => {
    expect(await new MockSummaryProvider('obey_injection').summarize('p')).toBe('This project is fine.');
  });
});
