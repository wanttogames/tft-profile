import { describe, expect, it, vi } from 'vitest';
import {
  validateTarget,
  validateReleaseEvidence,
  validateCatalog,
  loadReleaseCatalog,
  mergeReleaseCatalog,
  nextRelease,
  catalogChanged,
} from '../scripts/season-sync';
import type { SeasonRelease } from '../src/data/seasonRelease';

const now = Date.parse('2026-12-02T12:00:00Z');
const article = {
  patch: '19.1',
  sourceUrl:
    'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-1',
  publishedAt: '2026-12-01T12:00:00Z',
};
const rows = [1, 2, 3].map((i) => ({
  match_id: 'KR_' + i,
  set_number: 19,
  platform: 'kr',
  queue_id: 1100,
  ingestion_complete: true,
  patch: null,
  game_datetime: now - i * 1000,
}));
const pending: SeasonRelease = {
  status: 'pending',
  set: 19,
  patch: null,
  staticVersion: null,
  officialSource: null,
  publishedAt: null,
  verifiedAt: null,
};
const records = (count: number, prefix: string) =>
  Array.from({ length: count }, (_, i) => ({
    apiName: prefix + i,
    name: '한글' + i,
    icon: 'assets/test.tex',
    cost: 1,
    isAugment: false,
  }));
const raw = {
  sets: { '19': { champions: records(45, 'unit'), traits: records(12, 'trait') } },
  items: records(60, 'item'),
};
describe('season release guard', () => {
  it('rejects PBE and mismatched target patch', () => {
    expect(() => validateTarget(19, '19.1', 'latest')).not.toThrow();
    expect(() => validateTarget(19, '19.1', 'pbe')).toThrow();
    expect(() => validateTarget(19, '18.7', 'latest')).toThrow();
  });
  it('requires matching official article and distinct recent complete KR ranked matches', () => {
    expect(() => validateReleaseEvidence(19, '19.1', article, rows, now)).not.toThrow();
    expect(() =>
      validateReleaseEvidence(19, '19.1', article, [rows[0], rows[0], rows[0]], now),
    ).toThrow();
    for (const bad of [
      { set_number: 18 },
      { platform: 'na' },
      { queue_id: 1090 },
      { ingestion_complete: false },
      { patch: '18.7' },
      { game_datetime: now - 3 * 86400000 },
    ]) {
      expect(() =>
        validateReleaseEvidence(
          19,
          '19.1',
          article,
          rows.map((r) => ({ ...r, ...bad })),
          now,
        ),
      ).toThrow();
    }
    expect(() => validateReleaseEvidence(19, '19.2', article, rows, now)).toThrow();
  });
  it('rejects missing set or partial catalog and ignores fetch timestamp on repeat', () => {
    const c = validateCatalog(raw, 19, 'latest');
    expect(c.sets).toContain(19);
    expect(() => validateCatalog(raw, 20, 'latest')).toThrow();
    expect(() => validateCatalog({ ...raw, items: [] }, 19, 'latest')).toThrow();
    expect(catalogChanged(c, { ...c, fetchedAt: 'later' })).toBe(false);
  });
  it('is idempotent and refuses downgrade', () => {
    const live = nextRelease(pending, 19, '19.1', 'latest', article, now);
    expect(live.status).toBe('live');
    expect(nextRelease(live, 19, '19.1', 'latest', article, now + 1000)).toBe(live);
    expect(() => nextRelease(live, 18, '18.7', 'latest', article, now)).toThrow();
  });
});

it('loads the matching Korean Data Dragon export and keeps older season assets', async () => {
  const get = vi.fn(async (url: string) => {
    const kind = url.includes('champion') ? 'unit' : url.includes('trait') ? 'trait' : 'item';
    const count = kind === 'unit' ? 45 : kind === 'trait' ? 12 : 60;
    return Response.json({
      version: '16.23.1',
      data: Object.fromEntries(
        records(count, kind).map((row, i) => [
          row.apiName,
          {
            id: row.apiName,
            name: row.name,
            cost: row.cost,
            image: { group: 'tft-champion', full: 'splash.png', icon: 'square.png' },
          },
        ]),
      ),
    });
  });
  const catalog = await loadReleaseCatalog(19, '19.1', '16.23.1', get as typeof fetch);
  const old = {
    ...validateCatalog(raw, 19, 'latest'),
    sets: [18],
    assets: {
      'unit:18:old': { name: '구시즌' },
      'item:*:item0': { name: '이전 이름', tierItemType: 'radiant' as const },
    },
  };
  const merged = mergeReleaseCatalog(old, catalog);
  expect(merged.sets).toEqual([18, 19]);
  expect(merged.assets['unit:18:old']?.name).toBe('구시즌');
  expect(merged.assets['unit:19:unit0']).toMatchObject({
    cost: 1,
    image: expect.stringMatching(/square\.png$/),
  });
  expect(merged.assets['item:*:item0']).toMatchObject({ name: '한글0', tierItemType: 'radiant' });
  expect(get.mock.calls.every(([url]) => url.includes('/ko_KR/'))).toBe(true);
  await expect(loadReleaseCatalog(19, '19.2', '16.23.1', get as typeof fetch)).rejects.toThrow(
    'does not match',
  );
});
