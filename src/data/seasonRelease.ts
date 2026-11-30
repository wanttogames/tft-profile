import release from './season-release.json';

export interface SeasonRelease {
  status: 'pending' | 'live';
  set: number;
  patch: string | null;
  staticVersion: string | null;
  officialSource: string | null;
  publishedAt: string | null;
  verifiedAt: string | null;
}

export const seasonRelease = release as SeasonRelease;
export const isSet19Live = seasonRelease.status === 'live' && seasonRelease.set === 19;
