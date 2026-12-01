type BoardRole = 'tank' | 'carry' | 'flex' | 'instrument' | 'support';
export type BoardSlot = readonly [row: number, column: number, name: string, role: BoardRole];

export interface Set19Board {
  slots: readonly BoardSlot[];
  note: string;
}

export const set19Boards = {
  tibbers: [
    {
      slots: [
        [1, 4, '2성 탱커', 'flex'],
        [2, 5, '엘리스', 'support'],
        [4, 3, '애니', 'carry'],
        [4, 5, '유나라', 'support'],
      ],
      note: '먼저 완성한 2성 탱커에게 방어 아이템을 주고 애니를 뒷줄에 두세요.',
    },
    {
      slots: [
        [1, 3, '2성 탱커', 'flex'],
        [1, 5, '티버', 'tank'],
        [2, 5, '엘리스', 'support'],
        [4, 3, '애니', 'carry'],
        [4, 5, '유나라', 'support'],
      ],
      note: '티버를 투입해도 기존 탱커는 유지하세요. 애니 강화가 늦으면 먼저 2성이 된 직스나 조이가 주문력 아이템을 맡을 수 있습니다.',
    },
    {
      slots: [
        [1, 3, '2성 탱커', 'flex'],
        [1, 5, '티버', 'tank'],
        [2, 5, '엘리스', 'support'],
        [4, 2, '애니', 'carry'],
        [4, 4, '유나라', 'support'],
        [4, 6, '럭스', 'support'],
      ],
      note: '럭스 대신 오로라를 넣어 아이오닉 스파크 5를 맞출 수 있습니다. 먼저 강화한 쪽을 쓰세요.',
    },
  ],
  ashe: [
    {
      slots: [
        [1, 3, '잭스', 'support'],
        [1, 5, '타릭', 'tank'],
        [4, 3, '유나라', 'carry'],
        [4, 5, '조이', 'support'],
      ],
      note: '타릭이 약하면 먼저 완성한 2성 탱커를 투입하세요. 이 예시에서는 비치 팝 3이 아직 활성화되지 않습니다.',
    },
    {
      slots: [
        [1, 4, '타릭', 'tank'],
        [1, 6, '잭스', 'support'],
        [4, 2, '유나라', 'carry'],
        [4, 3, '악기', 'instrument'],
        [4, 4, '애쉬', 'support'],
        [4, 6, '조이', 'support'],
      ],
      note: '비치 팝 3이 활성화되면 악기를 유나라와 애쉬 사이에 배치해 둘을 인접시킬 수 있습니다. 공격 속도 아이템은 강화된 유나라에 유지하세요.',
    },
    {
      slots: [
        [1, 3, '타릭', 'tank'],
        [1, 5, '2성 탱커', 'flex'],
        [4, 2, '유나라', 'support'],
        [4, 3, '애쉬', 'carry'],
        [4, 4, '악기', 'instrument'],
        [4, 5, '조이', 'support'],
      ],
      note: '애쉬가 2성이 되면 악기에 애쉬와 조이를 인접시키는 배치를 고려하세요. 애쉬가 안 나오면 유나라를 주력으로 유지하고 레넥톤으로 비치 팝 3을 맞출 수 있습니다.',
    },
  ],
} satisfies Record<'tibbers' | 'ashe', readonly [Set19Board, Set19Board, Set19Board]>;
