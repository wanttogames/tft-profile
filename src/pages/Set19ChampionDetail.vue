<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { fetchTierList } from '../api/tierList';
import AssetBadge from '../components/AssetBadge.vue';
import { findSet19Unlock, SET19_RIOT_SOURCE } from '../content/set19';
import {
  championGuidePath,
  set19Champions,
  TWISTED_FATE_POKER,
  type Set19ChampionGuide,
} from '../content/set19Champions';
import { itemMetaPath } from '../meta/itemDetail';
import type { TierData } from '../meta/tierList';
import { lookupAsset } from '../static-data/catalog';

const props = defineProps<{ guide: Set19ChampionGuide }>();
const isTwistedFate = computed(() => props.guide.slug === 'twisted-fate');
const unlock = computed(() =>
  props.guide.unlock ? findSet19Unlock(props.guide.unlock) : undefined,
);
const data = ref<TierData>();
const itemSort = ref<'count' | 'placement'>('count');
const status = ref<'loading' | 'ready' | 'error'>('loading');
const scope = computed(() => {
  const summary = data.value?.summary;
  return summary?.aggregate_set_number === 19 &&
    !summary.preview_set_number &&
    /^19\./.test(summary.current_patch ?? '')
    ? summary
    : undefined;
});
const row = computed(() =>
  scope.value ? data.value?.rows.find((entry) => entry.id === props.guide.id) : undefined,
);
const items = computed(() => {
  const entries = row.value?.common_items ?? [];
  if (itemSort.value === 'count') return entries;
  return [...entries].sort((a, b) =>
    (a.avg_placement ?? Infinity) - (b.avg_placement ?? Infinity) ||
    b.sample_count - a.sample_count ||
    a.id.localeCompare(b.id),
  );
});
const assets = computed(() => data.value?.assets ?? {});
const asset = computed(() =>
  row.value ? lookupAsset(assets.value, 'unit', row.value.id) : undefined,
);
const percent = (value: number) => (value * 100).toFixed(1) + '%';
const refreshed = computed(() =>
  scope.value?.refreshed_at
    ? new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul',
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(scope.value.refreshed_at)) + ' KST'
    : '',
);
onMounted(async () => {
  if (isTwistedFate.value) return;
  try {
    data.value = await fetchTierList('champion');
    status.value = 'ready';
  } catch {
    status.value = 'error';
  }
});
</script>
<template>
  <article class="detail">
    <a href="/tier-list/champions">← 챔피언 티어리스트</a>
    <h1 v-if="isTwistedFate">{{ TWISTED_FATE_POKER.title }}</h1>
    <h1 v-else>롤토체스 시즌19 {{ guide.name }} 아이템·배치 공략</h1>
    <p>{{ guide.cost }}코스트 · {{ guide.trait }} · {{ guide.intro }}</p>
    <template v-if="guide.slug === 'twisted-fate'">
      <section class="panel">
        <h2>포카드가 뜨면 이렇게 하세요</h2>
        <ol>
          <li>트위스티드 페이트를 필드에 배치하고 이번 라운드 상점을 새로고침하세요.</li>
          <li>같은 코스트 카드가 네 장 보이면 그 네 장을 사지 말고 리롤을 멈추세요.</li>
          <li>그 상태로 플레이어 전투에 들어가면 전투 시작 시 보상을 받습니다.</li>
        </ol>
        <h3>상점 예시: 3 / 3 / 3 / 3 / 1</h3>
        <ol class="poker-shop" aria-label="상점 슬롯별 코스트">
          <li v-for="(cost, index) in TWISTED_FATE_POKER.shop" :key="index"
            :class="{ keep: cost === 3 }">{{ cost }}코</li>
        </ol>
        <p>앞의 3코 카드 네 장이 포카드예요. 같은 챔피언일 필요는 없어요.</p>
      </section>
      <section class="panel">
        <h2>포카드 보상: 19.1 기준</h2>
        <p>일반 포카드에서는 6골드, 4코 챔피언 1명과 3코 챔피언 1명, 아이템 재료 중 하나가 나올 수 있어요.</p>
        <p>12월 8일 밸런스 업데이트에서 골드 보상은 8에서 6으로, 챔피언 보상은 4코 2명에서 4코 1명과 3코 1명으로 바뀌었습니다.</p>
        <a :href="TWISTED_FATE_POKER.balanceSource">{{ TWISTED_FATE_POKER.balanceLabel }} →</a>
      </section>
    </template>
    <section v-else class="panel">
      <h2>아이템과 배치</h2>
      <h3>아이템 우선순위</h3>
      <p>{{ guide.items }}</p>
      <h3>배치 예시</h3>
      <p>{{ guide.position }}</p>
      <a :href="'/set19/comps#' + guide.board">단계별 보드와 전환 가이드 →</a>
    </section>
    <section v-if="unlock" class="panel">
      <h2>{{ guide.name }} 해금 조건</h2>
      <p>{{ unlock.condition }}</p>
      <p class="small muted">
        {{
          unlock.status === 'official' ? 'Riot 공식 공개' : 'PBE 참고 · 정식 서버 조건 확인 필요'
        }}
      </p>
      <a :href="'/set19/unlocks/' + unlock.slug">해금 상세 →</a>
    </section>
    <section v-if="!isTwistedFate" class="panel" aria-live="polite">
      <h2>한국 랭크 통계</h2>
      <p v-if="status === 'loading'">최근 7일 통계를 불러옵니다.</p>
      <p v-else-if="status === 'error'">지금은 통계를 불러올 수 없습니다.</p>
      <p v-else-if="!row || !scope">시즌19 집계에서 이 챔피언의 표본을 아직 확인할 수 없습니다.</p>
      <template v-else>
        <p class="small muted">
          {{ scope.current_patch }} · 최근 7일 · 집계 경기 {{ scope.match_count }}건<span
            v-if="refreshed"
          >
            · {{ refreshed }}</span
          >
        </p>
        <p v-if="scope.patch_source === 'official'" class="small muted">
          공식 패치 적용 기준으로 분류한 경기입니다.
        </p>
        <AssetBadge :id="row.id" :asset="asset" />
        <dl class="metrics">
          <div>
            <dt>등장 표본</dt>
            <dd>{{ row.sample_count }}회</dd>
          </div>
          <div>
            <dt>평균 등수</dt>
            <dd>{{ row.avg_placement.toFixed(2) }}</dd>
          </div>
          <div>
            <dt>TOP4</dt>
            <dd>{{ percent(row.top4_rate) }}</dd>
          </div>
          <div>
            <dt>티어</dt>
            <dd>
              {{ row.tier ?? '미산정' }}
              <small v-if="row.tier && row.confidence === 'low'">임시</small>
            </dd>
          </div>
        </dl>
        <template v-if="items.length">
          <h3>장착 아이템별 성적</h3>
          <p class="small muted">
            장착 빈도 상위 {{ items.length }}개 · 조합별 최소 표본 {{ data?.minSampleSize }}회
          </p>
          <label class="item-sort">
            정렬
            <select v-model="itemSort">
              <option value="count">장착 횟수 높은 순</option>
              <option value="placement">평균 등수 낮은 순</option>
            </select>
          </label>
          <ul class="item-stats">
            <li v-for="item in items" :key="item.id">
              <a :href="itemMetaPath(item.id)">
                <AssetBadge :id="item.id" :asset="lookupAsset(assets, 'item', item.id)" />
              </a>
              <div>
                <strong>{{ item.sample_count.toLocaleString() }}회</strong>
                <span v-if="item.sample_count < (data?.minSampleSize ?? Infinity)" class="small muted"> · 표본 부족</span>
                <span v-else-if="item.avg_placement != null && item.top4_rate != null && item.win_rate != null">
                  · 평균 {{ item.avg_placement.toFixed(2) }}위 · TOP4 {{ percent(item.top4_rate) }}
                  · 1위 {{ percent(item.win_rate) }}
                </span>
                <span v-else class="small muted"> · 조합 성적 집계 대기</span>
              </div>
            </li>
          </ul>
        </template>
        <p v-else class="small muted">표시할 장착 아이템이 없습니다.</p>
        <p class="small muted">
          최종 보드에서 관찰한 성적입니다. 표본이 적을수록 성적 해석에 주의하세요.
        </p>
      </template>
    </section>
    <nav aria-label="시즌19 챔피언 공략">
      <a
        v-for="other in set19Champions.filter((other) => other.slug !== guide.slug)"
        :key="other.slug"
        :href="championGuidePath(other)"
        >{{ other.name }} 공략</a
      >
    </nav>
    <p class="small"><a :href="SET19_RIOT_SOURCE">Riot 시즌19 공식 개요</a></p>
  </article>
</template>
<style scoped>
.detail {
  max-width: 880px;
  margin: auto;
}
h1 {
  font-size: clamp(24px, 4vw, 38px);
}
h3 {
  font-size: 1rem;
}
.panel {
  margin: 12px 0;
}
a {
  color: var(--mint);
  text-underline-offset: 3px;
}
.poker-shop {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
  max-width: 420px;
  list-style: none;
  padding: 0;
}
.poker-shop li {
  padding: 10px 0;
  text-align: center;
  border: 1px solid var(--border);
  border-radius: 8px;
}
.poker-shop .keep {
  border-color: var(--mint);
  color: var(--mint);
  font-weight: 700;
}
.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(104px, 1fr));
  gap: 12px;
}
.metrics > div {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px;
}
dt {
  color: var(--muted);
  font-size: 13px;
}
dd {
  margin: 6px 0 0;
  font-weight: 700;
}
.item-sort { display: flex; align-items: center; gap: 8px; }
.item-stats { list-style: none; padding: 0; }
.item-stats li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px solid var(--border); padding: 8px 0; }
.item-stats a { display: inline-flex; align-items: center; min-height: 44px; }
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
</style>
