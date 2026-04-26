# Flutter-to-React Parity 계약서 (Draft v0.1)

## 1. 목적
이 문서는 `surplus-hub-flutter`를 기준으로 `surplus-hub-react`(Web + Mobile)가 **무엇을 반드시 동일하게 맞춰야 하는지**와 **플랫폼 특화로 달라도 되는지**를 합의하기 위한 계약서다.

## 2. 적용 범위
- 기준 소스(SoT): `surplus-hub-flutter`
- 대상 소스: `surplus-hub-react/apps/web`, `surplus-hub-react/apps/mobile`, `surplus-hub-react/packages/core`
- 진행 방식: Web/Mobile **동시 진행**
- 합의 원칙: **기능/데이터/상태전이 동일**, **UI 표현은 플랫폼 특화 허용**

## 3. Parity 원칙
### 3.1 Must Match (반드시 동일)
- API 계약: endpoint, method, request/response shape, 에러 처리 정책
- 핵심 비즈니스 규칙: 필수 입력값, 검증 로직, 상태 전이(로딩/성공/실패)
- 사용자 핵심 플로우: 홈 탐색, 등록, 채팅, 상세 조회, 프로필 핵심 동작
- 권한/보안 경계: 인증 필요 화면 접근 정책, 토큰 처리, 인증 실패 처리

### 3.2 Can Differ (플랫폼 특화 허용)
- 레이아웃/컴포넌트 구조(웹 헤더 고정, 모바일 탭 UI 표현 방식 등)
- 네이티브/웹 인터랙션 표현(모달, 토스트, 시트, 전환 애니메이션)
- 입력 컨트롤 UI 형태(라디오/세그먼트, 셀렉트/피커 등)
- 시각적 디테일(여백, 타이포 크기 미세 조정), 단 디자인 토큰 의미는 유지

## 4. 화면/기능 계약 매트릭스
| 영역 | Must Match | Can Differ | 현재 기준 갭(2026-02-08) | 승인 기준 |
| :--- | :--- | :--- | :--- | :--- |
| 전역 아키텍처 | Web/Mobile 공통 `packages/core` 비즈니스 로직 및 API 계약 일치 | 앱별 라우터/렌더링 방식 | React가 mock API 중심 | mock 의존 0건, 실API 연동 smoke 통과 |
| 내비게이션 | Flutter의 핵심 이동 플로우(홈/커뮤니티/등록/채팅/프로필/상세) 기능 동등 | 탭 컴포넌트 모양, FAB 표현 | Web 하단 nav 구조 불일치, Mobile 탭 누락 | 동일 사용자 여정으로 각 기능 진입 가능 |
| 홈(Home) | 검색/카테고리/정렬/목록 페이징/로딩상태 동작 | 카드 배치, 반응형 그리드 | React는 UI 일부만 존재, 동작 미흡 | 시나리오 테스트 100% 통과 |
| 커뮤니티 | 카테고리 필터/게시글 표시 규칙 | 카드 비주얼/텍스트 길이 처리 | Flutter 소스 자체 카테고리 데이터 불일치 가능성 | 카테고리 매핑 표 확정 후 양 플랫폼 동일 동작 |
| 등록(Register) | 필수값/숫자 검증/거래 방식/수량 단위/위치 처리 상태 | 입력 위젯 종류, 이미지 선택 UI | Web/Mobile 검증 및 필드 범위 축소 | 필수 검증 케이스 통과, 실패 메시지 정책 일치 |
| 채팅(Chat) | 목록/상태/대화 진입/미읽음 처리 규칙 | 웹/모바일 카드 UI | 상세→채팅 진입 동작 단순화됨 | 상세에서 올바른 채팅방 컨텍스트로 진입 |
| 자재 상세(Material Detail) | 핵심 데이터 섹션(가격/상태/판매자/행동 버튼) 및 상태 규칙 | 섹션 배치, 지도 표현 방식 | React 상세가 정보 밀도/데이터 연결 부족 | 필수 섹션 데이터 실API 기반 렌더링 |
| 프로필(Profile) | 신뢰지수/통계/핵심 액션 데이터 의미 | UI 카드 스타일 | Web/Mobile 모두 mock 기반 표시 | 실데이터 연결 + 주요 액션 동작 검증 |
| 인증(Auth) | 인증 상태별 접근 정책과 가드 동작 | 로그인 UI 제공 방식 | Mobile SignedOut 흐름 미완성 | 로그인/로그아웃/미인증 접근 시나리오 통과 |
| 디자인 토큰 | 색상/타입/간격 토큰 의미 일치 | 플랫폼별 폰트 렌더링 차이 | 토큰은 존재하나 화면별 적용 일관성 부족 | 공통 토큰 매핑 문서 + 적용 점검 완료 |

## 5. 라우트 계약 (기준/대응)
| Flutter 기준 라우트 | React Web 대응 | React Mobile 대응 | 상태 |
| :--- | :--- | :--- | :--- |
| `/` | `/` | `/(tabs)/index` | 진행 필요 |
| `/community` | `/community` | (별도 탭/스크린 필요) | 진행 필요 |
| `/register` | `/register` | `/register` | 진행 필요 |
| `/chat` | `/chat` | `/(tabs)/chat` | 진행 필요 |
| `/chat/:id` (기능적으로 필요) | `/chat/[id]` | `/(tabs)/chat/[id]` | 진행 필요 |
| `/profile` | `/profile` | `/(tabs)/profile` | 진행 필요 |
| `/material/:id` | `/material/[id]` | `/material/[id]` | 진행 필요 |

## 6. 비범위 (Out of Scope)
- Flutter의 기술적 구현 방식(BLoC, Widget 트리) 자체를 React 구조로 1:1 복제
- 픽셀 단위 완전 동일 렌더링
- Flutter 소스 내 기존 결함(예: 샘플 데이터 불일치)을 무비판적으로 복제

## 7. 단계별 게이트 (Step 1 이후 적용)
1. Gate A: 타입/테스트 게이트 복구  
   - Web: `tsc --noEmit`, 테스트 통과  
   - Mobile: `tsc --noEmit` 통과
2. Gate B: 데이터 계약 게이트  
   - mock API 제거, 실API 계약 체크리스트 통과
3. Gate C: 기능 패리티 게이트  
   - 화면별 Must Match 체크리스트 100%
4. Gate D: 통합 시나리오 게이트  
   - Web/Mobile 공통 핵심 사용자 여정 E2E 통과

## 8. 승인/변경 규칙
- 본 문서의 `Must Match` 항목 변경은 사전 합의가 필요하다.
- `Can Differ` 항목에서 사용자 경험에 영향이 큰 변경은 화면별 비교 캡처와 함께 검토한다.
- 단계 종료 시, "완료/보류/제외"를 항목 단위로 명시한다.

## 9. 현재 상태 요약
- 기준일: 2026-02-09
- Gate A: 완료 (`Web/Mobile/Core` 타입체크 통과, Web 테스트 통과)
- Gate B: 완료(조건부) (실API 연동 완료, 자재 상세 필드 매핑 확장, 정렬 정책 `latest` 단일 노출 확정)
- Gate C: 완료(조건부) (핵심 사용자 플로우 정렬 + 상세 fallback 축소 완료, 단 통계는 백엔드 집계 성숙도 의존)
- Gate D: 완료 (로컬 스모크 자동화 + Web/Mobile 인증/비즈니스 사용자 여정 E2E 완료)
