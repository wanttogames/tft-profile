import { expect, it, vi } from 'vitest';
import { collectMatches, collectorExitCode } from '../scripts/collector/collectMatches';
import { RiotBudgetExhausted, RiotClient } from '../scripts/collector/riot';
import type { Store } from '../scripts/collector/supabase';

it('defers a Riot cooldown that would outlast the collection deadline', async () => {
  const wait = vi.fn(async () => {});
  const fetcher = vi.fn(
    async () =>
      new Response('', {
        status: 429,
        headers: { 'Retry-After': '1800' },
      }),
  );
  const client = new RiotClient('fixture', 1400, fetcher, wait, {
    deadline: Date.now() + 60000,
    maxRequests: 10,
  });
  await expect(client.get('/test')).rejects.toMatchObject({ reason: 'time' });
  expect(wait).toHaveBeenCalledExactlyOnceWith(1400);
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('counts already saved and deferred match IDs separately', async () => {
  const fetcher = vi.fn(async () => Response.json(['KR_1', 'KR_2', 'KR_3']));
  const riot = new RiotClient('fixture', 1400, fetcher, async () => {}, {
    deadline: Date.now() + 60000,
    maxRequests: 1,
  });
  const store = { request: vi.fn(), existing: vi.fn(async () => new Set(['KR_1'])) };
  const result = await collectMatches(
    riot,
    store as unknown as Store,
    [
      {
        puuid: 'fixture-player',
        current_tier: 'CHALLENGER',
        league_points: 1000,
        rank_observed_at: new Date().toISOString(),
      },
    ],
    new Map(),
    3,
  );
  expect(result).toMatchObject({
    'Existing matches': 1,
    'Deferred matches': 2,
    'Failed matches': 0,
    'Collection limit': 'requests',
  });
  expect(collectorExitCode(result)).toBe(0);
  await expect(riot.get('/test')).rejects.toBeInstanceOf(RiotBudgetExhausted);
});
