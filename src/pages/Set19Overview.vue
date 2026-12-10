<script setup lang="ts">
import { isSet19Live, seasonRelease } from '../data/seasonRelease';
import Set19MetaLink from '../components/Set19MetaLink.vue';
import { onMounted, ref } from 'vue';
import { fetchTierList } from '../api/tierList';
import { championGuidePath, set19Champions } from '../content/set19Champions';
import { SET19_UNLOCKS, SET19_TRAITS, SET19_RIOT_SOURCE } from '../content/set19';
import type { MetaData } from '../types/meta';

const featured = SET19_UNLOCKS.filter((entry) => entry.status === 'official');
const live = ref<MetaData['summary']>();
const loaded = ref(false);
const format = (number: number) => number.toLocaleString('ko-KR');
const updatedAt = (value: string) =>
  new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value)) + ' KST';

onMounted(async () => {
  try {
    const { summary } = await fetchTierList('champion');
    if (
      summary.scope_ready &&
      summary.aggregate_set_number === 19 &&
      !summary.preview_set_number &&
      /^19\./.test(summary.current_patch ?? '') &&
      summary.match_count > 0
    )
      live.value = summary;
  } catch {
    // Official release content is available without the meta API.
  } finally {
    loaded.value = true;
  }
});
</script>
<template>
  <article class="tour-page">
    <nav class="tour-crumb" aria-label="현재 위치">
      <a href="/">홈</a><span>/</span><span>시즌19</span>
    </nav>
    <header class="tour-hero">
      <p class="eyebrow">SET 19 · PRISMATIC TOUR</p>
      <h1>롤토체스 시즌19 프리즘 투어 총정리</h1>
      <p class="tour-lead">
        시즌19 출시일, 신규 시스템, 음악 특성과 챔피언 해금 조건을 한 번에 확인하세요. Riot 정식
        출시 정보와 최근 7일 한국 랭크 집계를 확인하세요.
      </p>
      <div class="tour-facts" aria-label="시즌 핵심 정보">
        <div>
          <small>{{ isSet19Live ? '한국 서버 출시 확인' : '한국 서버 출시 예정' }}</small
          ><strong>2026.12.02</strong
          ><span>패치 {{ isSet19Live ? seasonRelease.patch : '19.1' }}</span>
        </div>
        <div><small>전체 챔피언</small><strong>94종</strong><span>Riot 공식 발표</span></div>
        <div><small>해금 챔피언</small><strong>32종</strong><span>게임 내 조건 달성</span></div>
      </div>
      <div class="tour-cta">
        <a class="tour-main-link" href="/set19/quick">시즌19 첫 판 가이드 →</a>
        <a class="tour-main-link" href="/set19/comps">시즌19 덱 전환 가이드 →</a>
        <a href="#tour-unlocks">공식 해금 예시 →</a>
        <Set19MetaLink />
        <a href="#tour-features">시즌19 핵심 변경점</a>
      </div>
    </header>

    <section class="panel" id="tour-features">
      <p class="eyebrow">WHAT'S NEW</p>
      <h2>시즌19 핵심 변경점</h2>
      <div class="tour-feature-grid">
        <div>
          <span class="tour-n">01</span>
          <h3>챔피언 해금 퀘스트</h3>
          <p>
            일부 유닛은 전투 중 요구 조건을 달성해야 해금됩니다. 해금 성공 후 다음 상점에서 해당
            챔피언을 확인할 수 있습니다. 해금하지 않은 유닛은 일반 상점에 나타나지 않습니다.
          </p>
        </div>
        <div>
          <span class="tour-n">02</span>
          <h3>프리즘 퀘스트</h3>
          <p>
            희귀한 증강을 통해 특성별 프리즘 퀘스트를 얻고, 조건을 완수하면 프리즘 단계의 시너지를
            달성합니다. 세부 과제는 게임에서 확인하도록 설계됐습니다.
          </p>
        </div>
        <div>
          <span class="tour-n">03</span>
          <h3>음악이 달라지는 전장</h3>
          <p>
            서로 다른 밴드와 음악 특성을 조합하면 전투 중 배경 음악이 함께 변화합니다. K/DA, 펜타킬,
            HEARTSTEEL, TRUE DAMAGE 같은 테마가 중심입니다.
          </p>
        </div>
      </div>
    </section>
    <section class="panel">
      <div class="tour-section-head">
        <div>
          <p class="eyebrow">MUSIC TRAITS</p>
          <h2>시즌19 주요 음악 특성</h2>
        </div>
        <a href="/traits">특성 통계 →</a>
      </div>
      <div class="tour-traits">
        <div v-for="trait in SET19_TRAITS" :key="trait.name" class="tour-trait">
          <strong>{{ trait.name }}</strong>
          <p>{{ trait.summary }}</p>
        </div>
      </div>
      <p class="small muted">Riot의 시즌19 개요에 소개된 주요 음악 특성입니다.</p>
    </section>
    <section class="panel" id="tour-unlocks">
      <h2>Riot이 공개한 해금 조건</h2>
      <div class="tour-guides">
        <a
          v-for="entry in featured"
          :key="entry.slug"
          class="tour-guide"
          :href="'/set19/unlocks/' + entry.slug"
        >
          <span>Riot 공식 공개</span>
          <strong>{{ entry.name }}</strong>
          <small>{{ entry.condition.replace(/ \(PBE [^)]*\)$/, '') }}</small>
        </a>
      </div>
    </section>
    <section class="panel">
      <h2>한국 랭크 집계</h2>
      <div v-if="live" class="tour-facts">
        <div>
          <small>집계 패치</small><strong>{{ live.current_patch }}</strong>
        </div>
        <div>
          <small>최근 7일 경기</small><strong>{{ format(live.match_count) }}건</strong>
        </div>
        <div>
          <small>참가자 보드</small><strong>{{ format(live.participant_count) }}개</strong>
        </div>
      </div>
      <p v-if="live?.refreshed_at" class="small muted">
        마지막 집계 {{ updatedAt(live.refreshed_at) }}
      </p>
      <p v-if="live?.patch_source === 'official'" class="small muted">
        공식 패치 적용 기준을 바탕으로 분류한 경기입니다.
      </p>
      <p v-if="!live" role="status">
        {{
          loaded ? '시즌19 집계가 준비되면 여기에 표시됩니다.' : '한국 랭크 집계를 확인 중입니다.'
        }}
      </p>
      <a href="/champions">챔피언 통계 →</a>
    </section>
    <section class="panel">
      <h2>시즌19 챔피언별 공략</h2>
      <div class="tour-cta">
        <a v-for="guide in set19Champions" :key="guide.slug" :href="championGuidePath(guide)"
          >{{ guide.slug === 'twisted-fate' ? '트페 포카드 보상' : guide.name + ' 공략' }} →</a
        >
      </div>
    </section>
    <section class="tour-editorial">
      <h2>시즌19은 언제 시작하나요?</h2>
      <p v-if="isSet19Live">
        한국 랭크 경기와 Riot 공식 패치 정보로 정식 서버 출시를 확인했습니다.
      </p>
      <p>
        Riot Games가 발표한 프리즘 투어 출시일은 <strong>2026년 12월 2일</strong>입니다. 한국 랭크
        실전 데이터 준비 여부는 상단의 시즌19 메타 링크에서 확인할 수 있습니다.
      </p>
      <p>
        <a
          href="https://teamfighttactics.leagueoflegends.com/ko-kr/news/game-updates/teamfight-tactics-patch-19-1/"
          >Riot 19.1 공식 패치 노트</a
        >에서 해금 공통 규칙과 7→8레벨 경험치 변경을 확인할 수 있습니다.
        <a href="/tools/economy-calculator">시즌19 경험치 계산기 →</a>
      </p>
      <h2>해금 챔피언은 어떻게 얻나요?</h2>
      <p>
        32종의 특정 챔피언은 게임마다 고유한 조건을 달성해야 상점에 나옵니다. 예를 들어 티버는
        아이템을 장착한 2성 애니, 모데카이저는 펜타킬 유닛들의 별 등급 합계가 조건입니다. 해금이
        완료되었다면 바로 다음 상점부터 등장할 수 있습니다.
      </p>
      <p class="tour-source">
        <a :href="SET19_RIOT_SOURCE" target="_blank" rel="noopener noreferrer"
          >Riot Games 시즌19 공식 발표 전문</a
        >
      </p>
    </section>
  </article>
