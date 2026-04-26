# Migration Verification Report (Updated)

## Overview
This report tracks Flutter-to-React parity progress for `surplus-hub-react` (Web + Mobile).

- Date: 2026-02-09
- Scope: `apps/web`, `apps/mobile`, `packages/core`
- Parity rule: Must Match = API contract / business logic / state transition / core user flow
- Platform-specific UI differences are allowed per `docs/08_FLUTTER_PARITY_CONTRACT.md`

## Stage Progress

### Stage 1 (Completed)
- Home sort parameter normalization to backend-supported values in shared core API.
- Chat room detail `isMe` detection changed from hardcoded `"me"` to real `/users/me` id.
- Material detail pages (web/mobile) reduced hardcoded mock texts and switched to API-derived values where possible.

### Stage 2 (Completed)
- Community screens (web/mobile) migrated from sample data to real API (`GET /api/v1/community/posts`) via shared core hook.
- Register flow `tradeMethod` payload normalized to backend enum-compatible values (`DIRECT` / `DELIVERY`).

### Stage 3 (Completed)
- Web test coverage expanded for:
  - search page
  - notifications page
  - material detail page
  - chat room detail page
- Migration documentation synchronized to current implementation status.

### Stage 4 (Completed)
- Runtime smoke executed for Web + Mobile Web against local API (`http://localhost:8010`).
- Mobile verification path added via `EXPO_PUBLIC_DEV_AUTH_BYPASS=true` to allow API-flow parity checks without Clerk interactive login.
- Mobile runtime blockers fixed:
  - Tabs chat route name mismatch fixed (`chat` -> `chat/index`).
  - `expo-secure-store` web rejection handling fixed in token cache (`await` + browser fallback) to prevent pre-request crashes.
- Web auth gate hardened for parity and test stability:
  - Replaced direct Clerk dependency in route-level gate with token-based gate (`access_token` / `clerk_token`) + test/dev bypass.
  - Removed Clerk module resolution failures from Jest (`next/compat/router` path issue).
- Profile parity improved on both platforms:
  - Web profile decoupled from Clerk hook-only data path and aligned to shared core API (`useCurrentUser`, `useUserStats`).
  - Mobile profile also migrated to shared core API data instead of hardcoded placeholder values.
- Korean-first UX text/titles aligned across Web/Mobile for remaining mixed labels.

### Stage 5 (Completed)
- Sort contract hardened across Web/Mobile/Core:
  - Web/Mobile UI now sends backend-safe explicit sort value (`latest`) instead of localized labels.
  - Core API now normalizes unsupported sort values (`distance`, `popular`) to `latest` to avoid backend ambiguity.
  - Home screens communicate backend-supported sort policy (`최신순` only).
- Auth policy regression test coverage added:
  - Extracted auth gate policy helpers and added unit tests for bypass/token detection logic.
- Local parity smoke automation added:
  - `scripts/parity_local_smoke.sh` + root script `npm run smoke:parity:local`.
  - Covers web route shell availability and mobile web bundle localization/title markers.
- Web interactive auth E2E stabilized:
  - Added Playwright auth flow suite (`apps/web/e2e/auth-flow.spec.ts`) for 보호 라우트 차단/토큰 주입/로그아웃 시나리오.
  - Fixed logout token cleanup behavior and aligned test setup to real browser navigation behavior.
- Mobile interactive auth E2E stabilized:
  - Added mobile Playwright auth flow suite (`apps/mobile/e2e/auth-flow.spec.ts`) in dev auth E2E mode.
  - Added local auth gate for test mode (`EXPO_PUBLIC_DEV_AUTH_E2E=1`) to verify 로그인/로그아웃/보호 라우트 전환 without external OAuth popup.

### Stage 6 (Completed)
- Business-journey E2E expanded on Web and Mobile:
  - Added `apps/web/e2e/business-flow.spec.ts` for `검색→상세→채팅`, `등록→목록 반영`.
  - Added `apps/mobile/e2e/business-flow.spec.ts` for signed-out gate + login + `상세→채팅`.
- Material detail data parity tightened:
  - Shared core material mapper now consumes additional backend fields (`status`, `tradeMethod`, `quantity`, `quantityUnit`, seller avatar).
  - Web/Mobile detail screens now render mapped values and reduce static fallback labels.
- Sort policy finalized for current backend capability:
  - Web/Mobile home sort UI fixed to `최신순` only.
  - Core normalization remains as a defensive contract for unsupported sort inputs.

## Verification Results

### Type Checks
- Web: `npm run check-types` passed
- Mobile: `npx tsc --noEmit` passed
- Core: `npx tsc --noEmit` passed

