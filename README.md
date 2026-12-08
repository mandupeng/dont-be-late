# Don't Be Late ⏱️

> **"우리 앱을 쓰면 늦지 않는다." (Never be late again.)**

ADHD를 가진 개인, 지각하는 친구에게 선물하고 싶은 지인, 그리고 직원의 시간 관리와 업무 능률을 높이고 싶은 기업(Enterprise)을 위한 타임 매니지먼트 플랫폼입니다.

## 주요 기능

1. **Apple 감성 랜딩 페이지**: 훅(Hook) 중심의 카피, 스크롤 리빌 애니메이션, 다크/라이트 모드, 다국어(한국어/영어/일본어) 지원.
2. **Pricing & 친구 쿠폰 (Friend Gift Pass)**:
   - 개인용 구독 (1개월 / 3개월 / 1년)
   - 지각하는 친구에게 선물하는 **친구 쿠폰 코드 발급 및 리딤(Redeem)**
   - 글로벌 다통화(KRW, USD, JPY) 결제 연동 구조
3. **Enterprise B2B 페이지 & 증빙 자료 다운로드**:
   - 게이미피케이션 대신 **Time Focus & 업무 능률** 중심의 기업용 소개
   - **회사 제출용 영수증/이용 확인서 PDF(인쇄) 다운로드**
4. **핵심 3가지 실행 모드 (Web App MVP)**:
   - **게임 모드 (Game Mode)**: 쿠킹마마 스타일의 단계별 스테이지 클리어 & 뱃지 획득
   - **고스트 택시 모드 (Ghost Taxi / Leave the House)**: 집 환경 변수(엘리베이터, 역 도보 시간) + 초행길 버퍼를 반영한 정확한 출발 시각 계산 및 가상 택시 도착 카운트다운/인증
   - **엔터프라이즈 모드 (Enterprise Mode)**: 가장 가까운 회의까지 남은 시간 자동 타이머 + One-Thing Focus (딱 한 가지 할 일)

## 문서

- [제품 기획서 (PRD)](./docs/PRD.md)
- [시스템 아키텍처 (Architecture)](./docs/ARCHITECTURE.md)
- [REST API 명세서 (API Spec)](./docs/API_SPEC.md)

## 실행 방법

```bash
# 1. 의존성 설치
npm --prefix apps/api install
npm --prefix apps/web install

# 2. 백엔드 API 실행 (http://localhost:4000)
npm run dev:api

# 3. 프론트엔드 웹 실행 (http://localhost:5173)
npm run dev:web
```

## 기술 스택

- **Frontend**: React 19, TypeScript, Vite, Chakra UI v3, Zustand, TanStack Query, React Router v7, i18next, Framer Motion
- **Backend**: Node.js, TypeScript, Express, SQLite (`better-sqlite3`), JWT
