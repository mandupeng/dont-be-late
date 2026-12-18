# Don't Be Late — i18n (국제화) 아키텍처 설계서

## 1. 핵심 설계 결정: 왜 분기문(`if/else`)이나 백엔드 API가 아닌가?

| 방식 | 장단점 | 결정 |
| :--- | :--- | :--- |
| **컴포넌트 내 `if (lang === 'ko')` 분기** | 파일마다 조건문 폭증, 누락 검사 불가, 유지보수 불가 | **채택 안 함** |
| **백엔드 API에서 UI 번역 JSON 수신** | 초기 렌더링 지연(FLOC), 오프라인/정적 호스팅(GitHub Pages) 취약, CDN 캐싱 비효율 | **채택 안 함** |
| **TypeScript 컴파일 타임 스키마 검증 + 정적 로케일 번들** | 0ms 로딩, TypeScript가 누락 키를 빌드 타임에 차단, 정적/SSR 모두 동일 동작 | **채택** |

*(참고: 백엔드는 요금제 가격, 사용자 일정, 영수증 데이터 같은 **동적 도메인 데이터**만 반환하고, UI 레이블·문구는 프론트엔드 로케일 번들과 `Intl.*` 포맷터가 담당합니다.)*

---

## 2. 4가지 구현 원칙

1. **단일 진실 원천(Single Source of Truth) + TypeScript 강제 검증:**
   - `src/i18n/locales/ko.ts`의 타입(`TranslationSchema`)을 `en.ts`, `ja.ts`에 동일하게 적용.
   - 한 언어라도 키가 빠지면 `tsc -b` 단계에서 즉시 빌드 에러 발생.
2. **자동 언어 감지(Language Detection) 및 영속화:**
   - 우선순위: `localStorage('dbl_lang')` → `navigator.languages` / `navigator.language` (`ko*` → `ko`, `ja*` → `ja`, 그 외 → `en`) → 기본값 `en`.
   - 언어 변경 시 `<html lang="...">`, `document.title`, 기본 통화(KRW/USD/JPY) 자동 동기화.
3. **접근 가능한 Language Dropdown:**
   - 순환 버튼 대신 네이티브 `<select>` 기반 드롭다운(`한국어`, `English`, `日本語`) 제공.
4. **로케일 기반 `Intl` 포맷팅 & 자동화 테스트:**
   - 날짜/시간(`Intl.DateTimeFormat`)과 통화(`Intl.NumberFormat`)를 활성 로케일에 맞춰 출력.
   - `i18n.test.ts`로 3개 언어 키 구조 100% 일치 여부 자동 검증.
