# Don't Be Late — 출시 전 법률 점검표 (VibeLegal Audit)

> **기준일:** 2026-12-09 (REBORN LABS `/vibelegal` 7대 항목 기반)
> **주의:** 본 문서는 코드 기반 사전 점검표이며 법률 자문이 아닙니다.

| # | 항목 | 초기 상태 | 조치 결과 | 근거 파일 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **가입 시 나이 확인** | 위험 (확인 없음) | **조치 완료** — 로그인/가입 모달에 만 14세 이상(미국 13세 이상) 확인 필수 체크박스 추가 | `apps/web/src/components/AuthDialog.tsx` |
| 2 | **외부 글꼴 CDN 직접 로드** | 위험 (`cdn.jsdelivr.net` 로드) | **조치 완료** — 외부 CDN `<link>` 제거, 로컬 시스템 폰트 스택(`Apple SD Gothic Neo`, `sans-serif`) 사용 | `apps/web/index.html` |
| 3 | **분석 도구·세션 녹화** | 주의 (GA4 즉시 로드) | **조치 완료** — 세션 녹화 미사용 + 사용자 동의 배너(`CookieConsentBanner`) 승인 시에만 GA4 초기화 | `apps/web/src/lib/analytics.ts`, `apps/web/src/components/CookieConsentBanner.tsx` |
| 4 | **출시/마케팅 메일 요건** | 해당 없음 | 현재 이메일 발송 기능 없음 (추후 도입 시 제목 `(광고)` 표시, 수신 거부, 사업자 주소 필수) | — |
| 5 | **결제 버튼 옆 자동갱신 조건** | 위험 (고지 없음) | **조치 완료** — 개인·기업 결제 버튼 바로 아래에 갱신 주기, 자동 청구 및 해지 안내 문구 명시 | `apps/web/src/features/pricing/PricingPage.tsx`, `apps/web/src/features/enterprise/EnterprisePage.tsx` |
| 6 | **업로드 기능과 저작권 창구** | 해당 없음 | 현재 사용자 파일/이미지 업로드 없음 (향후 현관문 사진 업로드 추가 시 DMCA/저작권 신고 창구 필수) | — |
| 7 | **개인정보 처리방침 & 동의 분리** | 위험 (페이지·동의 분리 없음) | **조치 완료** — `/privacy` 개인정보 처리방침, `/terms` 이용약관 페이지 및 푸터 링크 추가, 필수/마케팅 선택 동의 분리 | `apps/web/src/features/legal/PrivacyPage.tsx`, `apps/web/src/features/legal/TermsPage.tsx` |
