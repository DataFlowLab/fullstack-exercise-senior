import { env } from '@/lib/env';
import { isMockScenario, MockSummaryProvider } from './mock';
import type { SummaryProvider } from './provider';

export function getSummaryProvider(req?: Request): SummaryProvider {
  const kind = env.summaryProvider();

  if (kind === 'mock') {
    const requested = req?.headers.get('x-mock-scenario') ?? env.mockScenario();
    return new MockSummaryProvider(isMockScenario(requested) ? requested : 'ok');
  }

  throw new Error(`Unsupported SUMMARY_PROVIDER "${kind}"`);
}

export type { SummaryProvider, SummaryOutput } from './provider';
