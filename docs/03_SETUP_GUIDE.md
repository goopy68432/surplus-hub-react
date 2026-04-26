# 3. 개발 환경 설정 가이드 (Setup Guide)

## 3.1 사전 요구사항 (Prerequisites)

- **Node.js**: v18.0.0 이상 (LTS 버전 권장)
- **Package Manager**: npm (v10+ 권장) 또는 pnpm
- **Mobile Development**:
  - **iOS**: macOS + Xcode 설치 필요
  - **Android**: Android Studio + SDK 설치 필요
  - **Expo Go**: 실제 기기 테스트 시 모바일 기기에 앱 설치

## 3.2 설치 및 실행 (Installation & Running)

### 1. 레포지토리 클론
```bash
git clone <repository-url>
cd surplus-hub-react
```

### 2. 의존성 설치
루트 디렉토리에서 다음 명령어를 실행하여 모든 워크스페이스의 의존성을 설치합니다.
```bash
npm install
# 또는 pnpm install
```

### 3. 환경 변수 설정 (.env)
각 앱 폴더(`apps/web`, `apps/mobile`)에 `.env` 파일을 생성해야 합니다.

**apps/web/.env.local 예시:**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

**apps/mobile/.env 예시:**
```env
EXPO_PUBLIC_API_URL=http://<YOUR_IP_ADDRESS>:8000
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

### 4. 프로젝트 실행

**웹 (Next.js) 실행:**
```bash
npm run dev --workspace=web
# 브라우저에서 http://localhost:4000 접속 (포트 확인 필요)
```

**모바일 (Expo) 실행:**
```bash
npm run start --workspace=mobile
# QR 코드가 나타나면 Expo Go 앱으로 스캔 또는 'i'를 눌러 iOS 시뮬레이터 실행
```

---

## 3.3 디버깅 및 문제 해결

### 의존성 충돌 해결
Turborepo 환경에서 의존성 버전 충돌이 발생할 경우:
```bash
# node_modules 전체 삭제 후 재설치
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules
npm install
```

### 모바일 연결 문제
- API 요청이 실패할 경우, 모바일 기기와 개발 서버(API 서버)가 **동일한 Wi-Fi 네트워크**에 있는지 확인하세요.
- `localhost` 대신 PC의 내부 IP 주소(예: `192.168.0.x`)를 사용해야 합니다.

### Lint & Type Check
코드 푸시 전 전체 검사를 수행하세요.
```bash
npm run lint
npm run check-types
```
