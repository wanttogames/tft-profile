import { expect, it } from 'vitest';
import type { SeasonRelease } from '../src/data/seasonRelease';
import { set19TierStatus } from '../src/meta/set19Launch';
import type { TierData } from '../src/meta/tierList';

const release: SeasonRelease = {
  status: 'live',
  set: 19,
  patch: '19.1',
  staticVersion: 'test',
  officialSource: null,
  publishedAt: null,
  verifiedAt: null,
};
const tierData: Pick<TierData, 'summary' | 'status' | 'rows'> = {
  summary: {
    scope_ready: true,
    aggregate_set_number: 19,
    current_patch: '19.2',
    generation: 1,
    match_count: 100,
    participant_count: 800,
    player_count: 21,
    latest_collected_at: null,
  },
  status: 'confirmed',
  rows: [{ tier: 'B', score: 63 } as TierData['rows'][number]],
};

it('waits for publication even if scored rows reach the API', () => {
  expect(set19TierStatus({ ...release, status: 'pending' }, tierData)).toBe('publication-pending');
});

it.each([
  { aggregate_set_number: 18 },
  { current_patch: '18.7' },
  { preview_set_number: 19 },
  { preview_patch: '19.3' },
  { match_count: 0 },
  { generation: undefined },
])('waits for a valid current season aggregate (%o)', (fields) => {
  expect(
    set19TierStatus(release, { ...tierData, summary: { ...tierData.summary, ...fields } }),
  ).toBe('aggregate-pending');
});

it('shows insufficient samples and preserves confirmed and estimated states', () => {
  expect(set19TierStatus(release, { ...tierData, rows: [] })).toBe('insufficient');
  expect(set19TierStatus(release, { ...tierData, status: 'insufficient' })).toBe('insufficient');
  expect(set19TierStatus(release, { ...tierData, status: 'transition' })).toBe('aggregate-pending');
  expect(set19TierStatus(release, { ...tierData, status: 'estimated' })).toBe('estimated');
  expect(set19TierStatus(release, tierData)).toBe('confirmed');
});
