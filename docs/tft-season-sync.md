# TFT-SET19-SYNC-1 운영 절차

이 패치는 기존 18.7 집계 및 계산기, 원본 경기 보관 정책을 변경하지 않습니다. 추가 SQL 없음.

## 출시 당일
1. 한국 라이브 서버 점검 종료를 직접 확인합니다. PBE는 제외합니다.
2. Sync TFT patch calendar 및 Collect TFT meta를 실행합니다. 신규 세트 완전 수집 경기 3개 이상 필요합니다.
3. Actions > TFT Season Update > Run workflow (main): target_set=19, target_patch=19.1, static_version=latest (또는 Riot Data Dragon의 세 자리 CDN 버전), kr_live_confirmed=true, check_only=true.
4. 성공하면 같은 입력으로 check_only=false 실행합니다. 최신 공식 Riot 패치 기사, 기사 발행 이후 48시간 이내의 한국 랭크 완전 수집 경기 3개, 한국어 대상 세트 카탈로그 최소 커버리지를 확인합니다. 확인 실패 시 게시하지 않습니다. 패치 번호 미확인 경기라도 세트 출시 증거로만 사용하며 집계 패치를 확정하지 않습니다.
5. 테스트와 빌드 통과 시 카탈로그 및 출시 상태 manifest만 main에 커밋합니다. 동시에 다른 main 커밋이 발생하면 push가 실패할 수 있으므로 최신 main으로 재실행합니다.
6. Cloudflare Pages가 해당 커밋을 배포했는지 확인합니다. 필요시 수동 배포 또는 GitHub Actions secret TFT_PAGES_DEPLOY_HOOK(Cloudflare Pages deploy hook) 설정. 기존 프로젝트 자동 배포 설정은 수정하지 않습니다.
7. /set19, /set19/readiness, /meta, /tier-list에서 확인합니다. 집계 표본이 부족하면 기존 참고/대기 표시 유지.

## 수동 확인이 필요한 항목
리롤 상점 확률, 실제 기물 풀, XP/골드, 아이템 조합, 해금 조건은 카탈로그에서 추정하지 않습니다. 별도 출시 데이터 QA 후 업데이트합니다. 기존 시즌18 계산기 표시 및 PBE 안내 유지. Riot Data Dragon CDN 버전과 TFT 게임 패치는 다를 수 있습니다. latest는 최근 CDN 버전 중 한국어 파일 내부 패치가 대상 TFT 패치와 일치하는 버전을 선택합니다. 재현이 필요하면 선택된 세 자리 CDN 버전을 사용합니다. 등록 아이콘 경로 검증은 HTTP 이미지 검증과 다릅니다.

## 롤백
시즌 갱신 커밋을 revert하고 Cloudflare Pages를 재배포합니다. 이 Workflow는 Supabase 읽기 전용이며 패치/집계 상태 및 원본 데이터를 변경하지 않습니다. 다음 세트는 목표 숫자를 바꿔 재사용 가능하지만 해당 세트의 콘텐츠/SEO는 별도 검증 및 구현합니다.

19.1의 한국어 카탈로그는 Riot CDN 버전 `16.23.1`에서 확인했습니다. 게시 후 운영 점검 화면의 카탈로그 버전과 챔피언 수를 확인합니다.
