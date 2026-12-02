import {
  indexCommunityDragon,
  indexDataDragon,
  type StaticCatalog,
} from '../src/static-data/catalog';
import type { SeasonRelease } from '../src/data/seasonRelease';
import type { OfficialPatch } from './collector/officialPatch';

export function validateTarget(set: number, patch: string, version: string) {
  if (
    !Number.isInteger(set) ||
    set < 19 ||
    set > 99 ||
    !/^[1-9]\d?\.[1-9]\d?$/.test(patch) ||
    Number(patch.split('.')[0]) !== set ||
    !/^(latest|\d+\.\d+\.\d+)$/.test(version)
  )
    throw Error('Invalid target set, TFT patch or live Data Dragon version');
}

export function validateReleaseEvidence(
  set: number,
  patch: string,
  article: OfficialPatch,
  rows: unknown,
  now = Date.now(),
) {
  const published = Date.parse(article.publishedAt);
  if (
    article.patch !== patch ||
    !Number.isFinite(published) ||
    published > now ||
    now - published > 45 * 86400000 ||
    article.sourceUrl !==
      'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-' +
        patch.replace('.', '-')
  )
    throw Error('Latest official TFT patch article does not match target');
  if (!Array.isArray(rows)) throw Error('Invalid live match evidence');
  const valid = new Set<string>();
  for (const r of rows) {
    if (
      r &&
      typeof r.match_id === 'string' &&
      r.set_number === set &&
      r.platform === 'kr' &&
      r.queue_id === 1100 &&
      r.ingestion_complete === true &&
      (r.patch === null || r.patch === patch) &&
      Number.isFinite(r.game_datetime) &&
      r.game_datetime >= Math.max(published, now - 48 * 3600000) &&
      r.game_datetime <= now
    )
      valid.add(r.match_id);
  }
  if (valid.size < 3)
    throw Error('At least 3 distinct recent complete KR ranked matches are required');
}

export function validateCatalog(raw: unknown, set: number, version: string): StaticCatalog {
  return validateCoverage(indexCommunityDragon(raw, version), set);
}

function validateCoverage(catalog: StaticCatalog, set: number) {
  const distinct = (prefix: string) => [
    ...new Set(
      Object.entries(catalog.assets)
        .filter(([key]) => key.startsWith(prefix))
        .map(([, asset]) => asset),
    ),
  ];
  const units = distinct('unit:' + set + ':');
  const traits = distinct('trait:' + set + ':');
  const items = distinct('item:*:');
  if (
    !catalog.sets.includes(set) ||
    units.filter(
      (a) =>
        a.image &&
        /[가-힣]/.test(a.name) &&
        Number.isInteger(a.cost) &&
        a.cost! >= 1 &&
        a.cost! <= 5,
    ).length < 40 ||
    traits.filter((a) => a.image && /[가-힣]/.test(a.name)).length < 10 ||
    items.filter((a) => a.image && /[가-힣]/.test(a.name)).length < 50
  )
    throw Error('Target set Korean catalog is absent or incomplete');
  return catalog;
}

// Riot's first Unreal export uses the CDN version in all three JSON payloads.
const verifiedCdnPatches: Readonly<Record<string, string>> = { '16.23.1': '19.1' };
const dragonBase = 'https://ddragon.leagueoflegends.com';
const files = [
  ['unit', 'champion'],
  ['trait', 'trait'],
  ['item', 'item'],
] as const;

export async function loadReleaseCatalog(
  set: number,
  patch: string,
  requestedVersion: string,
  fetcher = fetch,
) {
  async function json(url: string) {
    const response = await fetcher(url, { signal: AbortSignal.timeout(20000), redirect: 'error' });
    if (!response.ok) throw Error('Data Dragon HTTP ' + response.status);
    return response.json();
  }
  const versions: unknown =
    requestedVersion === 'latest'
      ? await json(dragonBase + '/api/versions.json')
      : [requestedVersion];
  if (!Array.isArray(versions)) throw Error('Invalid Data Dragon version list');
  const candidates = versions
    .filter((v): v is string => typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v))
    .slice(0, 5);
  for (const version of candidates) {
    const source = `${dragonBase}/cdn/${version}/data/ko_KR/`;
    try {
      const raw = await Promise.all(
        files.map(([, file]) => json(source + 'tft-' + file + '.json')),
      );
      if (
        !raw.every(
          (file) =>
            typeof file?.version === 'string' &&
            (file.version === patch ||
              file.version.startsWith(patch + '.') ||
              (file.version === version && verifiedCdnPatches[version] === patch)),
        )
      )
        throw Error('Data Dragon TFT patch does not match requested target');
      const assets = Object.assign(
        {},
        ...files.map(([kind], i) =>
          indexDataDragon(raw[i], kind, version, kind === 'item' ? undefined : set),
        ),
      );
      return validateCoverage(
        { source, version, fetchedAt: new Date().toISOString(), sets: [set], assets },
        set,
      );
    } catch (error) {
      if (requestedVersion !== 'latest') throw error;
      console.warn(
        '[season-sync] Data Dragon CDN',
        version,
        error instanceof Error ? error.message : 'Invalid catalog',
      );
    }
  }
  throw Error('No recent Data Dragon CDN version contains the requested Korean TFT patch');
}

export function mergeReleaseCatalog(
  previous: StaticCatalog,
  official: StaticCatalog,
): StaticCatalog {
  const assets = Object.fromEntries(
    Object.entries(previous.assets).filter(
      ([key]) =>
        !official.sets.some(
          (set) => key.startsWith('unit:' + set + ':') || key.startsWith('trait:' + set + ':'),
        ),
    ),
  );
  for (const [key, asset] of Object.entries(official.assets)) {
    const old = assets[key];
    assets[key] = {
      ...asset,
      itemType: asset.itemType ?? old?.itemType,
      tierItemType: old?.tierItemType,
      description: asset.description ?? old?.description,
    };
  }
  return {
    ...official,
    sets: [...new Set([...previous.sets, ...official.sets])].sort((a, b) => a - b),
    assets,
  };
}

export function nextRelease(
  previous: SeasonRelease,
  set: number,
  patch: string,
  version: string,
  article: OfficialPatch,
  now = Date.now(),
): SeasonRelease {
  if (previous.status === 'live') {
    const [oldSet, oldMinor] = (previous.patch ?? '0.0').split('.').map(Number);
    const [newSet, newMinor] = patch.split('.').map(Number);
    if (newSet < oldSet || (newSet === oldSet && newMinor < oldMinor))
      throw Error('Refusing season or patch downgrade');
    if (
      previous.set === set &&
      previous.patch === patch &&
      previous.staticVersion === version &&
      previous.officialSource === article.sourceUrl &&
      previous.publishedAt === article.publishedAt
    )
      return previous;
  }
  return {
    status: 'live',
    set,
    patch,
    staticVersion: version,
    officialSource: article.sourceUrl,
    publishedAt: article.publishedAt,
    verifiedAt: new Date(now).toISOString(),
  };
}

export function catalogChanged(old: StaticCatalog, next: StaticCatalog) {
  return JSON.stringify({ ...old, fetchedAt: '' }) !== JSON.stringify({ ...next, fetchedAt: '' });
}
