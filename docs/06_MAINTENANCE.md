# 6. 유지보수 가이드 (Maintenance Guide)

## 6.1 트러블슈팅 (Troubleshooting)

### 자주 발생하는 이슈

**1. "Module not found" 또는 의존성 에러**
- 원인: 패키지 설치가 제대로 되지 않았거나 심볼릭 링크 문제.
- 해결:
  ```bash
  rm -rf node_modules
  rm -rf apps/*/node_modules packages/*/node_modules
  npm install
  ```

**2. Metro Bundler 캐시 문제 (Mobile)**
- 원인: 이전 빌드 캐시가 남아있어 코드 변경사항이 반영되지 않음.
- 해결:
  ```bash
  npm run start --workspace=mobile -- --reset-cache
  ```

**3. Next.js 빌드 에러**
- 원인: 타입 에러 또는 ESLint 규칙 위반.
- 해결: 에러 로그를 확인하고 `npm run lint` 및 `npm run check-types`로 사전 검사 수행.

---

## 6.2 의존성 관리 및 업데이트

### 버전 업그레이드 전략
- **Expo & React Native**: Expo SDK 버전에 맞춰 React Native 버전을 **엄격하게** 유지해야 합니다.
  - 참고: [Expo SDK Version Compatibility](https://docs.expo.dev/versions/latest/)
- **Next.js**: 마이너 업데이트는 비교적 안전하나, 메이저 업데이트 시 [Next.js Upgrade Guide](https://nextjs.org/docs/upgrading)를 참고하세요.

### 보안 패치
- `npm audit` 명령어를 주기적으로 실행하여 보안 취약점을 점검하세요.
- `npm audit fix`로 자동 수정 가능한 취약점을 해결하세요.

---

## 6.3 성능 튜닝 가이드

### 웹 (Web)
- **이미지 최적화**: `next/image` 컴포넌트를 사용하여 이미지 사이즈를 자동 조절하고 포맷을 최적화(WebP)하세요.
- **코드 스플리팅**: 동적 import (`next/dynamic`)를 활용하여 초기 번들 사이즈를 줄이세요.

### 모바일 (Mobile)
- **리스트 최적화**: 긴 리스트는 `FlatList` 또는 `FlashList`를 사용하고 `getItemLayout`을 구현하세요.
- **이미지 캐싱**: `expo-image` 라이브러리를 사용하여 이미지를 캐싱하고 성능을 높이세요.

### 데이터 페칭 (React Query)
- `staleTime`과 `gcTime`을 적절히 설정하여 불필요한 API 호출을 줄이세요.
- 자주 변경되지 않는 데이터(예: 카테고리 목록)는 `staleTime`을 길게(예: 1시간) 설정하세요.
