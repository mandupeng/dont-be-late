# Don't Be Late — REST API Specification

Base URL: `http://localhost:4000/api`

## 1. Health & Meta
- `GET /health` — 서버 및 DB 상태 확인

## 2. Auth (Google OAuth + JWT)
- `POST /auth/google` — Google ID Token 검증 또는 데모 로그인 후 JWT 발급
- `GET /auth/me` — 현재 로그인한 사용자 정보 및 구독 상태 조회

## 3. Pricing, Subscriptions & Friend Gift Coupons
- `GET /plans` — 개인용(1/3/12개월), 친구 쿠폰, 엔터프라이즈 요금제 목록 (통화별 가격 포함)
- `POST /checkout/session` — 글로벌 결제 세션 생성 (Stripe 연동 또는 데모 즉시 결제)
- `POST /gifts/create` — 친구 쿠폰(1/3/12개월 이용권) 생성 및 고유 선물 코드(`DBL-XXXX-XXXX`) 발급
- `POST /gifts/redeem` — 선물 코드 등록 및 계정 구독 활성화

## 4. Departure & App Modes
- `GET /profile/home-vars` — 집 기본 변수(엘리베이터 유무, 역까지 도보 시간, 준비 버퍼) 조회
- `PUT /profile/home-vars` — 집 기본 변수 저장
- `GET /schedules` — 사용자의 외출/약속 및 게임 스테이지 기록 조회
- `POST /schedules` — 새 약속 생성 (목적지, 초행길 여부, 도착 시각 → 권장 출발 시각 자동 계산)
- `PATCH /schedules/:id/stage` — 게임 모드 스테이지 클리어 및 뱃지 획득 기록

## 5. Enterprise & Proof Download
- `GET /enterprise/meetings` — 다가오는 회의 목록 및 One-Thing Focus 작업 조회
- `POST /enterprise/meetings` — 회의 및 One-Thing Focus 할 일 등록
- `GET /enterprise/receipt/:paymentId` — 회사 제출용 영수증/이용 확인서 JSON 및 인쇄용 데이터 조회
