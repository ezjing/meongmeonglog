# T18. 일기 목록 썸네일에 작은 사본(`_small.jpg`) 쓰기

## 왜

일기 목록·홈의 썸네일은 46~수십 px인데, 지금은 산책 사진 **원본(긴 변 1600px)** 을 내려받는다. 사진이 많아질수록 목록이 느리고 데이터를 많이 쓴다.
산책 사진을 올릴 때 Groq용 **긴 변 768px 사본**(`<번호>_small.jpg`)을 이미 함께 저장하고 있으므로(2026-11-23 이후), 썸네일은 이 사본을 쓴다. DB·서버 변경 없음.

## 지금 구조 (참고)

- 업로드: `src/entities/walk/api/walkApi.ts`가 원본 `${ownerId}/${walkId}/${i}.jpg`와 사본 `${i}_small.jpg`를 올린다. 사본 업로드는 실패해도 무시한다 → **사본이 없는 사진이 있을 수 있다** (2026-11-23 이전 사진 포함)
- 서버의 같은 규칙: `supabase/functions/_shared/groq.ts`의 `smallJpegUrl()` (`.jpg`로 끝날 때만, 이미 `_small`이면 null, 쿼리 문자열 유지)
- 썸네일 표시: `src/entities/diary/ui/DiaryThumbnail.tsx` ← `src/entities/diary/lib/diaryThumbnail.ts`의 `resolveDiaryThumbnail()`
  - `diary.thumbnailUrl`(서버의 첫 사진 원본 주소) 또는 `pendingPhotosByWalkId`(아직 업로드 전, **기기 안 로컬 주소**)

## 할 일

1. 원본 주소 → 사본 주소 함수를 **`entities/walk`** 에 둔다 (사진 저장 규칙은 walk가 안다)
   - 예: `src/entities/walk/lib/walkPhotoUrl.ts`의 `walkPhotoSmallUrl(imageUrl: string): string | null`
   - 규칙은 서버 `smallJpegUrl()`과 같게. 두 곳에 "서로 같은 규칙" 동기화 주석
   - `http(s)`로 시작하지 않는 주소(기기 안 로컬 사진 `file://` 등)는 null
   - `entities/walk/@x/diary.ts`에 export 추가 (diary가 사용)
   - 업로드 경로(`walkApi.ts`의 `_small.jpg` 문자열)도 같은 상수·함수를 쓰게 정리할 수 있으면 정리 (동작 변경 없이)
2. `DiaryThumbnail`이 사본 주소를 먼저 보여 주고, **불러오기 실패(`expo-image`의 `onError`)면 원본 주소로 바꿔** 다시 보여 준다
   - 사본 주소가 null이면 처음부터 원본
   - 실패 후 원본으로 바꾼 상태는 그 썸네일 안에서만 기억 (전역 캐시·새 저장소 만들지 않음)
   - 목록 스크롤로 다시 그려질 때 매번 실패 → 원본으로 깜빡이는지 확인하고, 심하면 멈추고 사용자에게 알린다
3. **바꾸지 않는 곳:** 일기 상세 사진 캐러셀(`WalkPhotoCarousel`), 크게 보기, 공유 일기 화면, 공유 미리보기 이미지(`src/app/+middleware.ts`), Groq 호출 → 모두 원본 그대로
4. 앱·웹 모두 같은 코드로 동작 (플랫폼 분기 없음)

## 완료 조건

- [ ] `npm run verify` 통과
- [ ] 웹(`npx expo start --web` 또는 `npx expo export --platform web`)에서 일기 목록을 열었을 때 네트워크 요청이 `_small.jpg`로 간다 (확인한 방법을 "구현 결과"에)
- [ ] 사본이 없는 사진(예: 2026-11-23 이전 일기, 또는 주소를 일부러 틀리게 한 경우)도 썸네일이 원본으로 보인다
- [ ] 산책 직후 업로드 전(로컬 사진) 썸네일이 예전처럼 보인다

## 하지 말 것

- DB 마이그레이션, Edge Function 변경, 새 패키지
- 썸네일 크기·모양·문구 변경
- 원본 주소를 쓰는 다른 화면 변경
- push·배포

## 배포 (사용자가 실행)

웹 배포 + OTA (JS만 바뀜. 1.2.0 설치본에 감). 명령은 `docs/handoff.md` 5장.

## 구현 결과 (Cursor가 작성)

