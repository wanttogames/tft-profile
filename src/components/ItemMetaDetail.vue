<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { fetchMeta } from '../api/meta';
import { championGuidePath, set19Champions } from '../content/set19Champions';
import { lookupAsset } from '../static-data/catalog';
import type { MetaData } from '../types/meta';
import AssetBadge from './AssetBadge.vue';

const props = defineProps<{ itemId: string }>();
const data = ref<MetaData>();
const sort = ref<'sample_count' | 'avg_placement'>('sample_count');
const loading = ref(true);
const error = ref('');
const controller = new AbortController();
const row = computed(() => data.value?.rows.find((entry) => entry.item_name === props.itemId));
const pairs = computed(() => {
  const entries = row.value?.common_champions ?? [];
  if (sort.value === 'sample_count') return entries;
  return [...entries].sort((a, b) => {
    if (a.avg_placement !== undefined && b.avg_placement !== undefined)
      return a.avg_placement - b.avg_placement || b.sample_count - a.sample_count;
    return Number(a.avg_placement === undefined) - Number(b.avg_placement === undefined);
  });
});
const summary = computed(() => data.value?.summary);
const asset = (kind: 'item' | 'unit', id: string) => lookupAsset(data.value?.assets ?? {}, kind, id);
const percent = (value: number) => (value * 100).toFixed(1) + '%';
const patchLabel = computed(() => {
  const scope = summary.value;
  if (scope?.preview_patch) return '참고 패치 ' + scope.preview_patch + ' · 전환 대기';
  if (scope?.preview_set_number) return '패치 미확정 · 세트 ' + scope.preview_set_number + ' 참고 집계';
  if (!scope?.current_patch) return '패치 확인 대기';
  const estimated = scope.patch_source === 'official' && scope.boundary_basis !== 'verified';
  return '집계 패치 ' + scope.current_patch + (estimated ? ' · 추정 집계' : '');
});
function guidePath(id: string) {
  const set = summary.value?.preview_set_number ?? summary.value?.aggregate_set_number;
  const guide = set === 19 ? set19Champions.find((entry) => entry.id === id) : undefined;
  return guide ? championGuidePath(guide) : undefined;
}
async function load() {
  error.value = '';
  loading.value = true;
  try {
    data.value = await fetchMeta('item', 'sample_count', 0, controller.signal, props.itemId);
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
  <section class="panel item-detail">
    <nav aria-label="아이템 통계 탐색">
      <a href="/items">← 아이템 통계</a>
      <a href="/tier-list/items">아이템 티어리스트 →</a>
    </nav>
    <h1><AssetBadge :id="itemId || '아이템 장착 통계'" :asset="asset('item', itemId)" /></h1>
    <p v-if="loading" role="status">아이템 통계를 불러오는 중입니다.</p>
    <p v-else-if="error" role="alert">{{ error }} <button class="secondary" @click="load">다시 시도</button></p>
    <template v-else-if="data">
      <p class="small muted">{{ patchLabel }} · 최근 7일 KR 랭크 · 최소 표본 {{ data.minSampleSize }}회</p>
      <template v-if="row">
        <p v-if="asset('item', itemId)?.description">{{ asset('item', itemId)?.description }}</p>
        <dl class="item-metrics">
          <div><dt>평균 등수</dt><dd>{{ row.avg_placement.toFixed(2) }}위</dd></div>
          <div><dt>TOP4</dt><dd>{{ percent(row.top4_rate) }}</dd></div>
          <div><dt>1위율</dt><dd>{{ percent(row.win_rate) }}</dd></div>
          <div><dt>아이템 표본</dt><dd>{{ row.sample_count.toLocaleString() }}회</dd></div>
        </dl>
        <h2>챔피언별 장착 성적</h2>
        <p class="small muted">최종 보드에서 이 아이템을 보유한 참가자 중 각 챔피언에게 장착한 비율입니다. 한 보드의 여러 챔피언이 집계될 수 있습니다. 조합 성적은 해당 챔피언에게 이 아이템을 장착한 보드의 성적입니다.</p>
        <label v-if="pairs.length" class="pair-sort">
          상위 {{ pairs.length }}개 장착 조합 정렬
          <select v-model="sort">
            <option value="sample_count">장착 횟수 높은 순</option>
            <option value="avg_placement">평균 등수 낮은 순</option>
          </select>
        </label>
        <ul v-if="pairs.length">
          <li v-for="entry in pairs" :key="entry.id">
            <a v-if="guidePath(entry.id)" :href="guidePath(entry.id)"><AssetBadge :id="entry.id" :asset="asset('unit', entry.id)" /> →</a>
            <AssetBadge v-else :id="entry.id" :asset="asset('unit', entry.id)" />
            <div class="pair-stats">
              <span>{{ entry.sample_count.toLocaleString() }}회 · 장착 비율 {{ percent(entry.rate) }}</span>
              <span v-if="entry.sample_count < data.minSampleSize" class="small muted">표본 부족</span>
              <span v-else-if="entry.avg_placement !== undefined && entry.top4_rate !== undefined && entry.win_rate !== undefined">
                평균 {{ entry.avg_placement.toFixed(2) }}위 · TOP4 {{ percent(entry.top4_rate) }} · 1위 {{ percent(entry.win_rate) }}
              </span>
              <span v-else class="small muted">조합 성적 집계 대기</span>
            </div>
          </li>
        </ul>
        <p v-else class="muted">표시할 장착 챔피언 통계가 없습니다.</p>
        <a href="/champions">전체 챔피언 통계 →</a>
      </template>
      <p v-else class="muted">현재 집계에서 최소 표본을 충족한 이 아이템의 통계가 없습니다.</p>
    </template>
  </section>
</template>

<style scoped>
.item-detail nav { display: flex; flex-wrap: wrap; gap: 16px; }
.item-detail a { color: var(--mint); }
.item-detail h1 { overflow-wrap: anywhere; }
.item-detail h1 :deep(.asset) { font-size: inherit; white-space: normal; }
.item-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 12px; }
.item-metrics div, .item-detail li { border-top: 1px solid var(--border); padding: 10px 0; }
.item-metrics dd { margin: 4px 0 0; font-weight: 700; }
.pair-sort { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.pair-stats { display: grid; gap: 4px; }
.item-detail ul { list-style: none; padding: 0; }
.item-detail li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.item-detail li a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; }
</style>
