# 프론트엔드 API 갭 분석 및 구현 종합 보고서

> 작성일: 2026-02-23
> 프로젝트: surplus-hub-react (건설 잉여자재 마켓플레이스)

---

## 1. 개요

백엔드 FastAPI 서버(55개 API 엔드포인트)와 프론트엔드(Next.js) 간의 미구현 API를 전수 분석하고, 누락된 25개 API 통합을 완료했다.

### 개발 모델

```
Step 1 (Opus)  → 설계: 55개 API 전수 분석, 25개 갭 식별, 팀 구성
Step 2 (Sonnet ×4) → 구현: 4명 병렬 실행, 10개 태스크
Step 3 (Opus)  → 검증: 28개 이슈 발견 (CRITICAL 2, HIGH 6, MEDIUM 12, LOW 7)
Step 4 (Sonnet ×2) → 수정: CRITICAL/HIGH 전부 해결 + 코드 중복 제거
```

### 팀 구성

| 에이전트 | 담당 영역 | 태스크 |
|---------|----------|--------|
| material-worker | 자재 찜/수정/삭제 | #12, #13 |
| review-events-worker | 리뷰/이벤트 시스템 | #15, #16, #17 |
| community-profile-worker | 커뮤니티 CRUD, 프로필 수정 | #19, #20 |
| search-tx-worker | AI 검색, 거래 플로우, 카테고리 | #8, #9, #10 |

---

## 2. 갭 분석 결과

### 구현 전 상태

| 구분 | 수량 |
|------|------|
| 백엔드 전체 API | 55개 |
| 프론트 기존 구현 | 30개 |
| **미구현 API** | **25개** |

### 미구현 API 목록 (8개 그룹)

| # | 기능 그룹 | 미구현 API |
|---|----------|-----------|
| 1 | 자재 찜(좋아요) | `POST /materials/{id}/like`, `GET /materials/{id}/like` |
| 2 | 자재 수정/삭제 | `PUT /materials/{id}`, `DELETE /materials/{id}` |
| 3 | 리뷰 시스템 | `GET /reviews/user/{id}`, `GET /reviews/{id}`, `POST /reviews/` |
| 4 | 이벤트 시스템 | `GET /events/`, `GET /events/{id}` |
| 5 | 커뮤니티 CRUD | `PUT /community/{id}`, `DELETE /community/{id}`, `PUT /comments/{id}`, `DELETE /comments/{id}` |
| 6 | 프로필 수정 | `PUT /users/me` |
| 7 | AI 검색 | `POST /ai/search`, `GET /ai/search/suggestions`, `GET /categories/` |
| 8 | 거래 플로우 | `POST /transactions/`, `GET /transactions/{id}`, `PATCH /transactions/{id}/confirm`, `PATCH /transactions/{id}/complete` |

---

## 3. 구현 상세

### 3.1 신규 생성 파일 (19개)

#### 타입 정의 (packages/core/src/types/)

| 파일 | 라인 수 | 주요 타입 |
|------|---------|----------|
| `transaction.ts` | 28 | `Transaction`, `TransactionCreate`, `TransactionResponse` |
| `review.ts` | 31 | `Review`, `ReviewCreate`, `ReviewsResponse`, `ReviewsQueryParams` |
| `event.ts` | 23 | `Event`, `EventsResponse`, `EventsQueryParams` |
| `ai.ts` | 76 | `AiSearchParams`, `AiSearchResult`, `AiSearchResponse`, `AiSearchSuggestions`, `Category` |

#### API 함수 (packages/core/src/api/)

| 파일 | 라인 수 | 주요 함수 |
|------|---------|----------|
| `transaction.ts` | 75 | `fetchMyTransactions`, `createTransaction`, `fetchTransactionDetail`, `confirmTransaction`, `completeTransaction` |
| `review.ts` | 52 | `fetchUserReviews`, `fetchReview`, `createReview` |
| `event.ts` | 44 | `fetchEvents`, `fetchEvent` |
| `ai.ts` | 185 | `aiSearch`, `getSearchSuggestions`, `fetchCategories`, `analyzeImage`, `generateDescription`, `suggestPrice` |
| `utils.ts` | 45 | `readRecord`, `readString`, `readNumber`, `normalizeIso` (6개 API 파일에서 추출한 공용 유틸) |

