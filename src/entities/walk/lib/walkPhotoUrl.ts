/**
 * 원본 JPEG 이름을 사본 이름으로 바꾼다.
 * 서버 `supabase/functions/_shared/groq.ts`의 `smallJpegUrl()`과 서로 같은 규칙
 * (`.jpg`만, 이미 `_small`이면 null, 쿼리 문자열 유지).
 */
function toSmallJpegUrl(imageUrl: string): string | null {
  const match = imageUrl.match(/^(.*?)(\.jpg)(\?.*)?$/i);
  if (!match || match[1].endsWith('_small')) return null;
  return `${match[1]}_small.jpg${match[3] ?? ''}`;
}

/**
 * 공개 http(s) 원본 주소의 사본 주소. 기기 안 로컬 사진(`file://` 등)은 null.
 * 이름 규칙은 서버 `smallJpegUrl()`과 서로 같다.
 */
export function walkPhotoSmallUrl(imageUrl: string): string | null {
  if (!/^https?:\/\//i.test(imageUrl)) return null;
  return toSmallJpegUrl(imageUrl);
}

/** 스토리지 경로 `0.jpg` → `0_small.jpg`. 이름 규칙은 `walkPhotoSmallUrl`과 같다. */
export function walkPhotoSmallStoragePath(storagePath: string): string | null {
  return toSmallJpegUrl(storagePath);
}
