# 4. 코드베이스 투어 (Codebase Tour)

## 4.1 디렉토리 구조 (Directory Structure)

```
surplus-hub-react/
├── apps/
│   ├── web/                # Next.js 웹 애플리케이션
│   │   ├── app/            # App Router 페이지 (파일 기반 라우팅)
│   │   ├── components/     # 웹 전용 컴포넌트
│   │   └── public/         # 정적 에셋 (이미지, 폰트)
│   └── mobile/             # Expo 모바일 애플리케이션
│       ├── app/            # Expo Router 화면
│       └── assets/         # 모바일 전용 에셋
├── packages/
│   ├── core/               # 비즈니스 로직 (공유)
│   │   ├── src/
│   │   │   ├── api/        # API 클라이언트 함수
│   │   │   ├── hooks/      # React Custom Hooks
│   │   │   └── types/      # TypeScript 타입 정의
│   ├── ui/                 # UI 컴포넌트 (공유)
│   │   └── src/            # Button, Card 등 재사용 컴포넌트
│   └── config/             # 설정 파일 (ESLint, TSConfig)
├── docs/                   # 프로젝트 문서
├── turbo.json              # Turborepo 파이프라인 설정
└── package.json            # 루트 의존성 및 워크스페이스 정의
```

## 4.2 주요 모듈 및 파일

### 1. `packages/core/src/api`
백엔드 API와 통신하는 함수들이 모여 있습니다.
- `index.ts`: 모듈 export 진입점.
- `user.ts`, `material.ts`: 도메인별 API 호출 함수 정의.

### 2. `packages/ui/src`
Web과 Mobile에서 공통으로 사용하는 디자인 시스템 컴포넌트입니다.
- **NativeWind**를 사용하여 스타일이 정의되어 있습니다.
- 새로운 컴포넌트 추가 시 이곳에 작성하고 `index.tsx`에서 export 해야 합니다.

### 3. `apps/web/app` & `apps/mobile/app`
라우팅 구조가 유사하게 구성되어 있습니다.
- `(tabs)/`: 탭 네비게이션이 적용된 화면들.
- `[id].tsx`: 동적 라우팅 (상세 페이지 등).
- `_layout.tsx`: 해당 경로의 레이아웃 및 Context Provider 설정.

## 4.3 코딩 컨벤션 (Coding Conventions)

### 네이밍 규칙
- **컴포넌트/파일**: `PascalCase` (예: `MaterialCard.tsx`)
- **함수/변수**: `camelCase` (예: `fetchMaterials`, `userData`)
- **폴더**: 소문자 사용, 단어 구분은 하이픈(`-`) (예: `user-profile`)

### Best Practices
1.  **로직 분리**: UI 컴포넌트 내부에서 복잡한 로직을 작성하지 말고, `packages/core`의 **Custom Hook**으로 분리하세요.
2.  **타입 엄수**: `any` 사용을 지양하고, `packages/core/src/types`에 정의된 인터페이스를 사용하세요.
3.  **컴포넌트 재사용**: 스타일이 중복되는 경우 `packages/ui`로 이동하여 공통 컴포넌트화를 고려하세요.

## 4.4 모듈 상호작용 다이어그램

```mermaid
graph LR
    subgraph UI_Package
        Button
        Card
        Input
    end

    subgraph Core_Package
        useAuth --> API_Auth
        useMaterial --> API_Material
    end

    subgraph Web_App
        Page_Login --> useAuth
        Page_Login --> Input
        Page_Login --> Button
    end

    subgraph Mobile_App
        Screen_Home --> useMaterial
        Screen_Home --> Card
    end
```
