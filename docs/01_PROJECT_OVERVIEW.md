# 1. 프로젝트 개요 (Project Overview)

## 1.1 프로젝트 목적 및 가치
**Surplus Hub**는 건설 자재 잉여분을 거래하는 중개 플랫폼입니다. 본 프로젝트는 기존 Flutter 기반의 앱을 **React 기반의 Monorepo (Web + Mobile)** 로 마이그레이션하여 유지보수 효율성을 높이고, 단일 코드베이스에서 웹과 모바일 앱을 동시에 제공하는 것을 목표로 합니다.

### 비즈니스 가치
- **유지보수 비용 절감**: 공통 로직(`packages/core`)과 UI(`packages/ui`)를 공유하여 중복 코드 최소화.
- **플랫폼 확장성**: Next.js를 통한 SEO 최적화된 웹 서비스와 Expo를 통한 네이티브 앱 동시 지원.
- **개발 생산성 향상**: React 생태계의 풍부한 라이브러리와 Turborepo의 캐싱 시스템 활용.

---

## 1.2 시스템 아키텍처

본 프로젝트는 **Turborepo**를 활용한 모노레포 구조를 따르며, **Clean Architecture**의 개념을 React 환경에 맞게 적용했습니다.

```mermaid
graph TD
    subgraph Monorepo [Surplus Hub React Monorepo]
        direction TB
        
        subgraph Apps [Applications]
            Web[apps/web (Next.js)]
            Mobile[apps/mobile (Expo)]
        end
        
        subgraph Packages [Shared Packages]
            UI[packages/ui (Shared Components)]
            Core[packages/core (Business Logic)]
            Config[packages/config (ESLint, TSConfig)]
        end
        
        Web --> UI
        Web --> Core
        Web --> Config
        
        Mobile --> UI
        Mobile --> Core
        Mobile --> Config
        
        UI --> Core
    end
    
    Backend[Backend API (FastAPI)]
    
    Web -.-> |API Requests| Backend
    Mobile -.-> |API Requests| Backend
```

### 아키텍처 핵심 요소
1.  **Apps Layer**: 사용자 인터페이스 및 라우팅 담당 (Next.js App Router, Expo Router).
2.  **Packages Layer**:
    -   `ui`: NativeWind(Tailwind) 기반의 공통 UI 컴포넌트.
    -   `core`: API 클라이언트, 커스텀 훅(Business Logic), 타입 정의.
    -   `config`: 프로젝트 전반의 설정 공유.

---

## 1.3 기술 스택 (Tech Stack)

| 분류 | 기술 (Technology) | 선정 이유 |
| :--- | :--- | :--- |
| **Monorepo** | **Turborepo** | 빌드 캐싱, 병렬 실행, 의존성 관리 최적화 |
| **Package Manager** | **npm** | Node.js 표준 패키지 매니저 사용 |
| **Web Framework** | **Next.js 14 (App Router)** | SSR/SEO 지원, 최신 React 기능 활용 |
| **Mobile Framework** | **Expo SDK 51** | React Native 관리형 워크플로우, EAS 빌드 지원 |
| **Language** | **TypeScript** | 정적 타입 검사를 통한 안정성 확보 |
| **Styling** | **NativeWind (Tailwind CSS)** | 웹/앱 공통 스타일링 문법 사용 |
| **Server State** | **TanStack Query (React Query)** | 서버 데이터 캐싱, 동기화, 로딩 상태 관리 |
| **Client State** | **Zustand** | 가볍고 직관적인 전역 상태 관리 |
| **Auth** | **Clerk** (예정) | 멀티 플랫폼 인증 솔루션 |
| **Validation** | **Zod** | 런타임 스키마 검증 |