- 커밋:
  - `fd8c4fb` feat: 산책 사진 작은 사본 주소 규칙을 walk에 둔다
  - `df44c63` feat: 일기 목록 썸네일은 작은 사본을 먼저 보여 준다
- 지시서와 달라진 점 (각 항목에 `승인됨`/`미승인` 표시):
  - 코드는 지시서와 같다. 업로드 경로는 `walkPhotoSmallStoragePath`가 만든다 (`0.jpg` → `0_small.jpg`). 서버 `smallJpegUrl()` 본문은 그대로이고 동기화 주석만 달았다. Edge Function 배포는 필요 없다
  - 문서 커밋에, 이 작업 전에 저장되지 않았던 목록 수정이 함께 들어간다. T16은 `완료 (배포됨)`, T19 행, 결정 표(오류 모니터링·분석 도구는 하지 않음, 다음 스토어 빌드는 T19). T19 지시서 파일도 표 링크가 있게 넣었다. `미승인`
- 확인한 것:
  - 각 커밋 전에 `npm run verify` 통과
  - 주소 함수: `https` 원본은 `_small.jpg`(쿼리 유지, 대문자 `.JPG`도 `.jpg`), 이미 `_small`·`.jpeg`·`.png`·`file://`·`content://`는 null. 저장 경로 `owner/walk/0.jpg`는 `owner/walk/0_small.jpg`
  - 웹 `http://localhost:8082`에서 `DiaryThumbnail`만 모아 둔 확인용 화면(지웠고 커밋하지 않음). 네트워크에 `Cat03_small.jpg`가 먼저 가고, 그 주소가 없으면 `Cat03.jpg`로 바뀌어 고양이 사진이 보였다. `file:///tmp/dog.jpg`와 업로드 전 `file:///tmp/pending.jpg`는 `_small`로 바뀌지 않았다
  - 그 목록을 맨 아래까지 내렸다가 맨 위로 올려도, 한 번 원본으로 바뀐 칸은 원본 주소를 유지했다. 빈 칸으로 깜빡이지 않았다. 그래서 실패 주소를 기억하는 전역 저장소는 만들지 않았다
  - 홈·리스트·달력은 모두 `DiaryListCard` → `DiaryThumbnail`이다. 상세 캐러셀·크게 보기·공유 화면·공유 미리보기·Groq 호출은 그대로다
- 확인하지 못한 것:
  - 로그인된 일기 목록. 개발용 로그인이 꺼져 있고 이 브라우저에는 세션이 없어 리스트 화면까지 가지 못했다
  - 사본 파일이 실제로 있는 사진. 확인용 주소는 사본이 없어서 원본으로 넘어갔다. 사본이 있으면 실패 콜백이 없어 사본 주소에 남는다
  - 산책 직후 기기 안 사진이 화면에 그려지는지. 웹은 `file://`를 그리지 못해 자리 색만 보였고, 요청 주소는 예전과 같은 `file://`였다
  - Android 실기기에서 긴 목록을 멀리 스크롤했다가 돌아올 때. 웹 목록은 화면 밖 칸을 지우지 않아 다시 그리지 않았다
- push·웹 배포·OTA는 하지 않았다. 배포는 웹 + OTA (JS만, 1.2.0 설치본). 명령은 `docs/handoff.md` 5장. Edge Function은 배포하지 않는다

## 검토 (Claude, 2026-11-30)

결과: **통과.** 수정 지시 없음.

- 주소 규칙이 서버 `smallJpegUrl()`과 같고, 업로드 경로도 같은 함수로 만든다. 로컬 사진(`file://`)은 바꾸지 않는다
- 사본이 실패한 썸네일만 원본으로 바꾸고, 다시 그려지면 사본을 다시 시도한다 (전역 저장소 없음)
- Claude가 운영 저장소로 직접 확인
  - 최근 사진(2026-11-29): 사본이 있고 크기가 원본의 약 30% (예: 470KB → 147KB, 703KB → 191KB)
  - 사본이 없는 옛 사진(2026-06-30): 사본 주소가 400(JSON)을 돌려준다 → 이미지 불러오기 실패 → 원본으로 바뀌는 경로
- `npm run verify` 통과
- 문서 커밋에 함께 들어간 T16·T19·결정 표 변경(`미승인`)은 Claude가 미리 써 둔 것이라 그대로 둔다

참고: 사본이 없는 옛 사진은 목록이 다시 그려질 때마다 실패 요청이 한 번 먼저 간다. 옛 사진이 많지 않아 그대로 둔다.
