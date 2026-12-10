<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { fetchMeta } from '../api/meta';
import { lookupAsset } from '../static-data/catalog';
import type { MetaData } from '../types/meta';
import AssetBadge from './AssetBadge.vue';

const props = defineProps<{ traitId: string }>();
const data = ref<MetaData>();
const loading = ref(true);
const error = ref('');
const controller = new AbortController();
const row = computed(() => data.value?.rows[0]);
const asset = computed(() => lookupAsset(data.value?.assets ?? {}, 'trait', props.traitId));
const scopeLabel = computed(() => {
  const scope = data.value?.summary;
  if (scope?.preview_patch) return '참고 패치 ' + scope.preview_patch + ' · 전환 대기';
  if (scope?.preview_set_number) return '패치 미확정 · 세트 ' + scope.preview_set_number + ' 참고 집계';
  if (!scope?.current_patch) return '패치 확인 대기';
  return '집계 패치 ' + scope.current_patch + (scope.patch_source === 'official' && scope.boundary_basis !== 'verified' ? ' · 추정 집계' : '');
});
const percent = (value: number) => (value * 100).toFixed(1) + '%';

async function load() {
  loading.value = true;
  error.value = '';
  try {
    data.value = await fetchMeta('trait', 'sample_count', 0, controller.signal, props.traitId);
  } catch (cause) {
    if (!controller.signal.aborted) error.value = cause instanceof Error ? cause.message : '조회 실패';
  } finally {
    loading.value = false;
  }
}

onMounted(load);
onBeforeUnmount(() => controller.abort());
</script>

<template>
  <section class="panel trait-detail">
    <nav aria-label="특성 통계 탐색">
      <a href="/traits">← 특성 통계</a>
      <a href="/tier-list/traits">특성 티어리스트 →</a>
    </nav>
    <h1><AssetBadge :id="traitId || '특성'" :asset="asset" /> 활성 단계별 성적</h1>
    <p v-if="loading" role="status">특성 통계를 불러오는 중입니다.</p>
    <p v-else-if="error" role="alert">{{ error }} <button class="secondary" @click="load">다시 시도</button></p>
    <template v-else-if="data">
      <p class="small muted">{{ scopeLabel }} · 최근 7일 KR 랭크 · 단계별 최소 표본 {{ data.minSampleSize }}회</p>
      <ul v-if="row?.tier_samples?.length">
        <li v-for="stage in row.tier_samples" :key="stage.tier_current">
          <strong>활성 {{ stage.tier_current }}단계</strong>
          <span>{{ stage.sample_count.toLocaleString() }}회</span>
          <span v-if="stage.sample_count < data.minSampleSize" class="small muted">표본 부족</span>
          <span v-else-if="stage.avg_placement != null && stage.top4_rate != null && stage.win_rate != null">
            평균 {{ stage.avg_placement.toFixed(2) }}위 · TOP4 {{ percent(stage.top4_rate) }} · 1위 {{ percent(stage.win_rate) }}
          </span>
          <span v-else class="small muted">단계별 성적 집계 대기</span>
        </li>
      </ul>
      <p v-else class="muted">현재 집계에서 표시할 활성 단계 표본이 없습니다.</p>
      <p class="small muted">단계는 최종 보드에서 기록된 활성 효과의 순서입니다. 높은 단계의 관측 성적에는 생존 시간과 최종 레벨의 영향도 포함될 수 있습니다.</p>
    </template>
  </section>
</template>

<style scoped>
.trait-detail nav, .trait-detail li { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.trait-detail a { color: var(--mint); }
.trait-detail h1 { overflow-wrap: anywhere; }
.trait-detail h1 :deep(.asset) { font-size: inherit; white-space: normal; }
.trait-detail ul { list-style: none; padding: 0; }
.trait-detail li { border-top: 1px solid var(--border); padding: 12px 0; }
</style>
