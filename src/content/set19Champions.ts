export const TWISTED_FATE_POKER = {
  title: '롤토체스 시즌19 트페 포카드: 보상 받는 법',
  shop: [3, 3, 3, 3, 1],
  balanceSource:
    'https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-1/#december-8th',
  balanceLabel: 'Riot 19.1 패치노트 · 12월 8일 밸런스 업데이트',
} as const;

export const set19Champions = [
  {
    slug: 'ashe',
    id: 'DA_Ashe19',
    name: '애쉬',
    cost: 2,
    trait: '비치 팝',
    intro: '유나라로 초반을 넘긴 뒤 애쉬가 강화되면 공격 속도 아이템을 옮기는 경로입니다.',
    items:
      '공격 속도 재료가 모이면 구인수의 격노검을 고려하세요. 애쉬가 한 장이면 강화된 유나라에게 아이템을 유지하세요.',
    position:
      '애쉬를 뒷줄에 두고 비치 팝 악기 옆 칸을 확보하세요. 타릭이 앞줄을 버티면 조이도 악기 옆에 배치할 수 있습니다.',
    board: 'ashe',
    unlock: 'ashe',
  },
  {
    slug: 'tibbers',
    id: 'DA_Tibbers19',
    name: '티버',
    cost: 3,
    trait: '아이오닉 스파크',
    intro: '아이템을 장착한 2성 애니로 해금하고 기존 탱커와 함께 앞줄을 보강하는 경로입니다.',
    items:
      '티버를 계속 앞줄에 쓸 때 가고일 돌갑옷을 고려하세요. 기존 2성 탱커가 이미 방어 아이템을 들었다면 먼저 둘을 함께 써 보세요.',
    position:
      '티버와 기존 탱커를 앞줄에 두고 애니를 뒷줄에 배치하세요. 럭스나 오로라를 추가해 아이오닉 스파크 5를 검토할 수 있습니다.',
    board: 'tibbers',
    unlock: 'tibbers',
  },
  {
    slug: 'annie',
    id: 'DA_Annie19',
    name: '애니',
    cost: 2,
    trait: '아이오닉 스파크',
    intro: '애니가 먼저 2성이 되고 마나·주문력 재료가 모였을 때 선택할 수 있는 초반 딜러입니다.',
    items:
      '마나 아이템이 필요하면 쇼진의 창을 고려하세요. 애니가 2성에 멀면 먼저 강화한 직스나 조이에게 주문력 아이템을 맡길 수 있습니다.',
    position:
      '애니는 뒷줄에 두고 먼저 완성한 2성 탱커로 보호하세요. 애니를 강화해 티버를 해금하면 기존 탱커 옆에 티버를 추가할 수 있습니다.',
    board: 'tibbers',
    unlock: null,
  },
  {
    slug: 'taric',
    id: 'DA_Taric19',
    name: '타릭',
    cost: 1,
    trait: '비치 팝',
    intro: '조이와 함께 초반 비치 팝 기물을 모으면서 유나라나 애쉬를 보호하는 앞줄 기물입니다.',
    items:
      '타릭이 먼저 강화되면 가고일 돌갑옷 같은 방어 아이템을 고려하세요. 타릭이 약할 때는 먼저 완성한 2성 탱커를 쓰세요.',
    position: '타릭은 앞줄에 두고, 비치 팝 악기는 뒷줄의 주력 딜러가 인접하도록 놓으세요.',
    board: 'ashe',
    unlock: null,
  },
  {
    slug: 'zoe',
    id: 'DA_Zoe19',
    name: '조이',
    cost: 1,
    trait: '비치 팝',
    intro:
      '애니가 늦게 잡히면 주문력 아이템을 임시로 맡길 수 있고, 애쉬 경로에서는 타릭과 함께 비치 팝을 맞추는 기물입니다.',
    items:
      '조이가 먼저 2성이 됐다면 쇼진의 창 같은 마나 아이템을 맡겨 초반 보드를 보강할 수 있습니다.',
    position:
      '조이는 뒷줄에 두세요. 비치 팝 3이 활성화되면 애쉬와 조이가 악기에 인접할 수 있는 배치를 고려하세요.',
    board: 'ashe',
    unlock: null,
  },
  {
    slug: 'twisted-fate',
    id: 'DA_TwistedFate19',
    name: '트위스티드 페이트',
    cost: 5,
    trait: '탱고',
    intro: '포카드가 뜨면 같은 코스트 4장을 상점에 남긴 채 플레이어 전투에 들어가세요.',
    board: null,
    unlock: null,
  },
] as const;

export type Set19ChampionGuide = (typeof set19Champions)[number];
export const championGuidePath = (guide: Set19ChampionGuide) => '/set19/champions/' + guide.slug;
