// LCK-STOVE-1: manually curated snapshot, checked 2026-12-05 KST.
// Factual names/statuses cross-checked from the sources below; no scraped prose or images.
export const LCK_BASE = '/esports/lck/2027';
export const LCK_STOVE_PATH = LCK_BASE + '/stove-league';
export const LCK_CHECKED = '2026-12-05';
export const POSITIONS = ['탑', '정글', '미드', '원딜', '서포터'] as const;
export type Status = 'signed' | 'renewed' | 'contract' | 'pending';
export type ReportLevel = 'reported' | 'rumor';
export interface Report { player: string; level: ReportLevel; url: string }
export interface Slot { player: string | null; status: Status; report?: Report; extra?: string }
export interface Team { slug: string; code: string; name: string; accent: string; slots: Slot[]; note: string; sources?: {label: string; url: string}[] }
export const ROSTER_ANNOUNCEMENTS = {
  drx: 'https://x.com/DRX_LCK/status/2128801531638305255',
  quantum: 'https://x.com/BNKFEARXLoL/status/2128398838839034300',
  lucid: 'https://x.com/DplusKia/status/2128413941927989573',
};

export const SOURCES = [
  { label: 'LoL 스토브 · 공식 발표 취합 (11/26 12:12 KST)', url: 'https://lol-stove.ps-esports.kr/lck' },
  { label: 'JJANG.GG · 계약 및 로스터 현황 (11/26 12:41 KST)', url: 'https://jjang.gg/stove-league' },
  { label: 'Sheep Esports · 이적 보도 및 전망', url: 'https://www.sheepesports.com/kr/all/transfers/lck' },
];
const signed = (player: string, extra?: string): Slot => ({ player, status: 'signed', extra });
const renewed = (player: string, extra?: string): Slot => ({ player, status: 'renewed', extra });
const contract = (player: string, extra?: string, report?: Report): Slot => ({ player, status: 'contract', extra, report });
export const STATUS_LABEL: Record<Status, string> = { signed: '영입 발표', renewed: '재계약 발표', contract: '계약 유지', pending: '발표 대기' };
export const TEAMS: Team[] = [
  { slug: 't1', code: 'T1', name: 'T1', accent: '#eb5265',
    slots: [signed('Zeus', '2029년까지 계약'), contract('Oner', '2028년까지 계약'), contract('Faker', '2029년까지 계약'), contract('Peyz', '2028년까지 계약'), contract('Keria', '2029년까지 계약')],
    note: '11월 25일 제우스의 복귀가 공식 발표됐습니다. 2029년까지 3년 계약으로 합류해 다섯 포지션의 구성이 확인됐습니다.', sources: [{label:'연합뉴스 · 11/25 제우스 복귀 발표',url:'https://www.yna.co.kr/amp/view/AKR20261125176800017'}] },
  { slug: 'geng', code: 'GEN', name: '젠지', accent: '#c8aa61',
    slots: [signed('Siwoo'), signed('Sharvel'), contract('Chovy', '2027년까지 계약'), contract('Ruler', '2027년까지 계약'), signed('Cloud')],
    note: '11월 24일 듀로와 결별하고 시우·샤벨·클라우드 영입을 공식 발표했습니다. 쵸비와 룰러를 유지해 다섯 포지션이 확인됐습니다.', sources: [{label:'국민일보 · 11/24 젠지 신규 3인 영입',url:'https://www.kmib.co.kr/article/20261124502119'}] },
  { slug: 'hle', code: 'HLE', name: '한화생명e스포츠', accent: '#ff914d',
    slots: [signed('Kiin'), signed('Canyon'), contract('Zeka', '2027년까지 계약'), contract('Gumayusi', '2027년까지 계약'), signed('Career')],
    note: '11월 26일 기인, 28일 커리어 영입 발표로 다섯 포지션의 구성이 확인됐습니다.',
    sources: [
      {label:'한화생명 공식 X · 11/26 기인 영입',url:'https://x.com/HLEofficial/status/2125877587075588343'},
      {label:'한화생명 공식 X · 11/28 커리어 영입',url:'https://x.com/HLEofficial/status/2126588934419583250'},
    ] },
  { slug: 'dk', code: 'DK', name: '디플러스 기아', accent: '#60d4c7',
    slots: [signed('Doran'), signed('Kanavi'), renewed('ShowMaker'), renewed('Smash'), signed('Delight')],
    note: '11월 23일 딜라이트 영입 발표로 다섯 포지션의 구성원이 모두 확인됐습니다. 12월 3일 루시드와의 결별을 발표했습니다.',
    sources: [{ label: '디플러스 기아 공식 X · 12/3 루시드 결별', url: ROSTER_ANNOUNCEMENTS.lucid }, { label: '엑스포츠뉴스 · 11/23 로스터 발표 보도', url: 'https://www.xportsnews.com/article/2222289' }, { label: '인벤 · 11/20 도란·카나비 영입', url: 'https://www.inven.co.kr/webzine/news/?news=323666&site=yugioh' }] },
  { slug: 'kt', code: 'KT', name: 'kt 롤스터', accent: '#f16f75',
    slots: [renewed('PerfecT'), signed('Raptor'), renewed('Bdd'), signed('Taeyoon'), signed('Kellin')],
    note: '11월 25일 태윤 영입 발표로 다섯 포지션의 구성이 확인됐습니다. 퍼펙트·비디디 재계약과 랩터·켈린 영입에 이어 원딜까지 채웠습니다.' },
  { slug: 'ns', code: 'NS', name: '농심 레드포스', accent: '#ef6574',
    slots: [renewed('Kingen'), signed('Pyosik'), renewed('Calix'), signed('Deft'), signed('Andil')],
    note: '킹겐·칼릭스 재계약에 표식·데프트·안딜 영입을 더했습니다. 기존 선수들의 추가 거취와 실제 선발 여부는 별도로 확인해야 합니다.',
    sources: [{ label: 'Sheep Esports · 표식·안딜 영입 발표 보도', url: 'https://www.sheepesports.com/us/articles/andil-and-pyosik-join-nongshimredforce-for-the-2027-lck-season/en' }] },
  { slug: 'bfx', code: 'BFX', name: 'BNK 피어엑스', accent: '#eccb56',
    slots: [signed('Thanatos', '2028년까지 계약'), signed('Vincenzo'), renewed('VicLa'), signed('Noah'), signed('Quantum', '2027년까지 계약 · 1군 합류')],
    note: '11월 25일 타나토스의 2028년까지 계약이 공식 발표됐습니다. 12월 3일 퀀텀의 1군 합류를 발표하며 다섯 포지션이 모두 확인됐습니다.',
    sources: [{ label: 'BNK 피어엑스 공식 X · 12/3 퀀텀 1군 합류', url: ROSTER_ANNOUNCEMENTS.quantum }] },
  { slug: 'dns', code: 'DNS', name: 'DN 수퍼스', accent: '#78a5f4',
    slots: [renewed('DuDu'), signed('Cuzz'), signed('Ucal'), contract('deokdam', '2027년까지 계약'), signed('Bluffing')],
    note: '두두와 덕담을 유지하고 커즈·유칼·블러핑을 영입해 다섯 자리가 확인됐습니다.' },
  { slug: 'bro', code: 'BRO', name: '한진 브리온', accent: '#59c99d',
    slots: [renewed('Casting'), renewed('GIDEON'), renewed('Roamer', 'SeTab도 영입 발표 · 선발 경쟁'), renewed('Teddy'), renewed('Namgung')],
    note: '기존 다섯 선수와 재계약했고 세탭도 영입했습니다. 미드에 복수의 선수가 있어 실제 선발은 대회 로스터를 확인해야 합니다.' },
  { slug: 'krx', code: 'KRX', name: '키움 DRX', accent: '#698ffa',
    slots: [signed('Haetae'), signed('Lucid'), signed('Scout'), signed('Viper'), signed('Duro')],
    note: '12월 4일 해태·루시드·스카웃·바이퍼·듀로로 구성된 2027시즌 로스터를 공개했습니다.',
    sources: [{ label: '키움 DRX 공식 X · 12/4 로스터 공개', url: ROSTER_ANNOUNCEMENTS.drx }, { label: 'PS Esports · 로스터 발표 보도', url: 'https://ps-esports.kr/en/article/rKY2EEhW' }] },
];
export const teamPath = (team: Team) => LCK_BASE + '/' + team.slug;
export const countConfirmed = (team: Team) => team.slots.filter(s => s.player !== null && s.status !== 'pending').length;
export const rosterSummary = () => ({
  teams: TEAMS.length,
  confirmed: TEAMS.reduce((sum, t) => sum + countConfirmed(t), 0),
  total: TEAMS.reduce((sum, t) => sum + t.slots.length, 0),
  complete: TEAMS.filter(t => countConfirmed(t) === POSITIONS.length).length,
});
export function findTeam(path: string): Team | undefined { return TEAMS.find(t => teamPath(t) === path); }
