<script setup lang="ts">
import { findSet19Unlock, SET19_RIOT_SOURCE } from '../content/set19';
import { COMPONENTS, RECIPES } from '../data/itemRecipes';

const boards = [
  {
    title: '애니 · 주문력 시작',
    start:
      '애니·엘리스·유나라로 아이오닉 스파크를 맞추고, 추가 자리는 먼저 2성이 된 앞줄로 채우세요.',
    items:
      '애니가 여러 장 나오면 쇼진의 창을 애니에게, 방어 재료가 먼저 모이면 가고일 돌갑옷을 앞줄에 주세요.',
    next: '애니 2성과 아이템이 갖춰지면 티버를 해금해 앞줄을 보강하세요. 애니가 잘 안 나오면 직스나 조이에게 주문력 아이템을 맡기고, 가진 2성 중심으로 운영하세요.',
    unlock: findSet19Unlock('tibbers')!,
  },
  {
    title: '유나라 · 공격 속도 시작',
    start:
      '유나라를 뒷줄 딜러로 두고 타릭·조이를 모으세요. 앞줄이 약하면 2성 탱커를 먼저 투입하세요.',
    items:
      '곡궁과 쓸데없이 큰 지팡이가 모이면 유나라에게 구인수의 격노검을 주세요. 타릭 방어 아이템은 앞줄 유지와 애쉬 해금 준비에 함께 쓸 수 있습니다.',
    next: '애쉬를 해금했다면 타릭·조이와 비치 팝을, 유나라와 기동타격대를 함께 맞출 수 있습니다. 애쉬가 2성이 돼 주력으로 바꿀 때는 유나라의 공격 속도 아이템을 넘기는 것도 고려하세요. 해금 전에는 잭스로 유나라의 기동타격대를 맞출 수 있습니다.',
    unlock: findSet19Unlock('ashe')!,
  },
];
const recipeIds = [
  'TFT_Item_SpearOfShojin',
  'TFT_Item_GuinsoosRageblade',
  'TFT_Item_GargoyleStoneplate',
];
const recipes = recipeIds.map((id) => RECIPES.find((recipe) => recipe.id === id)!);
</script>

<template>
  <article class="quick">
    <a href="/set19">← 시즌19 가이드</a>
    <h1>롤토체스 시즌19 첫 판 가이드</h1>
    <p>먼저 잡힌 유닛과 아이템으로 초반 보드를 만들고, 해금할 수 있는 챔피언을 확인하세요.</p>
    <p class="small muted">
      2026.11.30 확인 · 프리즘 투어 공식 개요와 PBE 데이터 기준. 조합은 연습용 예시이며, 정식
      서버에서 조건과 조합식이 바뀔 수 있습니다.
    </p>
    <nav aria-label="첫 판 가이드 목차">
      <a href="#round-plan">운영 순서</a><a href="#starter-boards">초반 조합과 해금</a
      ><a href="#starter-items">아이템 조합</a>
    </nav>

    <section id="round-plan" class="panel">
      <h2>스테이지별 운영</h2>
      <ol class="steps">
        <li>
          <strong>2스테이지 · 보드부터 만들기</strong>
          <p>
            상점에서 짝이 잡힌 저코스트 유닛을 모으고, 먼저 완성한 2성을 배치하세요. 앞줄이 빨리
            무너지면 딜러 아이템보다 방어 아이템을 먼저 완성하는 편이 낫습니다.
          </p>
        </li>
        <li>
          <strong>3스테이지 · 레벨업과 리롤 고르기</strong>
          <p>
            체력이 여유롭고 넣을 유닛이 벤치에 있으면 레벨업을 준비하세요. 연패로 체력이 빠지고
            2성에 가까운 유닛이 여러 명이면 상점을 조금 돌려 보드를 보강하세요.
          </p>
        </li>
        <li>
          <strong>4스테이지 이후 · 딜러와 앞줄 보강</strong>
          <p>
            해금으로 나온 챔피언이 현재 보드를 강화할 때 투입하세요. 아이템을 옮기려면 제거기가
            있는지 먼저 확인하고, 기존 장착 유닛을 팔 경우 빠지는 특성과 2성 전력도 함께 보세요.
          </p>
        </li>
      </ol>
      <a href="/tools/economy-calculator">골드·레벨업 계산기 →</a>
    </section>

    <section id="starter-boards">
      <h2>초반 조합과 해금 체크</h2>
      <div class="boards">
        <article v-for="board in boards" :key="board.title" class="panel">
          <h3>{{ board.title }}</h3>
          <dl>
            <dt>첫 보드</dt>
            <dd>{{ board.start }}</dd>
            <dt>아이템 장착</dt>
            <dd>{{ board.items }}</dd>
            <dt>다음 선택</dt>
            <dd>{{ board.next }}</dd>
          </dl>
          <p class="unlock-note">
            <strong>{{ board.unlock.name }} 해금</strong> ·
            {{ board.unlock.status === 'official' ? '공식 공개' : 'PBE 임시 정보' }}<br />{{
              board.unlock.condition
            }}
          </p>
          <a :href="'/set19/unlocks/' + board.unlock.slug">{{ board.unlock.name }} 해금 상세 →</a>
        </article>
      </div>
    </section>

    <section id="starter-items" class="panel">
      <h2>처음 만들기 좋은 아이템</h2>
      <ul class="items">
        <li v-for="recipe in recipes" :key="recipe.id">
          <strong>{{ recipe.name }}</strong
          ><span>{{ recipe.parts.map((part) => COMPONENTS[part]?.name).join(' + ') }}</span>
        </li>
      </ul>
      <p class="small muted">
        위 조합은 시즌19 PBE에서 확인했습니다. 계산기에 표시되는 적용 세트는 계산기 화면에서
        확인하세요.
      </p>
      <a href="/tools/item-calculator">보유 재료로 아이템 계산하기 →</a>
    </section>

    <nav aria-label="시즌19 관련 기능">
      <a href="/set19/unlocks">전체 해금 도감 →</a>
      <a href="/tier-list">메타 티어리스트 →</a>
    </nav>
    <p class="small muted">
      출처 · <a :href="SET19_RIOT_SOURCE">Riot 공식 개요</a> ·
      <a href="https://senseos.gg/guides/tft/set-19-traits/">PBE 특성·유닛</a> ·
      <a href="https://tft.ninja/sets/19/units/ashe">PBE 애쉬 해금</a> ·
      <a href="https://tft.tools/info/items">PBE 아이템</a>
    </p>
  </article>
</template>

<style scoped>
.quick {
  max-width: 960px;
  margin: auto;
}
h1 {
  margin: 12px 0 8px;
  font-size: clamp(24px, 4vw, 38px);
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
  margin: 12px 0 16px;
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
  scroll-margin-top: 90px;
}
.steps {
  padding-left: 22px;
}
.steps p {
  margin: 3px 0 12px;
}
.boards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 12px;
}
h3 {
  margin: 0 0 12px;
  font-size: 17px;
}
dt {
  font-weight: 700;
  margin-top: 8px;
}
dd {
  margin: 3px 0 0;
  line-height: 1.6;
}
.unlock-note {
  padding: 9px;
  border-left: 2px solid var(--mint);
  background: #172a30;
  font-size: 13px;
}
.items {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
}
.items li {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
}
.items span {
  color: var(--muted);
}
</style>
