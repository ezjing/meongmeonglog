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

- [ ] `npm run verify` 통과
- [ ] `npx expo install --check` up to date, `npx expo-doctor`에 Hermes 경고 없음
- [ ] `npx expo prebuild --clean --platform android` 후 Android 개발 빌드가 뜬다. 가능한 만큼 확인: 로그인 화면, 카카오·네이버 로그인, 홈, 산책 시작·위치 추적(백그라운드 포함)·종료, 사진 첨부, 일기 생성·목록, 지도, 공유 카드 이미지 저장, 화면 위·아래 여백(edge-to-edge)
- [ ] 웹 빌드 `npx expo export --platform web` 통과, 로그인 화면까지 열림
- [ ] 확인하지 못한 것은 "확인하지 못한 것"에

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
- 지시서와 달라진 점 (각 항목에 `승인됨`/`미승인` 표시):
- 패키지별 깨지는 변경 확인 결과:
- 확인한 것:
- 확인하지 못한 것:
