import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { championGuidePath, set19Champions, TWISTED_FATE_POKER } from '../src/content/set19Champions';
import { PUBLIC_PAGES, SITE_URL } from '../src/seo/pages';

describe('Set 19 Twisted Fate guide', () => {
  it('registers an indexable guide with focused metadata and no board link', () => {
    const guide = set19Champions.find((entry) => entry.slug === 'twisted-fate')!;
    const path = '/set19/champions/twisted-fate';
    expect(championGuidePath(guide)).toBe(path);
    expect(guide.board).toBeNull();
    expect(PUBLIC_PAGES[path].title).toContain('트페 포카드');
    const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
    expect(sitemap.split('<loc>' + SITE_URL + path + '</loc>')).toHaveLength(2);
  });

  it('gives a four-of-a-kind shop example and cites the dated Riot update', () => {
    expect(TWISTED_FATE_POKER.shop).toEqual([3, 3, 3, 3, 1]);
    expect(TWISTED_FATE_POKER.balanceSource).toContain('teamfighttactics.leagueoflegends.com');
    expect(TWISTED_FATE_POKER.balanceLabel).toContain('12월 8일');
  });
});
