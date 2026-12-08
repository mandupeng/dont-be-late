# Don't Be Late — System Architecture & Tech Stack

## 1. 기술 스택 선정 이유

사용자 요구사항(웹/앱 확장성, Chakra UI, React + TypeScript, Google 소셜 로그인, 글로벌 결제, 다국어, 모던 상태 관리)과 향후 React Native 확장을 고려하여 다음과 같이 설계합니다.

### Frontend (`apps/web`)
- **Framework:** React 19 + TypeScript + Vite
- **Design System:** **Chakra UI v3** (`@chakra-ui/react`) — Tailwind 배제, 일관된 디자인 토큰과 다크/라이트 모드, 접근성 확보.
- **State Management:** **Zustand** (가볍고 보일러플레이트가 적으며, 추후 React Native에서도 동일한 스토어 로직 재사용 가능) + **TanStack Query** (서버 상태 캐싱).
- **Routing:** React Router v7
- **i18n (다국어):** `i18next` + `react-i18next` (한국어 `ko`, 영어 `en`, 일본어 `ja` 기본 탑재).
- **Animations:** CSS Scroll/Reveal + `framer-motion` (Apple 스타일의 부드러운 Spring & Parallax 인터랙션).
- **Icons:** `lucide-react`

### Backend (`apps/api`)
- **Runtime & Framework:** Node.js + TypeScript + Express
- **Database:** SQLite (`better-sqlite3` — 별도 DB 설치 없이 즉시 실행 가능, 프로덕션에서는 PostgreSQL + Prisma로 손쉽게 전환 가능한 Repository 패턴).
- **Authentication:** Google OAuth 2.0 + JWT (실제 Google Client ID 연동 및 로컬 데모용 원클릭 테스트 로그인 병행).
- **Payments:** Stripe Checkout Session 연동 구조 (글로벌 다통화 USD/KRW/JPY + 기프트 쿠폰 코드 생성/검증 API).
- **Enterprise Proof:** 회사 제출용 영수증/이용 확인서 데이터 및 인쇄/PDF 출력 전용 엔드포인트.

---

## 2. 디렉토리 구조

```text
dont-be-late/
├── docs/
│   ├── PRD.md                  # 제품 기획서 및 투자 전략
│   ├── ARCHITECTURE.md         # 기술 스택 및 시스템 아키텍처
│   └── API_SPEC.md             # REST API 명세서
├── apps/
│   ├── web/                    # React + TypeScript + Chakra UI 프론트엔드
│   │   ├── src/
│   │   │   ├── app/            # Router, Providers (Chakra, Query, i18n)
│   │   │   ├── components/     # 공통 UI, Navbar, Footer, AuthModal
│   │   │   ├── features/
│   │   │   │   ├── landing/    # Apple 스타일 홈페이지
│   │   │   │   ├── pricing/    # 구독 플랜 & 친구 쿠폰 선물하기
│   │   │   │   ├── enterprise/ # B2B 전용 페이지 & 증빙 PDF 다운로드
│   │   │   │   └── modes/      # 게임 모드, 고스트 택시 모드, 엔터프라이즈 타이머
│   │   │   ├── i18n/           # 다국어 리소스 (ko, en, ja)
│   │   │   ├── stores/         # Zustand 스토어 (auth, timer, profile)
│   │   │   └── lib/            # API 클라이언트, 결제/날짜 유틸
│   │   └── package.json
│   └── api/                    # Node.js + TypeScript + Express + SQLite 백엔드
│       ├── src/
│       │   ├── db/             # SQLite 스키마 및 초기화
│       │   ├── routes/         # auth, plans, gifts, schedules, enterprise
│       │   └── index.ts
│       └── package.json
└── package.json                # Workspace 루트 스크립트
```
