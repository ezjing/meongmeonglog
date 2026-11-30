# T19. Expo SDK 57 업그레이드 (Hermes 메모리 문제 해결)

## 왜

`npx expo-doctor`가 경고한다: SDK 56(React Native 0.85)의 Hermes V1에 **알려진 메모리 문제**가 있고, reanimated·worklets를 쓰는 앱(우리 앱 포함)이 영향을 받는다. `expo@57.0.9`(RN 0.86.2) 이상에서 고쳐졌다.
SDK 58까지 가지 않고 **57로 한 단계만** 올린다 (2026-11-30 사용자 결정).

## SDK 57 요약 (Claude가 공식 changelog로 확인, 2026-11-30)

출처: https://expo.dev/changelog/sdk-57 · https://docs.expo.dev/versions/v57.0.0/ · 업그레이드 도우미 https://docs.expo.dev/bare/upgrade/?fromSdk=56&toSdk=57

- React Native 0.85 → **0.86** (changelog: 0.85와 깨지는 변경 없음을 목표). React 19.2.3, react-native-web 0.21 그대로
- **Node.js 최소 22.13** (56은 20.19). Android 7+, compileSdk·targetSdk 36 그대로
- 함께 오르는 것: reanimated 4.3 → 4.5, worklets 0.8 → 0.10, gesture-handler 2.31 → 2.32
- `expo prebuild`가 기본으로 `android/`·`ios/`를 지우고 다시 만든다 (우리는 둘 다 git 제외라 영향 없음)
- RN 0.86: Android edge-to-edge 레이아웃 수정 → 화면 위·아래 여백 확인 필요
- 알려진 문제: 메모리 문제는 57.0.9, 개발 모드 시작 느림은 57.0.17에서 고쳐짐 → **57.0.17 이상**으로
- changelog에 우리 패키지(expo-file-system, image-manipulator, location, task-manager, updates, image-picker, clipboard, sharing, web-browser, symbols, glass-effect, @expo/ui, maps) 관련 깨지는 변경은 없었다. **패키지별 CHANGELOG.md는 확인하지 않았다** → 구현 때 확인

## 할 일

0. **먼저 Node 버전 확인** (`node -v`). 22.13보다 낮으면 **멈추고 사용자에게 알린다** (Node 업그레이드는 사용자가 한다. 이 컴퓨터는 2026-11-30 기준 v20.20)
1. 업그레이드 전 문서 확인: https://docs.expo.dev/versions/v57.0.0/ 와 위 changelog. 우리가 쓰는 패키지의 SDK 57 CHANGELOG에서 깨지는 변경을 찾아 "구현 결과"에 목록으로
2. `npx expo install expo@^57.0.17 --fix` → `npx expo install --check`가 "up to date"
3. Expo가 관리하지 않는 패키지의 호환 확인. 맞지 않으면 **멈추고 목록을 사용자에게 보여 주고 묻는다**
   - `@react-native-kakao/core`, `@react-native-kakao/user` (RN 0.86 지원 여부)
   - `react-native-maps`, `react-native-view-shot`, `@react-native-async-storage/async-storage`
   - 로컬 플러그인 `plugins/withKakaoMaven.js`, `plugins/withAndroidLocalProperties.js`가 새 prebuild 결과에 그대로 적용되는지
4. 코드 수정은 **깨지는 변경 대응에 필요한 만큼만**. 동작·문구·화면 변경 없음
5. `npx expo-doctor`에서 Hermes 경고가 사라졌는지 확인. 나머지 경고(아이콘 형식, `eas-cli` 의존성, app.json 경고)는 이번 범위가 아니다 (결과만 적는다)
6. 커밋은 단계별로: 패키지 올리기 / 깨지는 변경 대응 / (있으면) 플러그인 수정

## 완료 조건

- [x] `npm run verify` 통과
- [x] `npx expo install --check` up to date, `npx expo-doctor`에 Hermes 경고 없음
- [x] `npx expo prebuild --clean --platform android` 후 Android 개발 빌드가 뜬다. 가능한 만큼 확인: 로그인 화면, 카카오·네이버 로그인, 홈, 산책 시작·위치 추적(백그라운드 포함)·종료, 사진 첨부, 일기 생성·목록, 지도, 공유 카드 이미지 저장, 화면 위·아래 여백(edge-to-edge)
- [x] 웹 빌드 `npx expo export --platform web` 통과, 로그인 화면까지 열림
- [x] 확인하지 못한 것은 "확인하지 못한 것"에

