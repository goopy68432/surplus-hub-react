# 7. 학습 로드맵 (Learning Roadmap)

신규 입사자가 프로젝트에 빠르게 적응하기 위한 단계별 학습 가이드입니다.

## 1단계: 기본기 다지기 (1주차)
프로젝트의 핵심 기술 스택을 이해하는 단계입니다.

- **React & TypeScript**:
  - [React 공식 문서](https://react.dev/) (Hooks 위주 학습)
  - [TypeScript 핸드북](https://www.typescriptlang.org/docs/) (Interface, Generic)
- **Next.js (App Router)**:
  - [Next.js 문서](https://nextjs.org/docs) (Routing, Server Components)
- **Expo (React Native)**:
  - [Expo 문서](https://docs.expo.dev/) (Core Concepts, EAS)

## 2단계: 프로젝트 구조 이해 (2주차)
Monorepo 환경과 공유 패키지 사용법을 익힙니다.

- **Turborepo**:
  - [Turborepo 핸드북](https://turbo.build/repo/docs) (Pipeline, Caching)
- **코드베이스 탐색**:
  - `packages/ui`의 컴포넌트들이 `apps/web`과 `apps/mobile`에서 어떻게 import 되는지 확인.
  - `packages/core`의 API 함수가 어떻게 호출되는지 추적.

## 3단계: 실전 과제 (3~4주차)
실제 코드를 수정하고 기능을 구현해 봅니다.

### 과제 1: 공통 UI 컴포넌트 생성
- `packages/ui`에 `Badge` 컴포넌트를 생성하세요.
- `variant` props (success, error, warning)에 따라 색상이 변하도록 Tailwind 클래스를 적용하세요.
- Web과 Mobile 앱의 메인 화면에 해당 컴포넌트를 띄워보세요.

### 과제 2: API 연동
- `packages/core/src/api`에 새로운 더미 함수(예: `fetchNotice`)를 추가하세요.
- Web 앱의 공지사항 페이지를 만들고 React Query(`useQuery`)를 사용하여 데이터를 표시하세요.

## 4단계: 코드 리뷰 체크리스트
PR 제출 전 스스로 점검해야 할 항목입니다.

- [ ] **타입 안정성**: `any` 타입을 사용하지 않았는가?
- [ ] **컴포넌트 분리**: UI가 너무 비대하지 않은가? (재사용 가능한 부분은 `packages/ui`로 이동)
- [ ] **성능**: 불필요한 리렌더링이 발생하지 않는가?
- [ ] **스타일링**: Web과 Mobile에서 스타일이 의도한 대로 보이는가?
