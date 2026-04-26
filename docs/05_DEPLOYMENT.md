# 5. 배포 프로세스 (Deployment Process)

## 5.1 웹 애플리케이션 (Next.js) - Vercel

웹 애플리케이션은 **Vercel**을 통해 배포하는 것을 권장합니다.

### 배포 단계
1.  **Vercel 프로젝트 생성**: Vercel 대시보드에서 `Add New Project` 클릭.
2.  **레포지토리 연결**: GitHub 레포지토리(`surplus-hub-react`) 선택.
3.  **Monorepo 설정**:
    - Root Directory: `apps/web` (또는 Vercel이 자동으로 Turborepo 감지)
    - Build Command: `cd ../.. && npx turbo run build --filter=web` (Turborepo 기본 설정 사용 시 생략 가능)
4.  **환경 변수 설정**: `.env.local`의 내용을 Vercel 환경 변수에 등록.
5.  **Deploy**: `Deploy` 버튼 클릭.

### 자동 배포 (CI/CD)
- `main` 브랜치에 푸시되면 Vercel이 자동으로 빌드 및 배포를 시작합니다.
- PR 생성 시 Preview 배포가 자동으로 생성됩니다.

---

## 5.2 모바일 애플리케이션 (Expo) - EAS Build

모바일 앱은 **Expo Application Services (EAS)** 를 사용하여 빌드 및 배포합니다.

### 사전 준비
1.  **EAS CLI 설치**: `npm install -g eas-cli`
2.  **Expo 로그인**: `eas login`
3.  **프로젝트 설정**: `eas.json` 설정 확인 (없을 경우 `eas build:configure` 실행)

### 빌드 및 배포 단계
1.  **Android 빌드**:
    ```bash
    cd apps/mobile
    eas build --platform android --profile preview
    ```
2.  **iOS 빌드**:
    ```bash
    cd apps/mobile
    eas build --platform ios --profile preview
    ```
3.  **프로덕션 배포**:
    ```bash
    eas build --platform all --profile production
    ```
    - 빌드 완료 후 `.apk` (Android) 및 `.ipa` (iOS) 파일이 생성됩니다.
    - `eas submit` 명령어로 스토어에 자동 제출할 수 있습니다.

---

## 5.3 배포 체크리스트 (Checklist)

### 공통
- [ ] `npm run lint` 및 `npm run check-types` 통과 확인.
- [ ] `.env` 환경 변수가 배포 환경(Vercel/EAS)에 올바르게 설정되었는지 확인.
- [ ] 불필요한 `console.log` 제거.

### 웹 (Web)
- [ ] 빌드 최적화 확인 (`npm run build` 로컬 테스트).
- [ ] SEO 메타 태그 확인.

### 모바일 (Mobile)
- [ ] `app.json`의 `version` 및 `buildNumber` 업데이트.
- [ ] 앱 아이콘 및 스플래시 스크린 리소스 확인.