#### React Query Hooks (packages/core/src/hooks/)

| 파일 | 라인 수 | 주요 훅 |
|------|---------|--------|
| `useTransactions.ts` | 55 | `useMyTransactions`, `useTransactionDetail`, `useCreateTransaction`, `useConfirmTransaction`, `useCompleteTransaction` |
| `useReviews.ts` | 23 | `useUserReviews`, `useCreateReview` |
| `useEvents.ts` | 19 | `useEvents`, `useEvent` |
| `useAiSearch.ts` | 29 | `useAiSearch`, `useSearchSuggestions`, `useCategories` |

#### 페이지 (apps/web/src/app/)

| 파일 | 라인 수 | 기능 |
|------|---------|------|
| `profile/sales/page.tsx` | 109 | 판매 내역 목록, 거래 확인 버튼 |
| `profile/purchases/page.tsx` | 117 | 구매 내역 목록, 거래 완료 버튼 |
| `profile/wishlist/page.tsx` | 83 | 찜한 자재 목록 |
| `profile/posts/page.tsx` | 108 | 내 커뮤니티 게시글 목록 |
| `profile/reviews/page.tsx` | 155 | 받은 리뷰 목록, 평점 분포 시각화 |
| `profile/edit/page.tsx` | 267 | 프로필 수정 (이름/위치/프로필이미지) |
| `events/page.tsx` | 129 | 이벤트 목록 (상태 배지: 진행중/예정/종료) |
| `events/[id]/page.tsx` | 127 | 이벤트 상세 |
| `material/[id]/edit/page.tsx` | 306 | 자재 수정 (제목/설명/카테고리/가격/수량/거래방식/상태/위치) |

#### 공용 유틸리티

| 파일 | 라인 수 | 주요 함수 |
|------|---------|----------|
| `apps/web/src/utils/format.ts` | 81 | `formatDate`, `formatDateLong`, `formatTimeAgo`, `formatRelativeTime`, `statusLabel`, `isEventOngoing` |

### 3.2 수정된 기존 파일 (10+개)

#### packages/core/src/types/material.ts
- `MaterialUpdateInput` 인터페이스 추가
- `MaterialLikeStatus` 인터페이스 추가

#### packages/core/src/api/material.ts
- `updateMaterial()`, `deleteMaterial()` 함수 추가
- `checkMaterialLike()`, `toggleMaterialLike()` 함수 추가

#### packages/core/src/api/community.ts
- `updateCommunityPost()`, `deleteCommunityPost()` 함수 추가
- `updateComment()`, `deleteComment()` 함수 추가

#### packages/core/src/api/user.ts
- `updateProfile()` 함수 추가 (PUT /users/me)

#### packages/core/src/hooks/useMaterials.ts
- `useUpdateMaterial()`, `useDeleteMaterial()` 훅 추가
- `useMaterialLikeStatus()`, `useToggleMaterialLike()` 훅 추가

#### packages/core/src/hooks/useUser.ts
- `useUpdateProfile()` 뮤테이션 훅 추가

#### packages/core/src/ (index 파일들)
- `types/index.ts`: transaction, review, event export 추가
- `api/index.ts`: transaction, review, event export 추가
- `hooks/index.ts`: useTransactions, useReviews, useEvents, useAiSearch export 추가

#### apps/web/src/app/profile/page.tsx
- 활동 카드 클릭 시 서브페이지 네비게이션 추가
- 설정 버튼에 프로필 수정 페이지 링크 추가

#### apps/web/src/app/material/[id]/page.tsx
- 찜 버튼 실제 API 연동
- 판매자 전용 수정/삭제 버튼 추가
- `onError` 핸들러 추가

#### apps/web/src/app/community/page.tsx
- 게시글 카드에 `onClick` 핸들러 추가 (상세 페이지 이동)

