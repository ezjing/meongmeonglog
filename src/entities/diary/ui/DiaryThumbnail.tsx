import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { walkPhotoSmallUrl, type WalkPhoto } from '@/entities/walk/@x/diary';
import { colors, radius } from '@/shared/config/theme';

import { resolveDiaryThumbnail } from '../lib/diaryThumbnail';
import type { DiaryListItem } from '../model/types';

const DEFAULT_SIZE = 46;

interface DiaryThumbnailProps {
  diary: Pick<DiaryListItem, 'walkId' | 'thumbnailUrl'>;
  pendingPhotosByWalkId?: Record<string, WalkPhoto[]>;
  size?: number;
  style?: ViewStyle;
}

export function DiaryThumbnail({
  diary,
  pendingPhotosByWalkId = {},
  size = DEFAULT_SIZE,
  style,
}: DiaryThumbnailProps) {
  const originalUrl = resolveDiaryThumbnail(diary, pendingPhotosByWalkId);
  const smallUrl = originalUrl ? walkPhotoSmallUrl(originalUrl) : null;
  // 사본이 없으면(404 등) 이 썸네일만 원본으로 바꾼다. 목록이 다시 그려지면 사본을 다시 시도한다.
  const [failedSmallUrl, setFailedSmallUrl] = useState<string | null>(null);
  const thumbUrl = smallUrl && failedSmallUrl !== smallUrl ? smallUrl : originalUrl;

  return (
    <View style={[styles.thumb, { width: size, height: size, borderRadius: radius.cardSm }, style]}>
      {thumbUrl ? (
        <Image
          source={{ uri: thumbUrl }}
          style={{ width: size, height: size, borderRadius: radius.cardSm }}
          contentFit="cover"
          onError={() => {
            if (smallUrl && thumbUrl === smallUrl) setFailedSmallUrl(smallUrl);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: {
    backgroundColor: colors.surfacePlaceholder,
    overflow: 'hidden',
  },
});
