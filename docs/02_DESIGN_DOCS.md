# 2. 설계 문서 (Design Documentation)

## 2.1 API 명세 (API Specification)

백엔드는 **FastAPI**로 구축되어 있으며, RESTful API를 제공합니다.

### 문서 접근 방법
1.  **Swagger UI (자동 생성)**: 로컬에서 백엔드 서버 실행 시 `http://localhost:8000/docs` 에서 확인 가능.
2.  **Postman Collection**: 프로젝트 루트의 `docs/Surplus_Hub_API_v3.postman_collection.json` 파일을 Postman에 Import하여 사용.

### 주요 API 엔드포인트 예시
- `POST /api/v1/auth/login`: 사용자 로그인
- `GET /api/v1/materials`: 자재 목록 조회
- `POST /api/v1/chat/rooms`: 채팅방 생성

---

## 2.2 컴포넌트 구조 및 데이터 흐름

UI 컴포넌트는 `packages/ui`에서 관리하며, 비즈니스 로직은 `packages/core`의 Hook으로 분리되어 있습니다.

### 데이터 흐름도 (Data Flow)

```mermaid
sequenceDiagram
    participant User as 사용자 (UI)
    participant Component as React Component
    participant Hook as Custom Hook (Core)
    participant Query as TanStack Query
    participant API as API Client (Axios)
    participant Backend as 백엔드 서버

    User->>Component: 액션 트리거 (예: 버튼 클릭)
    Component->>Hook: 핸들러 함수 호출 (예: useLogin)
    Hook->>Query: Mutation 실행
    Query->>API: API 요청 (POST /login)
    API->>Backend: HTTP Request
    Backend-->>API: HTTP Response (JSON)
    API-->>Query: 데이터 반환
    Query-->>Hook: 상태 업데이트 (Success/Error)
    Hook-->>Component: 결과 전달
    Component-->>User: UI 업데이트 (토스트 메시지/페이지 이동)
```

---

## 2.3 디자인 시스템 (Design System)

스타일링은 **NativeWind (Tailwind CSS)** 를 사용하여 Web과 Mobile에서 동일한 클래스명을 사용합니다.

### 색상 팔레트 (Color Palette)
`tailwind.config.js`에 정의된 주요 색상은 다음과 같습니다.

| 이름 | 색상 코드 | 설명 |
| :--- | :--- | :--- |
| **Primary** | `#2563EB` (Blue-600) | 주요 버튼, 활성 상태, 브랜드 컬러 |
| **Background** | `#F6F6F8` | 앱 기본 배경색 |
| **Text Primary** | `#111827` (Gray-900) | 기본 본문 텍스트 |
| **Text Secondary** | `#6B7280` (Gray-500) | 부가 설명, 비활성 텍스트 |
| **Status Success** | `#10B981` (Emerald-500) | 완료, 성공 상태 |
| **Status Error** | `#EF4444` (Red-500) | 오류, 삭제, 경고 |

### UI 컴포넌트 라이브러리 (`packages/ui`)
공통 컴포넌트는 `packages/ui/src`에 위치하며, 다음과 같은 구조를 가집니다.

- **Atoms**: `Button.tsx`, `MaterialInput.tsx` (기본 요소)
- **Molecules**: `MaterialCard.tsx`, `ChatListItem.tsx` (조합 요소)
- **Organisms**: (필요 시 추가) 복잡한 UI 섹션

### 사용 예시
```tsx
import { Button } from "@repo/ui/button";

// NativeWind 클래스 사용 가능
<Button className="bg-primary text-white" onPress={handlePress}>
  로그인
</Button>
```