#### apps/web/src/app/community/[id]/page.tsx
- 게시글/댓글 수정/삭제 기능 추가 (작성자 전용)
- `onError` 핸들러 추가

#### apps/web/src/app/community/write/page.tsx
- `console.error` 제거

#### apps/web/src/app/search/page.tsx
- AI 검색 토글 모드 추가
- 검색 제안 드롭다운 추가
- 카테고리 동적 로딩 추가

---

## 4. Opus 검증 (Step 3) 결과

### 4.1 발견된 이슈 (28건)

| 등급 | 건수 | 요약 |
|------|------|------|
| CRITICAL | 2 | mutation 경합 조건, ID 타입 불일치 |
| HIGH | 6 | console.error 잔류, 유틸 6회 중복, onError 누락, useEffect 패턴 |
| MEDIUM | 12 | 페이지네이션 미구현, 클라이언트 필터링, Object URL 누수 등 |
| LOW | 7 | aria-label 누락, next/image 미사용 등 |

### 4.2 수정 완료 (CRITICAL/HIGH 8건 전부)

#### CRITICAL #1: mutation 경합 조건 해결

**문제**: `confirmMutation.isPending`이 전체 목록에 공유되어, 하나의 항목 처리 시 모든 버튼이 비활성화됨.

**수정** (sales/page.tsx, purchases/page.tsx):
```tsx
// Before: 전체 공유 isPending
<button disabled={confirmMutation.isPending}>

// After: 개별 항목 추적
const [pendingId, setPendingId] = useState<string | null>(null);

const handleConfirm = (txId: string) => {
  setPendingId(txId);
  confirmMutation.mutate(Number(txId), {
    onError: () => alert("처리에 실패했습니다. 다시 시도해주세요."),
    onSettled: () => setPendingId(null),
  });
};

<button disabled={pendingId === tx.id}>
```

#### CRITICAL #2: Transaction ID 타입 불일치 해결

**문제**: `Transaction.id`는 `string`이지만 API 함수는 `number`만 허용. `Number("abc")`가 `NaN`을 반환해도 에러 없이 실패.

**수정** (api/transaction.ts):
```typescript
// Before
export const confirmTransaction = async (transactionId: number) => { ... }

// After
export const confirmTransaction = async (transactionId: string | number) => {
  const id = Number(transactionId);
  if (!Number.isFinite(id) || id <= 0) {
    throw new Error(`Invalid transaction ID: ${transactionId}`);
  }
  ...
};
```

hooks도 `useMutation<Transaction, Error, string | number>`로 변경.

#### HIGH #1: console.error 제거

**수정** (community/write/page.tsx): 2개의 `console.error` 호출 제거. alert는 유지.

#### HIGH #2: API 유틸 함수 중복 제거

**문제**: `readRecord`, `readString`, `readNumber`, `normalizeIso`가 6개 API 파일에 중복 정의.

**수정**: `packages/core/src/api/utils.ts`로 추출 후 6개 파일에서 import하도록 변경.

#### HIGH #3: 날짜 포맷 유틸 중복 제거

**문제**: `formatDate`, `formatTimeAgo` 등이 9개 페이지 파일에 중복 정의.

**수정**: `apps/web/src/utils/format.ts`로 추출 후 모든 페이지에서 import하도록 변경.

#### HIGH #4: onError 핸들러 추가

**문제**: mutation 실패 시 사용자에게 피드백 없이 조용히 실패.

**수정**: 모든 mutation 호출에 `onError` 콜백 추가 (alert로 에러 메시지 표시).

#### HIGH #5: useEffect 초기화 패턴 수정

**문제** (material/[id]/edit/page.tsx): `useState`로 초기화 플래그를 관리하면 React Query 리페치 시 불필요한 이펙트 재실행.

**수정**:
```tsx
// Before
const [initialized, setInitialized] = useState(false);
useEffect(() => { ... }, [item, initialized]);

// After
const initializedRef = useRef(false);
useEffect(() => { ... }, [item]);
```

### 4.3 미수정 이슈 (MEDIUM/LOW — 운영 영향 적음)