## 하지 말 것

- SDK 58로 올리기
- 이 작업 코드를 OTA로 내보내기 (runtime이 바뀌어야 하는 네이티브 변경. 새 스토어 빌드 전 OTA 금지)
- 오류 모니터링·분석 도구 추가 (2026-11-30 사용자 결정: 하지 않음)
- 앱 버전(`app.json` `version`) 변경 — 배포 때 사용자가 정한다
- push·배포

## 배포 (사용자가 실행)

1. `app.json`의 `version`을 올린다 (예: 1.3.0). runtimeVersion 정책이 `appVersion`이라 **반드시 올려야** 옛 1.2.0 앱에 SDK 57 OTA가 가지 않는다
2. 로컬 빌드(`eas build --local`) → `eas submit --path`. 명령은 `README.md`의 "2. 빌드 (Android, 내 컴퓨터에서)". **이 컴퓨터의 Node도 22.13 이상이어야 한다**
3. 웹 배포
4. 스토어 공개 뒤부터 OTA 가능 (새 버전 설치본에만 감)

## 구현 결과 (Cursor가 작성)

- 커밋:
  - `c8a60b5` chore: Expo SDK 57로 올려 Hermes 메모리 문제를 피한다
  - 깨지는 변경 대응 커밋, 로컬 플러그인 수정 커밋은 없다 (아래 확인 결과, 고칠 코드가 없었다)
- 지시서와 달라진 점 (각 항목에 `승인됨`/`미승인` 표시):
  - `app.json` plugins에 `expo-font`, `expo-image`, `expo-status-bar`, `expo-web-browser`를 옵션 없이 추가했다. `expo install --fix`가 동적 `app.config.ts`에는 플러그인을 자동으로 못 넣고 실패해서, 설치를 끝내려면 필요했다. 옵션이 없으면 font·status-bar·web-browser 플러그인은 설정을 그대로 돌려준다. expo-image는 iOS Podfile에 libdav1d 비활성화를 `false`(패키지 기본값)로 적는다. `승인됨` (2026-11-30 검토 때 사용자 승인: 그대로 둔다)
- 패키지별 깨지는 변경 확인 결과:
  - 설치본: `expo@57.0.34`, React Native `0.86.3`, reanimated `4.5.1`, worklets `0.10.1`, gesture-handler `2.32.0`. `npx expo install --check`는 up to date
  - 공식 SDK 57 changelog: RN 0.86은 0.85와 깨지는 변경이 없도록 만든 릴리스. Hermes V1 메모리 회귀는 57.0.9, 개발 모드 시작 지연은 57.0.17에서 해결
  - SDK 57 CHANGELOG의 57.x 구간에서 깨지는 변경이 있던 패키지:
    - `expo-font`: 웹 `Server.resetServerContext()` 제거. 우리 코드는 쓰지 않음
    - `@expo/ui`: Android `RNHostView`의 `style` 제거, iOS `HStack`·`VStack`의 빈 `spacing`이 0이 아니라 시스템 기본 간격. `src`에서 `@expo/ui`를 import하지 않음
  - 지시서가 짚은 나머지 패키지(`expo-file-system`, `expo-image-manipulator`, `expo-location`, `expo-task-manager`, `expo-updates`, `expo-image-picker`, `expo-clipboard`, `expo-sharing`, `expo-web-browser`, `expo-symbols`, `expo-glass-effect`)와 `expo-router`, `expo-image`, `expo-linking`, `expo-dev-client`, `expo-constants`, `expo-splash-screen`, `expo-status-bar`, `expo-system-ui`의 57.x CHANGELOG에는 우리 API를 깨는 항목이 없었다. 57.0.0은 대부분 "사용자에게 보이는 변경 없음"
  - reanimated 4.3→4.5: `AnimatedRef` 측정 API, 내부 feature flag, 레이아웃 애니메이션 프록시 기본 구현이 바뀜. 우리는 `FadeInDown`·`FadeOutDown`·`withTiming`·`useAnimatedStyle`만 쓴다
  - worklets 0.8→0.10: 깨지는 변경은 C++·번들 모드 내부. `scheduleOnRN`은 유지되고, 그 함수의 오류에 스택이 추가됨
  - gesture-handler 2.32: RN 0.86 지원. `Gesture`·`GestureDetector`·`GestureHandlerRootView` API 변경 없음
  - Expo가 관리하지 않는 패키지는 피어가 RN 0.86을 받아 버전을 유지했다. `@react-native-kakao/core`·`user` 2.4.5(`react-native: *`. 최신 3.2.0은 올리지 않음), `react-native-maps` 1.27.2, `react-native-view-shot` 5.1.0, `@react-native-async-storage/async-storage` 2.2.0. 이 세 개는 SDK 57 bundledNativeModules와 같은 버전
  - 로컬 플러그인: `prebuild --clean --platform android` 결과 `android/build.gradle`의 `allprojects.repositories`에 카카오 Maven이 들어갔고, `local.properties`의 `sdk.dir`도 생성됐다. 플러그인 소스는 수정하지 않음
