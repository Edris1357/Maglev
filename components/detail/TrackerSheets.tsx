import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, touch, type } from '../../constants/theme';
import { Button, Sheet, TextField } from '../ui';

interface AddProps {
  visible: boolean;
  onClose: () => void;
  /** True while `addTrackers` is in flight. */
  busy: boolean;
  /** The text in the box. The machine owns it. */
  text: string;
  onTextChange: (text: string) => void;
  /** The message under the field: a bad line, an empty paste, or the engine's answer. */
  error: string | null;
  /** How many addresses the paste holds that will be added. */
  count: number;
  onSubmit: () => void;
}

/** افزودن ردیاب: paste one address per line. A bad line names itself and blocks the whole add. */
export function AddTrackerSheet({ visible, onClose, busy, text, onTextChange, error, count, onSubmit }: AddProps) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);

  return (
    <Sheet
      visible={visible}
      onClose={() => !busy && onClose()}
      title="افزودن ردیاب"
      subtitle="هر خط یک نشانی. از http:// یا https:// یا udp:// استفاده کنید."
    >
      <TextField
        onSurface
        value={text}
        onChangeText={onTextChange}
        mono
        multiline
        minLines={4}
        maxLines={8}
        autoFocus
        keyboardType="url"
        editable={!busy}
        placeholder={'udp://tracker.example.org:1337/announce\nhttps://tracker.example.org/announce'}
        error={error ?? undefined}
        accessibilityLabel="نشانی‌های ردیاب، هر خط یکی"
      />
      <View style={s.actions}>
        <Button label="لغو" variant="ghost" disabled={busy} onPress={onClose} />
        <Button label={count > 1 ? `افزودن ${count}` : 'افزودن'} loading={busy} disabled={busy} onPress={onSubmit} />
      </View>
    </Sheet>
  );
}

interface RemoveProps {
  /** The address to remove, or null when the sheet is closed. */
  url: string | null;
  /** True when it is the only tracker the torrent has. */
  last: boolean;
  busy: boolean;
  onClose: () => void;
  onRemove: () => void;
}

/** Confirm before a tracker goes. */
export function RemoveTrackerSheet({ url, last, busy, onClose, onRemove }: RemoveProps) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  return (
    <Sheet visible={url !== null} onClose={() => !busy && onClose()} title="این ردیاب حذف شود؟">
      <Text style={s.url}>{url ?? ''}</Text>
      <Text style={s.body}>
        {last
          ? 'این آخرین ردیاب است. بدون آن هم می‌توان همتا پیدا کرد، اما ممکن است بیشتر طول بکشد.'
          : 'دانلودر ادریس دیگر از این ردیاب همتا نمی‌پرسد. ردیاب‌های دیگر به کار ادامه می‌دهند.'}
      </Text>
      <View style={s.stack}>
        <Button label="حذف" variant="danger" fullWidth loading={busy} onPress={onRemove} />
        <Button label="لغو" variant="ghost" fullWidth disabled={busy} onPress={onClose} />
      </View>
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: spacing.sm,
      marginTop: spacing.lg,
      minHeight: touch.min,
    },
    body: { ...type.body, fontSize: type.size.base, color: c.textMuted },
    url: { ...type.mono, fontSize: type.size.base, color: c.textMuted, writingDirection: 'ltr', textAlign: 'left' },
    stack: { gap: spacing.sm, marginTop: spacing.lg },
  });
