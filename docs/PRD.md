# Don't Be Late — Product Requirements & Investor Strategy (PRD)

> **One-liner:** "우리 앱을 쓰면 늦지 않는다." (Never be late again.)
> **Target:** ADHD를 가진 개인, 지각하는 친구를 둔 지인(선물 시장), 그리고 직원의 시간 관리와 업무 능률을 높이고 싶은 기업(Enterprise B2B).

---

## 1. 어디서부터 시작할 것인가? (실행 로드맵)

투자자 유치 및 초기 시장 검증을 위해 **제품 전체를 한 번에 완벽히 만들기보다**, 다음 순서로 단계적 출시를 진행합니다.

### Phase 1: 투자자 유치 및 유료 전환 검증 (Web Landing + Pricing + Enterprise)
1. **Apple 감성의 고전환 랜딩 페이지 (Homepage)**
   - 장황한 설명 대신 **강력한 훅(Hook)과 비주얼**, 매끄러운 스크롤 애니메이션, 타이포그래피 중심의 애플 스타일 UI.
2. **Pricing 페이지 & 글로벌 결제 / 친구 쿠폰(선물하기)**
   - **개인용(Personal):** 1개월 / 3개월 / 1년 구독권.
   - **친구 쿠폰(Friend Gift Pass):** "지각하는 친구가 문제!" — 지각하지 않는 사람이 만성 지각자인 친구에게 생일 선물/응원 선물로 1·3·12개월 이용권을 구매해 선물.
   - **글로벌 결제:** Stripe / Global Payment 연동 구조 (다국어 & 다통화 지원: KRW, USD, JPY).
3. **Enterprise 전용 페이지 & 증빙 자료 다운로드**
   - B2B 의사결정자(HR, 팀 리더)를 위한 별도 페이지.
   - 게이미피케이션 요소를 줄이고 **Time Focus & 업무 능률 향상**에 초점.
   - 직원이 회사에 복지/업무 툴 비용을 청구할 수 있도록 **회사 제출용 증빙 자료(영수증/이용 확인서 PDF)** 원클릭 다운로드 제공.

### Phase 2: Web App MVP (핵심 3가지 모드 + Google 로그인)
1. **게임 모드 (Game Mode — 쿠킹마마 스타일 게이미피케이션)**
   - 외출부터 도착까지의 과정을 스테이지로 분할 (준비 → 현관 출발 → 이동 → 환승 → 도착).
   - 각 스테이지를 목표 시간보다 빠르게 클리어하면 뱃지(Badge)와 축하 피드백 제공.
2. **외출 시뮬레이션 / 고스트 택시 모드 (Ghost Taxi Mode — Leave the House)**
   - "몇 시에 나가야 할지 감이 안 오고, 나갔다가 물건을 깜빡해 다시 들어오는" ADHD 특성을 정조준.
   - **집 기본 변수(Default):** 엘리베이터 유무, 집-지하철역 도보 시간, 평균 준비 버퍼.
   - **약속 생성(Create):** 목적지, 초행길 여부(자동 버퍼 추가), 도착 시간 입력 → **정확한 출발 시각** 산출.
   - **가상 택시 도착 알림:** 출발 시각에 맞춰 가상 택시가 대기하는 UI, 미출발 시 강력한 알람/가상 전화 + 현관문 인증/위치 확인/친구에게 인증 전송.
3. **엔터프라이즈 모드 (Enterprise Mode — Time Focus & Meeting Timer)**
   - 개인용 모든 모드 포함.
   - **가장 가까운 회의 카운트다운:** 예) 현재 13:30, 다음 회의 15:00 → 자동으로 `01:30:00` 타이머 생성.
   - **One-Thing Focus:** 회의 전까지 끝낼 **딱 한 가지 일**만 입력하고 집중.

### Phase 3: Mobile App 확장 (React Native)
- 웹 MVP에서 검증된 상태 관리(Zustand), 도메인 로직, API 클라이언트를 공유하여 React Native(iOS/Android) 앱으로 빠르게 확장.
- 푸시 알림, 백그라운드 위치(Geofencing), 실제 전화형 알람(CallKit) 연동.

---

## 2. 수익 모델 (Business Model)

| 플랜 | 타겟 | 가격 (예시) | 핵심 가치 |
| :--- | :--- | :--- | :--- |
| **Personal Monthly** | ADHD 개인 | \$9.99 / 월 (₩12,900) | 게임 모드, 고스트 택시 모드, 다국어 지원 |
| **Personal Quarterly** | 습관 형성 희망자 | \$24.99 / 3개월 (₩33,000) | 17% 할인, 3개월 집중 지각 탈출 루틴 |
| **Personal Yearly** | 장기 사용자 | \$79.99 / 년 (₩99,000) | 33% 할인, 연간 리포트 & 커스텀 뱃지 |
| **Friend Gift Pass** | 지각하는 친구의 지인 | 1 / 3 / 12개월 기프트 코드 | 선물 코드 발급 및 즉시 리딤(Redeem) |
| **Enterprise** | 기업 / 팀 (B2B) | \$14.99 / 시트·월 (₩19,000) | 미팅 타이머, One-Thing Focus, 회사 제출용 증빙 PDF |

---

## 3. 디자인 컬러 시스템 (ColorHunt 기반 2-Mode 연계 팔레트)

**공통 브랜드 DNA:** 두 모드 모두 **Deep Navy → Slate Blue** 계열을 베이스로 공유해 하나의 제품군임을 유지하되, **Non-Enterprise(개인용)**는 행동 유도·각성감이 높은 **Soft Mint Aqua**를, **Enterprise(기업용)**는 차분한 몰입과 B2B 신뢰감을 주는 **Crisp Teal**을 포인트 컬러로 사용합니다.

### A. Non-Enterprise 모드 (개인용: 게임 모드 & 고스트 택시 모드)
> 출처: [Color Hunt — Navy & Mint Palette](https://colorhunt.co/)
- **Deep Base (배경):** `#131B2B` (Midnight Navy)
- **Surface (카드/패널):** `#2F4A63` (Navy Blue)
- **Secondary / Border (보조 텍스트·경계선):** `#5B91A3` (Slate Blue)
- **Primary Accent (출발 알람·스테이지 완료·CTA):** `#CFEAE0` (Soft Mint Aqua)

### B. Enterprise 모드 (기업용: Time Focus & 회의 타이머)
> 출처: [Color Hunt — Deep Midnight Teal & Blue Palette](https://colorhunt.co/)
- **Deep Base (배경):** `#0B132B` (Deepest Navy)
- **Surface (카드/패널):** `#1C2541` (Dark Slate Blue)
- **Secondary / Border (보조 텍스트·경계선):** `#3A506B` (Muted Teal-Blue)
- **Primary Accent (회의 카운트다운·One-Thing Focus·증빙):** `#5BC0BE` (Crisp Teal)

