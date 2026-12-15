import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../../constants/theme';
import { formatBytes, toFaDigits } from '../../constants/format';
import { Button, Sheet } from '../ui';

export interface DeleteSheetProps {
  visible: boolean;
  count: number;
  /** Bytes on disk for the selected transfers, shown before files are deleted. */
  bytes: number;
  onClose: () => void;
  /** `false` removes from the list and keeps the files (undoable). `true` deletes the files. */
  onConfirm: (deleteFiles: boolean) => void;
  /** One more sentence under the first question, such as what else the removal does. */
  note?: string | null;
}

/** Remove keeps files and acts at once (the screen offers Undo). Deleting files asks again, with the size. */
export function DeleteSheet({ visible, count, bytes, onClose, onConfirm, note = null }: DeleteSheetProps) {
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!visible) setConfirming(false);
  }, [visible]);

  const noun = count === 1 ? '۱ دانلود' : `${toFaDigits(count)} دانلود`;
  const size = bytes > 0 ? formatBytes(bytes) : null;

  if (confirming) {
    return (
      <Sheet
        visible={visible}
        onClose={onClose}
        title={`${noun} و فایل‌ها پاک شوند؟`}
        subtitle={size ? `این کار ${size} را برای همیشه از دستگاهتان پاک می‌کند.` : 'این کار فایل‌های دانلودشده را برای همیشه پاک می‌کند.'}
      >
        <View style={styles.stack}>
          <Button label={size ? `پاک‌کردن ${size}` : 'پاک‌کردن فایل‌ها'} variant="danger" icon="trash" fullWidth onPress={() => onConfirm(true)} />
          <Button label="لغو" variant="ghost" fullWidth onPress={onClose} />
        </View>
      </Sheet>
    );
  }

  return (
    <Sheet visible={visible} onClose={onClose} title={`${noun} حذف شود؟`} subtitle={note ? `فایل‌های دانلودشده می‌توانند روی دستگاهتان بمانند یا آن‌ها هم پاک شوند. ${note}` : 'فایل‌های دانلودشده می‌توانند روی دستگاهتان بمانند یا آن‌ها هم پاک شوند.'}>
      <View style={styles.stack}>
        <Button label="حذف (نگه‌داشتن فایل‌ها)" variant="secondary" fullWidth onPress={() => onConfirm(false)} />
        <Button label="حذف و پاک‌کردن فایل‌ها" variant="danger" icon="trash" fullWidth onPress={() => setConfirming(true)} />
        <Button label="لغو" variant="ghost" fullWidth onPress={onClose} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ stack: { gap: spacing.sm } });