| 등급 | 이슈 | 비고 |
|------|------|------|
| MEDIUM | 일부 페이지 다크모드 미지원 (하드코딩 색상) | material detail, community write 페이지 |
| MEDIUM | 거래 목록 페이지네이션 미구현 (limit:50 고정) | 대량 데이터 시 대응 필요 |
| MEDIUM | 클라이언트 사이드 필터링 (서버 사이드 권장) | 판매/구매 분류를 서버에서 처리하면 효율적 |
| MEDIUM | Object URL 미해제 (이미지 변경 시 메모리 누수) | profile edit, community write |
| LOW | aria-label 누락 (아이콘 버튼 접근성) | 전체 페이지 |
| LOW | next/image 미사용 (최적화 기회) | 전체 페이지 |

---

## 5. 파일 변경 통계

| 구분 | 수량 |
|------|------|
| 신규 생성 파일 | 19개 |
| 기존 수정 파일 | 13개 |
| **총 변경 파일** | **32개** |
| 신규 코드 라인 | ~3,500+ |
| 검증 후 수정 코드 | ~200+ |

---

## 6. 아키텍처 구조

```
packages/core/src/
├── types/
│   ├── transaction.ts    ← NEW
│   ├── review.ts         ← NEW
│   ├── event.ts          ← NEW
│   ├── ai.ts             ← NEW
│   ├── material.ts       ← MODIFIED
│   └── index.ts          ← MODIFIED
├── api/
│   ├── utils.ts          ← NEW (공용 유틸)
│   ├── transaction.ts    ← NEW
│   ├── review.ts         ← NEW
│   ├── event.ts          ← NEW
│   ├── ai.ts             ← NEW
│   ├── material.ts       ← MODIFIED
│   ├── community.ts      ← MODIFIED
│   ├── user.ts           ← MODIFIED
│   └── index.ts          ← MODIFIED
├── hooks/
│   ├── useTransactions.ts  ← NEW
│   ├── useReviews.ts       ← NEW
│   ├── useEvents.ts        ← NEW
│   ├── useAiSearch.ts      ← NEW
│   ├── useMaterials.ts     ← MODIFIED
│   ├── useUser.ts          ← MODIFIED
│   └── index.ts            ← MODIFIED

apps/web/src/
├── utils/
│   └── format.ts           ← NEW (공용 포맷 유틸)
├── app/
│   ├── profile/
│   │   ├── page.tsx         ← MODIFIED (네비게이션 추가)
│   │   ├── sales/page.tsx   ← NEW
│   │   ├── purchases/page.tsx ← NEW
│   │   ├── wishlist/page.tsx  ← NEW
│   │   ├── posts/page.tsx     ← NEW
│   │   ├── reviews/page.tsx   ← NEW
│   │   └── edit/page.tsx      ← NEW
│   ├── events/
│   │   ├── page.tsx           ← NEW
│   │   └── [id]/page.tsx      ← NEW
│   ├── material/[id]/
│   │   ├── page.tsx           ← MODIFIED (찜/수정/삭제)
│   │   └── edit/page.tsx      ← NEW
│   ├── community/
│   │   ├── page.tsx           ← MODIFIED (onClick 추가)
│   │   ├── [id]/page.tsx      ← MODIFIED (수정/삭제)
│   │   └── write/page.tsx     ← MODIFIED (console.error 제거)
│   └── search/page.tsx        ← MODIFIED (AI 검색 통합)
```

---

## 7. 검증 결과

| 항목 | 결과 |
|------|------|
| TypeScript 빌드 (`tsc --noEmit`) | 통과 (기존 TS2786 React 타입 호환성 이슈만 존재, 신규 에러 0건) |
| CRITICAL 이슈 | 2/2 수정 완료 |
| HIGH 이슈 | 6/6 수정 완료 |
| 공개 인터페이스 불변 | 확인됨 — `generate_embedding()` 등 기존 함수 시그니처 유지 |
| 코드 중복 제거 | API 유틸 6파일 → 1파일, 날짜 포맷 9파일 → 1파일 |
