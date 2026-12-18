# Don't Be Late — 프로덕션 출시 가이드 (Google OAuth + Stripe + 배포)

이 문서는 데모 코드를 제거하고 실제 서비스(실결제 · 실로그인)를 시장에 즉시 내놓기 위한 최종 체크리스트입니다.

## 1. 백엔드 API 배포 (`apps/api`)
[Dockerfile](../apps/api/Dockerfile)이 준비되어 있어 **Render / Railway / Fly.io** 어디서든 5분 안에 배포됩니다.

필수 환경 변수 (`apps/api/.env.example` 참고):
- `JWT_SECRET`: 32자 이상 랜덤 시크릿
- `GOOGLE_CLIENT_ID`: Google Cloud Console OAuth 2.0 Web Client ID
- `STRIPE_SECRET_KEY`: Stripe Dashboard의 `sk_live_...` (또는 테스트 시 `sk_test_...`)
- `STRIPE_WEBHOOK_SECRET`: Stripe Webhook의 `whsec_...` (엔드포인트: `https://<API_DOMAIN>/api/webhooks/stripe`, 이벤트: `checkout.session.completed`)
- `WEB_ORIGIN`: `https://mandupeng.github.io` (또는 커스텀 도메인)

## 2. 프론트엔드 환경 변수 (`apps/web`)
GitHub Actions 또는 로컬 빌드 시 아래 3개 변수를 설정합니다.
- `VITE_API_URL`: 배포된 백엔드 URL (예: `https://api.dontbelate.app/api`)
- `VITE_GOOGLE_CLIENT_ID`: Google OAuth Web Client ID (Google Cloud Console에서 승인된 자바스크립트 원본에 프론트엔드 도메인 추가)
- `VITE_GA_MEASUREMENT_ID`: GA4 측정 ID (`G-XXXXXXXXXX`)

## 3. 언어 → 통화 자동 매핑 표
| 선택 언어 | 자동 적용 통화 |
| :--- | :--- |
| `ko` (한국어) | `KRW` (₩) |
| `ja` (日本語) | `JPY` (¥) |
| `zh-CN` (简体中文) | `CNY` (¥) |
| `zh-TW` (繁體中文) | `TWD` (NT$) |
| `es` / `fr` / `de` | `EUR` (€) |
| `pt` (Português) | `BRL` (R$) |
| `en` / `ar` | `USD` ($) |
