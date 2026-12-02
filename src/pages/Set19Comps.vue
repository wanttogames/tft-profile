<script setup lang="ts">
import { championGuidePath, set19Champions } from '../content/set19Champions';
import Set19Board from '../components/Set19Board.vue';
import { set19Boards } from '../content/set19Boards';
import Set19MetaLink from '../components/Set19MetaLink.vue';
import { findSet19Unlock, SET19_RIOT_SOURCE } from '../content/set19';

const routes = (
  [
    {
      id: 'tibbers',
      title: '애니 → 티버 · 주문력과 앞줄',
      pick: '애니가 먼저 2성이 되고 장착할 아이템이 있을 때. 주문력이나 마나 재료가 먼저 모이면 이 경로를 고려하세요.',
      early:
        '애니·엘리스·유나라로 아이오닉 스파크 3을 맞추고, 남는 자리는 먼저 완성한 2성 탱커로 채우세요.',
      middle:
        '애니에게 아이템을 장착하고 전장에 배치하세요. 티버가 나오면 기존 탱커와 함께 써 보고, 앞줄이 버티면 기존 딜러의 아이템을 유지하세요.',
      late: '티버와 기존 탱커를 앞줄에 두고, 럭스·오로라 중 먼저 강화한 유닛으로 뒷줄을 보강하세요. 애니·엘리스·유나라·티버에 한 명을 더하면 아이오닉 스파크 5를 검토할 수 있습니다.',
      pivot:
        '애니가 2성에 멀고 체력이 빠지면, 이미 강화한 직스나 조이에게 주문력·마나 아이템을 맡기고 2성 탱커를 유지하세요.',
      items: '애니나 대체 주문력 딜러에 쇼진의 창, 현재 주력 탱커에 가고일 돌갑옷을 고려하세요.',
    },
    {
      id: 'ashe',
      title: '유나라 → 애쉬 · 공격 속도',
      pick: '유나라가 먼저 강화되고 공격 속도 재료가 모일 때. 타릭과 조이가 함께 나오면 비치 팝으로 이어가기 쉽습니다.',
      early:
        '유나라를 뒷줄에 두고 타릭과 조이를 모으세요. 잭스를 일찍 확보하면 유나라와 기동타격대를 맞출 수 있습니다.',
      middle:
        '타릭을 계속 쓸 수 있으면 방어 아이템을 먼저 완성해 보세요. 애쉬를 확보하면 타릭·조이와 비치 팝 3을, 유나라와 기동타격대를 맞추는 배치를 고려하세요.',
      late: '애쉬가 2성이 되면 주력 딜러로 전환할지 판단하세요. 타릭이 충분히 강화됐으면 앞줄을 유지하고, 부족하면 먼저 완성한 탱커를 추가하세요.',
      pivot:
        '애쉬가 해금되지 않거나 한 장에 머물면 유나라에게 공격 속도 아이템을 유지하세요. 비치 팝 유닛이 충분하면 애쉬 없이 타릭·조이·레넥톤으로 3을 맞출 수도 있습니다.',
      items:
        '현재 공격 속도 딜러에 구인수의 격노검, 타릭이나 대체 탱커에 가고일 돌갑옷을 고려하세요.',
    },
  ] as const
).map((route) => ({ ...route, unlock: findSet19Unlock(route.id) }));
const stages = [
  { key: 'early', label: '초반 보드' },
  { key: 'middle', label: '전환 직후' },
  { key: 'late', label: '후반 보드 예시' },
] as const;
</script>

<template>
  <article class="comps">
    <nav aria-label="시즌19 가이드">
      <a href="/set19">시즌19 가이드</a>
      <a href="/set19/quick">첫 판 가이드</a>
    </nav>
    <h1>롤토체스 시즌19 덱 전환 가이드</h1>
    <p>먼저 완성한 2성과 보유 아이템을 보고 티버·애쉬 중 이어갈 경로를 고르세요.</p>
    <p class="small muted">
      Riot 시즌 공개 자료와 PBE를 참고한 연습용 예시입니다. 후반 보드와 애쉬 해금 조건은 정식 서버
      확인 전까지 바뀔 수 있습니다.
    </p>
    <nav aria-label="덱 전환 가이드 목차">
      <a v-for="route in routes" :key="route.id" :href="'#' + route.id">{{ route.title }}</a>
    </nav>
    <p class="small muted">배치도 기호 · ◆ 탱커 · ★ 주력 딜러 · ↔ 교체 자리 · ♫ 비치 팝 악기</p>
    <section v-for="route in routes" :id="route.id" :key="route.id" class="panel">
      <h2>{{ route.title }}</h2>
      <p><strong>이 경로를 고를 때</strong> · {{ route.pick }}</p>
      <ol class="stages">
        <li v-for="(stage, index) in stages" :key="stage.key">
          <h3>{{ stage.label }}</h3>
          <p>{{ route[stage.key] }}</p>
          <Set19Board
            :board="set19Boards[route.id][index]!"
            :label="route.title + ' · ' + stage.label"
          />
        </li>
      </ol>
      <dl>
        <dt>전환이 막혔을 때</dt>
        <dd>{{ route.pivot }}</dd>
        <dt>아이템 우선순위</dt>
        <dd>{{ route.items }}</dd>
        <template v-if="route.unlock">
          <dt>
            <a :href="'/set19/unlocks/' + route.unlock.slug">{{ route.unlock.name }} 해금 상세 →</a>
            · {{ route.unlock.status === 'official' ? 'Riot 공식 공개' : 'PBE 임시 정보' }}
          </dt>
          <dd>{{ route.unlock.condition }}</dd>
        </template>
      </dl>
    </section>
    <p class="small muted">
      티어리스트의 평균 등수와 TOP4 비율은 개별 챔피언을 사용한 최종 보드 기준입니다.
    </p>
    <nav aria-label="시즌19 챔피언 공략">
      <a v-for="guide in set19Champions" :key="guide.slug" :href="championGuidePath(guide)"
        >{{ guide.name }} 공략 →</a
      >
    </nav>
    <nav aria-label="시즌19 데이터와 계산기">
      <Set19MetaLink />
      <a href="/tools/item-calculator/set19">시즌19 PBE 아이템 조합</a>
    </nav>
    <p class="small muted">
      <a :href="SET19_RIOT_SOURCE">Riot 프리즘 투어 개요</a> ·
      <a href="https://senseos.gg/guides/tft/set-19-traits/">PBE 특성·유닛</a> ·
      <a href="https://tft.ninja/sets/19/units/ashe">PBE 애쉬 해금</a>
    </p>
  </article>
</template>

<style scoped>
.comps {
  max-width: 960px;
  margin: auto;
}
h1 {
  margin: 12px 0 8px;
  font-size: clamp(24px, 4vw, 38px);
}
h2,
h3 {
  margin: 0;
}
h3 {
  font-size: 1rem;
}
a {
  color: var(--mint);
  text-underline-offset: 3px;
}
a:hover {
  text-decoration: underline;
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}
nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
}
section {
  margin: 12px 0;
  scroll-margin-top: 90px;
}
.stages {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  padding: 0;
  list-style: none;
}
.stages li {
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
}
.stages p {
  margin: 6px 0 0;
}
dt {
  font-weight: 700;
  margin-top: 12px;
}
dd {
  margin: 4px 0 0;
}
@media (max-width: 820px) {
  .stages {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
