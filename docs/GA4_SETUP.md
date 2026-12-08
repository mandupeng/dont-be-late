# Google Analytics 4 (GA4) 설정 가이드

최소한의 코드([analytics.ts](../apps/web/src/lib/analytics.ts))만으로 GA4 홈페이지(실시간 개요, 수익, 페이지별 조회수, 핵심 전환)에서 모든 지표를 바로 확인할 수 있도록 표준 GA4 이벤트를 연동했습니다.

## 1. 1분 연결 방법
1. [Google Analytics](https://analytics.google.com/)에서 GA4 속성을 만들고 **웹 스트림 측정 ID(`G-XXXXXXXXXX`)**를 복사합니다.
2. `apps/web/.env` 파일을 만들고 아래 한 줄을 넣습니다.
   ```env
   VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```
   *(GitHub Pages 자동 배포 시에는 GitHub Repository Secrets에 `VITE_GA_MEASUREMENT_ID`를 등록하면 됩니다.)*
3. 빌드 후 배포하면 GA4 홈페이지에서 즉시 집계가 시작됩니다.

## 2. GA4 홈페이지에 바로 뜨는 표준 이벤트 목록
| 사용자 행동 | GA4 이벤트명 | GA4 확인 위치 |
| :--- | :--- | :--- |
| 페이지 이동 (`/`, `/pricing`, `/enterprise`, `/app`) | `page_view` | 보고서 → 참여도 → 페이지 및 화면 |
| Google 로그인 | `login` (`method: 'google'`) | 보고서 → 참여도 → 이벤트 |
| 구독 결제 완료 | `purchase` (`currency`, `value`, `items`) | **GA4 홈 → 수익 / 수익 창출** |
| 친구 쿠폰 발급 / 리딤 | `share`, `redeem_gift` | 보고서 → 참여도 → 이벤트 |
| 앱 모드 전환 (`game`, `taxi`, `enterprise`) | `select_content` | 보고서 → 참여도 → 이벤트 |
| 기업 증빙 PDF 인쇄/다운로드 | `file_download` | **GA4 향상된 측정 / 이벤트** |
