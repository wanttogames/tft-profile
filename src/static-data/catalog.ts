import type { Asset } from '../types/riot';
export type AssetKind = 'unit' | 'item' | 'trait';
export type AssetMap = Record<string, Asset>;
export interface StaticCatalog {
  source: string;
  version: string;
  fetchedAt: string;
  sets: number[];
  assets: AssetMap;
}
const record = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === 'object' && !Array.isArray(x);
export const assetKey = (kind: AssetKind, id: string, set?: number) =>
  `${kind}:${set ?? '*'}:${id}`;
export function lookupAsset(
  assets: AssetMap,
  kind: AssetKind,
  id: string,
  set?: number,
): Asset | undefined {
  return assets[assetKey(kind, id, set)] ?? assets[assetKey(kind, id)] ?? assets[id];
}
export function displayName(assets: AssetMap, kind: AssetKind, id: string, set?: number): string {
  return lookupAsset(assets, kind, id, set)?.name || id;
}
// CDragon's documented game asset path: lower case .tex -> .png under game/.
export function communityImage(path: unknown, version: string): string | undefined {
  if (
    typeof path !== 'string' ||
    !/^assets\/[\w/ .-]+\.(tex|png)$/i.test(path) ||
    path.includes('..')
  )
    return;
  return `https://raw.communitydragon.org/${version}/game/${path
    .toLowerCase()
    .replace(/\.tex$/, '.png')
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
}
// Category tags observed in CommunityDragon's TFT item catalog.
function tierItemType(tags: unknown): Asset['tierItemType'] {
  const values = new Set(Array.isArray(tags) ? tags : []);
  if (values.has('Consumable')) return 'special';
  if (values.has('component')) return 'component';
  if (values.has('{ebcd1bac}')) return 'emblem';
  if (values.has('{6ef5c598}')) return 'radiant';
  if (values.has('{44ace175}')) return 'artifact';
  if (values.has('{27557a09}')) return 'support';
  if (values.has('{7ea41d13}')) return 'completed';
  return 'special';
}

function itemDescription(desc: unknown) {
  return typeof desc === 'string'
    ? desc
        .replace(/<br\s*\/?\s*>/gi, ' ')
        .replace(/<[^>]*>|@[^@]*@|%i:[^%]*%/g, '')
        .replace(/\s+/g, ' ')
        .trim() || undefined
    : undefined;
}

/** Parse observed CDragon ko_kr data. Names/aliases are read only from fields, never inferred from ID prefixes. */
export function indexCommunityDragon(
  raw: unknown,
  version = 'latest',
  fetchedAt = new Date().toISOString(),
): StaticCatalog {
  if (
    !record(raw) ||
    !Array.isArray(raw.items) ||
    (!record(raw.sets) && !Array.isArray(raw.setData))
  )
    throw new Error('TFT 정적 데이터 구조를 확인할 수 없습니다.');
  const assets: AssetMap = Object.create(null);
  const sets = new Set<number>();
  function add(kind: AssetKind, value: unknown, set?: number) {
    if (!record(value) || typeof value.name !== 'string' || !value.name.trim()) return;
    const id = value.apiName;
    if (typeof id !== 'string' || !id) return;
    const asset: Asset = {
      name: value.name,
      image: communityImage(value.squareIcon ?? value.icon, version),
      cost: kind === 'unit' && typeof value.cost === 'number' ? value.cost : undefined,
      tierItemType: kind === 'item' ? tierItemType(value.tags) : undefined,
      description: kind === 'item' ? itemDescription(value.desc) : undefined,
      itemType:
        kind === 'item'
          ? Array.isArray(value.tags) && value.tags.includes('component')
            ? 'component'
            : 'completed'
          : undefined,
    };
    const aliases = [id];
    if (kind === 'unit' && typeof value.characterName === 'string')
      aliases.push(value.characterName);
    if (typeof value.id === 'string' || typeof value.id === 'number')
      aliases.push(String(value.id));
    for (const alias of aliases) {
      const key = assetKey(kind, alias, set);
      if (!assets[key]) assets[key] = asset;
    }
  }
  function addSet(value: unknown, set: number) {
    if (!record(value) || !Number.isInteger(set)) return;
    sets.add(set);
    if (Array.isArray(value.champions)) value.champions.forEach((c) => add('unit', c, set));
    if (Array.isArray(value.traits)) value.traits.forEach((t) => add('trait', t, set));
  }
  if (record(raw.sets))
    for (const [key, value] of Object.entries(raw.sets)) addSet(value, Number(key));
  if (Array.isArray(raw.setData))
    for (const value of raw.setData)
      if (record(value) && typeof value.number === 'number') addSet(value, value.number);
  for (const value of raw.items)
    // The source mixes several data categories; only actual item records enter the item index.
    if (record(value) && value.isAugment === false) add('item', value);
  if (!Object.keys(assets).length) throw new Error('TFT 정적 데이터가 비어 있습니다.');
  return {
    source: `https://raw.communitydragon.org/${version}/cdragon/tft/ko_kr.json`,
    version,
    fetchedAt,
    sets: [...sets].sort((a, b) => a - b),
    assets,
  };
}
/** Index official Data Dragon names and images by their published IDs. */
export function indexDataDragon(
  raw: unknown,
  kind: AssetKind,
  version: string,
  set?: number,
): AssetMap {
  if (!record(raw) || !record(raw.data))
    throw new Error('Data Dragon 데이터 구조가 올바르지 않습니다.');
  const assets: AssetMap = Object.create(null);
  for (const [id, value] of Object.entries(raw.data)) {
    if (!record(value) || typeof value.name !== 'string' || !value.name.trim()) continue;
    const im = record(value.image) ? value.image : undefined;
    const filename = kind === 'unit' && typeof im?.icon === 'string' ? im.icon : im?.full;
    const image =
      im && typeof im.group === 'string' && typeof filename === 'string'
        ? `https://ddragon.leagueoflegends.com/cdn/${version}/img/${encodeURIComponent(im.group)}/${encodeURIComponent(filename)}`
        : undefined;
    const asset: Asset = {
      name: value.name,
      image,
      cost: kind === 'unit' && typeof value.cost === 'number' ? value.cost : undefined,
      description: kind === 'item' ? itemDescription(value.description) : undefined,
      itemType:
        kind === 'item'
          ? Array.isArray(value.from) && value.from.length >= 2
            ? 'completed'
            : Array.isArray(value.into) && value.into.length
              ? 'component'
              : undefined
          : undefined,
    };
    assets[assetKey(kind, id, set)] = asset;
    if (typeof value.id === 'string' || typeof value.id === 'number')
      assets[assetKey(kind, String(value.id), set)] = asset;
  }
  return assets;
}
