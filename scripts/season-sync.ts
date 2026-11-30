import { indexCommunityDragon, type StaticCatalog } from '../src/static-data/catalog';
import type { SeasonRelease } from '../src/data/seasonRelease';
import type { OfficialPatch } from './collector/officialPatch';

export function validateTarget(set: number, patch: string, version: string) {
  if (!Number.isInteger(set) || set < 19 || set > 99 ||
      !/^[1-9]\d?\.[1-9]\d?$/.test(patch) || Number(patch.split('.')[0]) !== set ||
      !/^(latest|\d+\.\d+)$/.test(version))
    throw Error('Invalid target set, TFT patch or live CommunityDragon version');
}

export function validateReleaseEvidence(
  set: number, patch: string, article: OfficialPatch, rows: unknown, now = Date.now(),
) {
  const published = Date.parse(article.publishedAt);
  if (article.patch !== patch || !Number.isFinite(published) || published > now ||
      now - published > 45 * 86400000 ||
      article.sourceUrl !== 'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-' + patch.replace('.', '-'))
    throw Error('Latest official TFT patch article does not match target');
  if (!Array.isArray(rows)) throw Error('Invalid live match evidence');
  const valid = new Set<string>();
  for (const r of rows) {
    if (r && typeof r.match_id === 'string' && r.set_number === set &&
        r.platform === 'kr' && r.queue_id === 1100 && r.ingestion_complete === true &&
        (r.patch === null || r.patch === patch) &&
        Number.isFinite(r.game_datetime) && r.game_datetime >= Math.max(published, now - 48 * 3600000) &&
        r.game_datetime <= now) valid.add(r.match_id);
  }
  if (valid.size < 3) throw Error('At least 3 distinct recent complete KR ranked matches are required');
}

export function validateCatalog(raw: unknown, set: number, version: string): StaticCatalog {
  const catalog = indexCommunityDragon(raw, version);
  const distinct = (prefix: string) => [...new Set(Object.entries(catalog.assets)
    .filter(([key]) => key.startsWith(prefix)).map(([, asset]) => asset))];
  const units = distinct('unit:' + set + ':');
  const traits = distinct('trait:' + set + ':');
  const items = distinct('item:*:');
  if (!catalog.sets.includes(set) ||
      units.filter(a => a.image && /[가-힣]/.test(a.name) && Number.isInteger(a.cost) && a.cost! >= 1 && a.cost! <= 5).length < 40 ||
      traits.filter(a => a.image && /[가-힣]/.test(a.name)).length < 10 ||
      items.filter(a => a.image && /[가-힣]/.test(a.name)).length < 50)
    throw Error('Target set Korean catalog is absent or incomplete');
  return catalog;
}

export function nextRelease(previous: SeasonRelease, set: number, patch: string, version: string, article: OfficialPatch, now = Date.now()): SeasonRelease {
  if (previous.status === 'live') {
    const [oldSet, oldMinor] = (previous.patch ?? '0.0').split('.').map(Number);
    const [newSet, newMinor] = patch.split('.').map(Number);
    if (newSet < oldSet || (newSet === oldSet && newMinor < oldMinor)) throw Error('Refusing season or patch downgrade');
    if (previous.set === set && previous.patch === patch && previous.staticVersion === version &&
        previous.officialSource === article.sourceUrl && previous.publishedAt === article.publishedAt)
      return previous;
  }
  return { status: 'live', set, patch, staticVersion: version, officialSource: article.sourceUrl,
    publishedAt: article.publishedAt, verifiedAt: new Date(now).toISOString() };
}

export function catalogChanged(old: StaticCatalog, next: StaticCatalog) {
  return JSON.stringify({ ...old, fetchedAt: '' }) !== JSON.stringify({ ...next, fetchedAt: '' });
}
