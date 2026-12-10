import { rankTiers, tierScope, TIER_VERSION, type TierData } from '../../src/meta/tierList';
import { metaErrorBody, metaErrorCategory } from '../lib/metaDiagnostics';
import type { ApiEnv } from '../env';
import { loadMetaAssets } from '../lib/staticData';
import type { MetaData, MetaKind, MetaRow, MetaSort } from '../../src/types/meta';
const views = {
  item: 'mv_tft_item_stats',
  champion: 'mv_tft_champion_stats',
  trait: 'mv_tft_trait_stats',
};
const ids = { item: 'item_name', champion: 'character_id', trait: 'trait_name' };
const cache = new Map<string, { expires: number; data: MetaData }>();
const pending = new Map<string, Promise<MetaData>>();
const reply = (body: unknown, status = 200, ttl = 60) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': status === 200 ? `public,max-age=${ttl}` : 'no-store' },
  });
export default async function handler(
  request: Request,
  env: ApiEnv,
  summaryOnly = false,
  tierList = false,
): Promise<Response> {
  if (request.method !== 'GET') return reply({ message: 'GET 요청만 지원합니다.' }, 405);
  const q = new URL(request.url).searchParams;
  const kind = (q.get('kind') ?? (tierList ? 'champion' : 'item')) as MetaKind,
    sort = (q.get('sort') ?? 'sample_count') as MetaSort;
  const item = q.get('item');
  const trait = q.get('trait');
  const page = Number(q.get('page') ?? '0');
  if (
    !Object.hasOwn(views, kind) ||
    !['sample_count', 'avg_placement', 'top4_rate', 'win_rate'].includes(sort) ||
    !Number.isInteger(page) ||
    page < 0 ||
    page > 100 ||
    (trait !== null && (kind !== 'trait' || tierList || summaryOnly || page !== 0 || !/^[a-zA-Z0-9_]{1,128}$/.test(trait))) ||
    (item !== null && (kind !== 'item' || tierList || summaryOnly || page !== 0 || !/^[a-zA-Z0-9_]{1,128}$/.test(item)))
  )
    return reply({ message: '메타 조회 조건이 올바르지 않습니다.' }, 400);
  const min = Number(env.MIN_SAMPLE_SIZE ?? '50');
  if (!Number.isInteger(min) || min < 1 || min > 1000000)
    return reply({ message: 'MIN_SAMPLE_SIZE 설정을 확인해 주세요.' }, 503);
  const url = env.SUPABASE_URL,
    secret = env.SUPABASE_SECRET_KEY;
  if (!url || !secret)
    return reply(
      {
        message:
          '메타 데이터 연결이 설정되지 않았습니다. Cloudflare Pages의 SUPABASE_URL / SUPABASE_SECRET_KEY를 설정해 주세요.',
      },
      503,
    );
  let base: string;
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') throw Error();
    base = u.origin;
  } catch {
    return reply({ message: 'Supabase URL 설정을 확인해 주세요.' }, 503);
  }
  const key = `${base}|${min}|${kind}|${sort}|${page}|${summaryOnly}|${tierList}|${item ?? ''}|${trait ?? ''}|${env.TFT_STATIC_VERSION}`;
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) {
    console.info(`[meta] ${kind} cache-hit`);
    return reply(hit.data, 200, Math.max(0, Math.floor((hit.expires - Date.now()) / 1000)));
  }
  async function query(path: string, stage: string) {
    const started = Date.now();
    try {
      const r = await fetch(`${base}/rest/v1/${path}`, {
        headers: {
          apikey: secret!,
          ...(secret!.startsWith('eyJ') ? { Authorization: `Bearer ${secret}` } : {}),
        },
        signal: AbortSignal.timeout(12000),
      });
      if (!r.ok) {
        const body = await r.text();
        console.error('[meta][supabase-error]', {
          path: path.split('?')[0],
          status: r.status,
          elapsed: Date.now() - started,
          category: metaErrorCategory(body),
          body: metaErrorBody(body, [secret, env.RIOT_API_KEY]),
        });
        throw Error(
          r.status === 404
            ? '메타 집계가 없습니다. Supabase에 008 및 009 SQL을 적용해 주세요.'
            : `메타 DB 조회 실패 (HTTP ${r.status}). 서버 연결과 View 권한을 확인해 주세요.`,
        );
      }
      const rows: unknown = await r.json();
      if (!Array.isArray(rows)) throw Error('메타 응답 형식을 확인할 수 없습니다.');
      return rows;
    } catch (error) {
      if (
        !(error instanceof Error && error.message.startsWith('메타 DB 조회 실패')) &&
        !(error instanceof Error && error.message.startsWith('메타 집계가 없습니다'))
      )
        console.error('[meta][query-error]', {
          path: path.split('?')[0],
          elapsed: Date.now() - started,
          body: metaErrorBody(
            error instanceof Error ? `${error.name}: ${error.message}` : String(error),
            [secret, env.RIOT_API_KEY],
          ),
        });
      throw error;
    } finally {
      console.info(`[meta] ${kind} ${stage} ${Date.now() - started}ms`);
    }
  }
  async function readSummary() {
    const [summary] = await query('v_tft_meta_current_summary?select=*', 'summary-query');
    if (!summary) throw Error('메타 요약 View를 확인해 주세요.');
    return summary as MetaData['summary'];
  }
  function save<T extends MetaData>(data: T) {
    if (cache.size >= 64) cache.delete(cache.keys().next().value!);
    cache.set(key, { expires: Date.now() + 60000, data });
    return data;
  }
  if (!pending.has(key)) {
    const started = Date.now();
    const job = (async (): Promise<MetaData> => {
      const params = new URLSearchParams({
        select: '*',
        sample_count: `gte.${min}`,
        order: `${sort}.${sort === 'avg_placement' ? 'asc' : 'desc'},${ids[kind]}.asc`,
        offset: String(page * 50),
        limit: '51',
      });
      if (item !== null) {
        params.set('item_name', 'eq.' + item);
        params.set('limit', '1');
      }
      if (trait !== null) {
        params.set('trait_name', 'eq.' + trait);
        params.set('sample_count', 'gte.1');
        params.set('limit', '1');
      }
      let raw: unknown[];
      let summary: MetaData['summary'];
      if (tierList) {
        summary = await readSummary();
        const status = tierScope(summary);
        if (status !== 'confirmed' && status !== 'estimated')
          return save({
            rows: [],
            summary,
            minSampleSize: min,
            hasMore: false,
            page: 0,
            assets: {},
            status,
            tierVersion: TIER_VERSION,
          } satisfies TierData);

        // Read a complete ordering from the same published refresh generation.
        params.set('sample_count', 'gte.1');
        params.set('order', ids[kind] + '.asc');
        params.set('limit', '50');
        raw = [];
        for (let offset = 0; ; offset += 50) {
          if (offset >= 10000) throw Error('메타 티어리스트 집계 범위를 초과했습니다.');
          params.set('offset', String(offset));
          const batch = await query(`${views[kind]}?${params}`, 'tier-db-query');
          raw.push(...batch);
          if (batch.length < 50) break;
        }
        const latest = await readSummary();
        if (
          latest.generation !== summary.generation ||
          latest.current_patch !== summary.current_patch ||
          latest.aggregate_set_number !== summary.aggregate_set_number ||
          tierScope(latest) !== status
        )
          throw Error('메타 집계가 갱신 중입니다. 잠시 후 다시 시도해 주세요.');
      } else {
        [raw, summary] = await Promise.all([
          summaryOnly ? Promise.resolve([]) : query(`${views[kind]}?${params}`, 'db-query'),
          readSummary(),
        ]);
      }
      const scopedRaw = summary.scope_ready === false ? [] : raw;
      const rows = (scopedRaw.slice(0, tierList ? undefined : 50) as MetaRow[]).map((row) => ({
        ...row,
        ...(row.tier_samples
          ? {
              tier_samples: row.tier_samples.map((stage) =>
                trait !== null && stage.sample_count >= min
                  ? stage
                  : { tier_current: stage.tier_current, sample_count: stage.sample_count },
              ),
            }
          : {}),
        ...(row.common_items
          ? {
              common_items: row.common_items.map((entry) =>
                tierList && entry.sample_count >= min
                  ? entry
                  : { id: entry.id, sample_count: entry.sample_count },
              ),
            }
          : {}),
        ...(row.common_champions
          ? {
              common_champions: row.common_champions.map((champion) => ({
                id: champion.id,
                sample_count: champion.sample_count,
                rate: row.sample_count > 0 ? champion.sample_count / row.sample_count : 0,
                ...(item !== null && champion.sample_count >= min
                  ? {
                      avg_placement: champion.avg_placement,
                      top4_rate: champion.top4_rate,
                      win_rate: champion.win_rate,
                    }
                  : {}),
              })),
            }
          : {}),
      }));
      const requests = rows.flatMap((row) => [
        {
          kind: kind === 'champion' ? ('unit' as const) : kind,
          id: String(row[ids[kind] as keyof MetaRow]),
        },
        ...(row.common_champions ?? []).map((c) => ({ kind: 'unit' as const, id: c.id })),
        ...(row.common_items ?? []).map((c) => ({ kind: 'item' as const, id: c.id })),
      ]);
      const scopedRequests = tierList
        ? requests.map((request) => ({
            ...request,
            set: request.kind === 'item' ? undefined : (summary.aggregate_set_number ?? undefined),
          }))
        : requests;
      const assetStarted = Date.now();
      let assets: MetaData['assets'];
      try {
        assets = requests.length
          ? await loadMetaAssets(scopedRequests, env.TFT_STATIC_VERSION, tierList)
          : {};
      } finally {
        console.info(`[meta] ${kind} asset-load ${Date.now() - assetStarted}ms`);
      }
      const data: MetaData = {
        rows,
        summary,
        minSampleSize: min,
        hasMore: !tierList && scopedRaw.length > 50,
        page: tierList ? 0 : page,
        assets,
      };
      if (!tierList) return save(data);
      const ranked = rankTiers(kind, rows, assets, min);
      return save({
        ...data,
        rows: ranked,
        tierVersion: TIER_VERSION,
        status: ranked.some((row) => row.tier) ? tierScope(summary) : 'insufficient',
      } satisfies TierData);
    })().finally(() => {
      pending.delete(key);
      console.info(`[meta] ${kind} total ${Date.now() - started}ms`);
    });
    pending.set(key, job);
  }
  try {
    return reply(await pending.get(key)!);
  } catch (error) {
    // DB error bodies may contain private identifiers. Only known operational messages go to browser.
    const message =
      error instanceof Error && error.message.startsWith('메타')
        ? error.message
        : '메타 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';
    return reply({ message }, 503);
  }
}
