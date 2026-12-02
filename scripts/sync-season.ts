import { readFile, writeFile } from 'node:fs/promises';
import { loadOfficialPatch } from './collector/officialPatch';
import {
  validateTarget,
  validateReleaseEvidence,
  loadReleaseCatalog,
  mergeReleaseCatalog,
  nextRelease,
  catalogChanged,
} from './season-sync';
import type { StaticCatalog } from '../src/static-data/catalog';
import type { SeasonRelease } from '../src/data/seasonRelease';

async function main() {
  const set = Number(process.env.TARGET_SET);
  const patch = process.env.TARGET_PATCH ?? '';
  const version = process.env.TFT_STATIC_VERSION ?? 'latest';
  validateTarget(set, patch, version);
  if (process.env.KR_LIVE_CONFIRMED !== 'true')
    throw Error('Operator must confirm KR live maintenance is complete');
  const url = new URL(process.env.SUPABASE_URL ?? '');
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (url.protocol !== 'https:' || !secret) throw Error('Supabase configuration required');
  const article = await loadOfficialPatch();
  if (article.patch !== patch) throw Error('Official patch does not match requested target');
  const now = Date.now();
  const query = new URLSearchParams({
    select: 'match_id,set_number,platform,queue_id,ingestion_complete,patch,game_datetime',
    set_number: 'eq.' + set,
    platform: 'eq.kr',
    queue_id: 'eq.1100',
    ingestion_complete: 'eq.true',
    game_datetime: 'gte.' + Math.max(Date.parse(article.publishedAt), now - 48 * 3600000),
    or: '(patch.is.null,patch.eq.' + patch + ')',
    order: 'game_datetime.desc',
    limit: '20',
  });
  const response = await fetch(url.origin + '/rest/v1/tft_matches?' + query, {
    headers: {
      apikey: secret,
      ...(secret.startsWith('eyJ') ? { Authorization: 'Bearer ' + secret } : {}),
    },
    signal: AbortSignal.timeout(20000),
    redirect: 'error',
  });
  if (!response.ok) throw Error('Live match evidence HTTP ' + response.status);
  validateReleaseEvidence(set, patch, article, await response.json(), now);
  const officialCatalog = await loadReleaseCatalog(set, patch, version);
  const snapshotPath = new URL('../netlify/data/tft-ko-snapshot.json', import.meta.url);
  const releasePath = new URL('../src/data/season-release.json', import.meta.url);
  const previous = JSON.parse(await readFile(releasePath, 'utf8')) as SeasonRelease;
  const previousCatalog = JSON.parse(await readFile(snapshotPath, 'utf8')) as StaticCatalog;
  const catalog = mergeReleaseCatalog(previousCatalog, officialCatalog);
  const release = nextRelease(previous, set, patch, officialCatalog.version, article, now);
  if (catalogChanged(previousCatalog, catalog))
    await writeFile(snapshotPath, JSON.stringify(catalog) + '\n');
  if (release !== previous) await writeFile(releasePath, JSON.stringify(release, null, 2) + '\n');
  console.log(
    'Validated live season ' +
      set +
      ', official patch ' +
      patch +
      ', catalog ' +
      officialCatalog.version +
      '.',
  );
  console.log(
    'Raw patch confirmation and aggregate readiness remain independent; calculator rules were not changed.',
  );
}
main().catch((error) => {
  // Do not log response bodies, identifiers or connection secrets.
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error('[season-sync]', message.replace(/https?:\/\/\S+/g, '[redacted]'));
  process.exitCode = 1;
});