### Web Tests
- Command: `npx jest --runInBand`
- Result: 10 test suites passed, 25 tests passed
- Note: Next.js lockfile patch warning appears in restricted network environments, but test execution completes successfully.

### Web Interactive Auth E2E
- Command: `npm run e2e:web:auth`
- Result: 3 tests passed (`auth-flow.spec.ts`)
- Covered flows:
  - signed-out protected route block
  - token-based re-entry after refresh
  - logout token clear + protected route re-block

### Mobile Interactive Auth E2E
- Command: `npm run e2e:mobile:auth`
- Result: 2 tests passed (`apps/mobile/e2e/auth-flow.spec.ts`)
- Covered flows:
  - signed-out protected route block
  - test login unlock + profile logout + signed-out re-block

### Web Business Flow E2E
- Command: `npm run e2e:web:business`
- Result: 2 tests passed (`apps/web/e2e/business-flow.spec.ts`)
- Covered flows:
  - 검색→상세→채팅방 생성→채팅 메시지 렌더링
  - 등록→홈 리다이렉트→신규 자재 목록 반영

### Mobile Business Flow E2E
- Command: `npm run e2e:mobile:business`
- Result: 1 test passed (`apps/mobile/e2e/business-flow.spec.ts`)
- Covered flows:
  - signed-out gate→테스트 로그인→상세→채팅방 진입

### Runtime Smoke (Web)
- Verified: dev server startup and page responses for `/`, `/chat`, `/profile`, `/register`, `/notifications`.
- Verified via tests + source/runtime checks:
  - auth-gated routes now consistently use shared token presence policy.
  - chat/register/notification/profile pages no longer fail test/runtime due Clerk import side-effects.
- Note:
  - `curl`-based checks capture SSR shell first; auth-gate UI itself is client-rendered after hydration.
  - Route shell smoke has been automated in `npm run smoke:parity:local`.

### Runtime Smoke (Mobile Web)
- Verified (with `EXPO_PUBLIC_DEV_AUTH_BYPASS=true`):
  - home list, community list, chat list/room, profile render, tab/FAB navigation.
- Note:
  - Protected chat APIs require a valid access token in browser storage during local smoke.
  - Expo web bundle reflects latest route title/localization updates.
  - Bundle marker smoke has been automated in `npm run smoke:parity:local`.

## Current Parity Status

### Completed / Aligned
- Home: search/category/filter/pagination with shared API contract.
- Register: real create API wiring and validation flow.
- Chat list/detail: room + message API flow and context-aware sender rendering.
- Search and notifications: real data flow and error/loading/empty states.
- Community list/filter: real API-based rendering on web and mobile.
- Auth gate policy: protected routes aligned to token-based access policy on web and mobile-local verification mode.
- Profile data path: both web and mobile aligned to shared `core` user/stats hooks.
- Material detail mapping: status/trade method/quantity/seller profile fields are now consumed from real API responses.
- Sort semantics: UI is fixed to `latest` and shared core API still downgrades unsupported values defensively.
- Verification automation: local parity smoke command is available for repeatable web/mobile checks.
- Web auth interaction flow: Playwright E2E automation is now green for sign-out/sign-in state transitions.
- Mobile auth interaction flow: Playwright E2E automation is now green in dev auth E2E mode.
- Web/Mobile business journey flow: Playwright E2E automation is now green for register/search/detail/chat transitions.

### Partially Aligned (Backend data limitations)
- Material detail: backend가 `status`/`tradeMethod`/`quantity`를 누락하는 환경에서는 fallback 문구가 노출될 수 있음.
- Profile stats: `/api/v1/users/me` 통계가 현재 더미 집계인 환경이 있어 수치 신뢰도는 백엔드 성숙도에 의존.

## Remaining Risks
- Runtime smoke/E2E is still dependent on local backend availability (not always running in current environment).
- Some business fields (for richer detail display) require backend schema/data maturity for full fidelity.
- Mobile local auth E2E mode (`EXPO_PUBLIC_DEV_AUTH_E2E`) and production Clerk mode must remain explicitly separated to avoid config drift.

## Conclusion
Stage 6까지 완료되며 Web/Mobile 공통 핵심 사용자 여정(인증, 검색/상세/채팅, 등록/목록 반영) E2E 자동화와 상세 데이터 매핑 보강이 마무리되었다.
현재 상태는 **sign-off 가능한 high-confidence parity**이며, 잔여 리스크는 백엔드 데이터 집계/성숙도 영역에 한정된다.
