import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScheduleRule } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, radius, spacing, type } from '../../constants/theme';
import { Button, Chip, SegmentedControl, Sheet } from '../ui';
import { PressableScale } from '../ui/PressableScale';
import { DAY_LABELS, LIMIT_PRESETS, isAllDay, isOvernight } from '../../utils/prefs/schedule';
import { TimePickerSheet } from './TimePickerSheet';

export interface RuleSheetProps {
  visible: boolean;
  /** The rule being edited; a fresh draft for "Add rule". */
  rule: ScheduleRule;
  isNew: boolean;
  onClose: () => void;
  onSave: (rule: ScheduleRule) => void;
  onDelete?: () => void;
}

function TimeButton({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`ساعت ${label} ${value}`}
      style={() => [styles.time]}
    >
      <Text style={styles.timeLabel}>{label}</Text>
      <Text style={styles.timeValue}>{value}</Text>
    </PressableScale>
  );
}

export function RuleSheet({ visible, rule, isNew, onClose, onSave, onDelete }: RuleSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [draft, setDraft] = useState<ScheduleRule>(rule);
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);

  useEffect(() => {
    if (visible) setDraft(rule);
  }, [visible, rule]);

  const toggleDay = (d: number) =>
    setDraft((r) => ({ ...r, days: r.days.includes(d) ? r.days.filter((x) => x !== d) : [...r.days, d].sort() }));

  const setAction = (action: 'pause' | 'limit') =>
    setDraft((r) =>
      action === 'pause'
        ? { id: r.id, days: r.days, start: r.start, end: r.end, action }
        : { ...r, action, downBps: r.downBps || LIMIT_PRESETS[2].bps, upBps: r.upBps ?? 0 },
    );

  const noDays = draft.days.length === 0;
  const noLimit = draft.action === 'limit' && !draft.downBps && !draft.upBps;
  const note = isAllDay(draft)
    ? 'شروع و پایان یکی‌اند، پس این تمام روز اجرا می‌شود.'
    : isOvernight(draft)
      ? `شبانه اجرا می‌شود، از ${draft.start} تا ${draft.end} صبح روز بعد. روزها یعنی روزی که شروع می‌شود.`
      : null;

  return (
    <Sheet visible={visible} onClose={onClose} title={isNew ? 'قانون تازه' : 'ویرایش قانون'} scroll={false}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>روزها</Text>
        <View style={styles.wrap}>
          {DAY_LABELS.map((label, d) => (
            <Chip key={label} label={label} selected={draft.days.includes(d)} onPress={() => toggleDay(d)} />
          ))}
        </View>

        <Text style={styles.label}>ساعت</Text>
        <View style={styles.timeRow}>
          <TimeButton label="از" value={draft.start} onPress={() => setPicking('start')} />
          <TimeButton label="تا" value={draft.end} onPress={() => setPicking('end')} />
        </View>
        {note ? <Text style={styles.note}>{note}</Text> : null}

        <Text style={styles.label}>چه اتفاقی می‌افتد</Text>
        <SegmentedControl
          accessibilityLabel="عمل قانون"
          options={[
            { value: 'pause', label: 'توقف' },
            { value: 'limit', label: 'محدود کردن سرعت' },
          ]}
          value={draft.action}
          onChange={setAction}
        />

        {draft.action === 'limit' ? (
          <>
            <Text style={styles.label}>محدودیت دانلود</Text>
            <View style={styles.wrap}>
              {LIMIT_PRESETS.map((p) => (
                <Chip key={p.bps} label={p.label} selected={(draft.downBps ?? 0) === p.bps} onPress={() => setDraft((r) => ({ ...r, downBps: p.bps }))} />
              ))}
            </View>
            <Text style={styles.label}>محدودیت بارگذاری</Text>
            <View style={styles.wrap}>
              {LIMIT_PRESETS.map((p) => (
                <Chip key={p.bps} label={p.label} selected={(draft.upBps ?? 0) === p.bps} onPress={() => setDraft((r) => ({ ...r, upBps: p.bps }))} />
              ))}
            </View>
            {noLimit ? <Text style={styles.error}>یک محدودیت دانلود یا بارگذاری انتخاب کنید.</Text> : null}
          </>
        ) : null}
        {noDays ? <Text style={styles.error}>دست‌کم یک روز انتخاب کنید.</Text> : null}

        <View style={styles.actions}>
          {onDelete && !isNew ? <Button label="حذف" variant="danger" onPress={onDelete} /> : null}
          <View style={styles.spacer} />
          <Button label="لغو" variant="ghost" onPress={onClose} />
          <Button label="ذخیره" onPress={() => onSave(draft)} disabled={noDays || noLimit} />
        </View>
      </ScrollView>
      <TimePickerSheet
        visible={picking !== null}
        title={picking === 'start' ? 'ساعت شروع' : 'ساعت پایان'}
        value={picking === 'end' ? draft.end : draft.start}
        onClose={() => setPicking(null)}
        onSubmit={(v) => {
          setDraft((r) => (picking === 'end' ? { ...r, end: v } : { ...r, start: v }));
          setPicking(null);
        }}
      />
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    // flexShrink: the sheet caps its height below the status bar; the form scrolls inside it.
    scroll: { flexGrow: 0, flexShrink: 1 },
    label: { ...type.body, fontSize: type.size.md, color: c.textMuted, marginTop: spacing.md, marginBottom: spacing.sm },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    timeRow: { flexDirection: 'row', gap: spacing.md },
    time: {
      flex: 1,
      minHeight: 56,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.borderStrong,
      backgroundColor: c.bg,
      justifyContent: 'center',
    },
    timeLabel: { ...type.body, fontSize: type.size.sm, color: c.textMuted },
    timeValue: { ...type.mono, fontSize: type.size.xl, color: c.text },
    note: { ...type.body, fontSize: type.size.sm, color: c.textMuted, marginTop: spacing.sm },
    error: { ...type.body, fontSize: type.size.md, color: c.danger, marginTop: spacing.sm },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl },
    spacer: { flex: 1 },
  });