</template>
<style scoped>
.tour-page {
  max-width: 1140px;
  margin: 0 auto;
}
.tour-crumb {
  display: flex;
  gap: 10px;
  color: #9eaec2;
  font-size: 12px;
  margin: 4px 0 24px;
}
.tour-crumb a:hover,
.tour-section-head > a,
.tour-source a {
  color: var(--mint);
}
.tour-hero {
  padding: 18px 0 35px;
}
.tour-hero h1 {
  font-size: clamp(30px, 4.5vw, 45px);
  letter-spacing: -0.05em;
  margin: 6px 0 15px;
}
.tour-lead {
  max-width: 780px;
  font-size: 15px;
  color: #bac8d8;
  line-height: 1.9;
}
.tour-facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 26px 0;
}
.tour-facts > div {
  border: 1px solid #38534e;
  background: linear-gradient(145deg, #1b3430, #162032);
  padding: 19px;
  border-radius: 12px;
  display: grid;
  gap: 7px;
}
.tour-facts small {
  color: #a9bbc7;
  font-size: 12px;
}
.tour-facts strong {
  color: #9ae8ca;
  font-size: clamp(22px, 3.5vw, 30px);
  letter-spacing: -0.04em;
}
.tour-facts span {
  font-size: 12px;
  color: #aab8cc;
}
.tour-cta {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 13px;
}
.tour-cta a {
  padding: 12px 15px;
  border: 1px solid #45685c;
  border-radius: 8px;
}
.tour-cta .tour-main-link {
  background: var(--mint);
  color: #123128;
  font-weight: 700;
}
.tour-feature-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}
.tour-feature-grid > div {
  padding: 16px;
  border: 1px solid #2e4150;
  border-radius: 10px;
}
.tour-n {
  color: #8ee2c3;
  font-size: 12px;
  font-weight: 800;
}
.tour-feature-grid h3 {
  font-size: 16px;
  margin: 12px 0;
}
.tour-feature-grid p,
.tour-trait p,
.tour-editorial p {
  font-size: 13px;
  color: #bac8d9;
  line-height: 1.9;
}
.tour-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.tour-section-head h2 {
  margin: 0;
}
.tour-section-head > a {
  font-size: 13px;
}
.tour-traits {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px;
  margin-bottom: 18px;
}
.tour-trait {
  border-bottom: 1px solid #2b3848;
  padding: 13px;
}
.tour-trait strong {
  color: #e4f3f4;
}
.tour-trait p {
  margin: 6px 0 0;
}
.tour-guides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.tour-guide {
  display: grid;
  gap: 8px;
  border: 1px solid #344358;
  padding: 17px;
  border-radius: 9px;
  background: #192637;
}
.tour-guide:hover {
  border-color: #8ee2c3;
}
.tour-guide span {
  font-size: 11px;
  color: #9acbb9;
}
.tour-guide strong {
  font-size: 18px;
}
.tour-guide small {
  font-size: 12px;
  color: #b5c4d5;
  line-height: 1.6;
}
.tour-editorial {
  max-width: 900px;
  margin: 30px 0 42px;
}
.tour-editorial h2 {
  font-size: 19px;
  margin: 26px 0 12px;
}
.tour-editorial p {
  font-size: 14px;
}
.tour-source {
  margin-top: 22px;
  border-top: 1px solid #334359;
  padding-top: 18px;
}
@media (max-width: 700px) {
  .tour-feature-grid {
    grid-template-columns: 1fr;
  }
  .tour-facts {
    gap: 8px;
  }
  .tour-facts > div {
    padding: 13px;
  }
  .tour-guides,
  .tour-traits {
    grid-template-columns: 1fr;
  }
}
</style>
