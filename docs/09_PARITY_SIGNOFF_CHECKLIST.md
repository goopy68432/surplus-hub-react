# Flutter Parity Sign-off Checklist

- 기준일: 2026-02-09
- 기준 소스(SoT): `surplus-hub-flutter`
- 대상: `surplus-hub-react` (`apps/web`, `apps/mobile`, `packages/core`)

## Gate Status

| Gate | 상태 | 증빙 |
| :--- | :--- | :--- |
| Gate A (타입/테스트) | 완료 | `npm run check-types`, `cd apps/web && npx jest --runInBand`, `cd apps/mobile && npx tsc --noEmit` |
| Gate B (데이터 계약) | 완료(조건부) | 실API 연동 완료, 상세 필드 매핑 확장(상태/거래방식/수량/판매자 프로필), 정렬 정책 `latest` 단일 노출 고정 |
| Gate C (기능 패리티) | 완료(조건부) | 핵심 플로우 정렬 완료, Web/Mobile 상세 화면의 fallback 축소 적용 |
| Gate D (통합 시나리오) | 완료 | `npm run smoke:parity:local`, `npm run e2e:web:auth`, `npm run e2e:mobile:auth`, `npm run e2e:web:business`, `npm run e2e:mobile:business` 통과 |

## Must Match Checklist

| 항목 | Web | Mobile | 비고 |
| :--- | :--- | :--- | :--- |
| 홈 탐색(검색/카테고리/페이징) | ✅ | ✅ | 공통 `useMaterials` |
| 정렬 정책(`latest`) | ✅ | ✅ | Web/Mobile 모두 `최신순` 단일 노출 + Core 정규화 |
| 등록(필수값/수량/거래방식) | ✅ | ✅ | `DIRECT`/`DELIVERY` 매핑 |
| 채팅 목록/상세/전송 | ✅ | ✅ | 상세→채팅 컨텍스트 진입 |
| 커뮤니티 목록/필터 | ✅ | ✅ | 실API 기반 |
| 알림(미읽음 필터) | ✅ | ✅ | 채팅방 미읽음 집계 기반 |
| 프로필(신뢰/통계 데이터 경로) | ✅ | ✅ | 공통 `useCurrentUser`/`useUserStats` |
| 인증 가드 정책 | ✅ | ✅ | Web 토큰 기반 가드, Mobile SignedIn/SignedOut + dev bypass |

## Smoke Commands

```bash
# 1) 타입/테스트
npm run check-types
cd apps/web && npx jest --runInBand
cd ../mobile && npx tsc --noEmit

# 2) 로컬 런타임 스모크(웹/모바일 웹 서버 실행 후)
cd ../..
npm run smoke:parity:local
```

## Residual Backlog (Backend Ownership)

1. `/api/v1/users/me` 통계값이 더미(0) 기반인 환경에서 실제 집계값 제공 필요
2. 향후 백엔드가 `distance`/`popular` 정렬을 공식 지원하면 UI 노출 재검토