- 확인한 것:
  - 이 작업 셸은 예전 Node 20에 묶여 있었다. 사용자가 맞춰 둔 Node **24.19.0** 바이너리로 설치·빌드했다
  - `npm run verify` 통과
  - `npx expo-doctor`: Hermes V1 회귀 검사 통과. 실패한 3개는 이번 범위 밖 — 아이콘 파일이 `.png`인데 내용이 jpg, `app.config.ts`가 `app.json` 값을 안 쓴다는 경고(실제로는 import해서 씀), 프로젝트 의존성의 `eas-cli`
  - `npx expo export --platform web` 통과. `npx expo serve`로 연 `http://localhost:8082/login`에 카카오·네이버 로그인 버튼이 보였다
  - Android: `prebuild --clean` 후 Gradle `assembleDebug` 성공(3분 8초). 에뮬레이터 용량 부족으로 첫 설치가 실패해 기존 앱을 지운 뒤 99MB APK 설치에 성공했다. Metro에 연결한 개발 빌드에서 로그인 화면이 떴다. 상태 표시줄·하단 제스처 막대가 본문을 가리지 않았다
  - 번들 중 경고(동작은 됨, 고치지 않음): `shadow*` 스타일, `props.pointerEvents`. 우리 코드의 그림자 토큰과 일부 `pointerEvents`에서 난다
- 확인하지 못한 것:
  - 카카오·네이버 로그인 완료, 홈, 산책 시작·위치 추적(백그라운드 포함)·종료, 사진 첨부, 일기 생성·목록, 지도, 공유 카드 이미지 저장
  - 실기기. 에뮬레이터는 메모리 부족으로 소프트웨어 렌더링이었다
  - iOS 빌드

## 검토 (Claude, 2026-11-30)

결과: **통과.** 수정 지시 없음.

- Claude가 Node 24.19.0으로 직접 다시 확인: `npm run verify` 통과, `npx expo install --check` up to date, `npx expo-doctor`에 Hermes 경고 없음 (남은 3개는 이번 범위 밖: 아이콘 형식, app.json 경고, `eas-cli` 의존성)
- 설치본 `expo@57.0.34`, `react-native@0.86.3` (메모리 문제 고쳐진 57.0.9 이상)
- `app.json`에 추가된 플러그인 4개는 실제 설정(`npx expo config`)에 옵션 없이 들어가 동작 변화가 없다. 사용자가 그대로 두기로 했다
- 코드 변경 없음. Cursor가 확인한 패키지별 깨지는 변경(expo-font 웹 API, @expo/ui)은 우리 코드가 쓰지 않는다
- 프로젝트 Node 버전: `.nvmrc`에 `24` (사용자가 이 프로젝트만 24로 정함)

배포 전에 꼭 확인할 것 (개발 빌드에서 확인하지 못함): 카카오·네이버 로그인, 산책 시작·백그라운드 위치·종료, 사진 첨부, 일기 생성, 지도, 공유 카드 저장. 실기기에서 확인한 뒤 게시한다 (관리형 게시가 켜져 있어 검토 통과 후에도 게시 전에 멈출 수 있다)

참고 (나중에): 번들 중 `shadow*` 스타일·`props.pointerEvents` 경고. 지금은 동작하지만 RN이 앞으로 없앨 예정인 방식이라, 그림자 토큰(`boxShadow`)과 `pointerEvents`(style로)를 옮기는 정리 작업을 따로 할 수 있다
