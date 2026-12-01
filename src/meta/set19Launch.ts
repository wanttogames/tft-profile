import type { SeasonRelease } from '../data/seasonRelease';
import { hasTargetPatch, TARGET_SET } from './readiness';
import type { TierData } from './tierList';

export function set19TierStatus(
  release: SeasonRelease,
  data?: Pick<TierData, 'summary' | 'status' | 'rows'>,
) {
  if (release.status !== 'live' || release.set !== TARGET_SET || !hasTargetPatch(release.patch))
    return 'publication-pending';
  if (
    !data?.summary.scope_ready ||
    data.summary.aggregate_set_number !== TARGET_SET ||
    !hasTargetPatch(data.summary.current_patch) ||
    data.summary.preview_patch ||
    data.summary.preview_set_number ||
    !data.summary.generation ||
    !data.summary.match_count
  )
    return 'aggregate-pending';
  if (data.status === 'insufficient') return 'insufficient';
  if (data.status !== 'confirmed' && data.status !== 'estimated') return 'aggregate-pending';
  if (!data.rows.some(({ tier, score }) => tier != null && score != null)) return 'insufficient';
  return data.status;
}
