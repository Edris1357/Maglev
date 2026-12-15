import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { FeedRule } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, radius, spacing, type } from '../../constants/theme';
import { Button, Chip, ListRow, Sheet, TextField, Toggle } from '../ui';
import type { Feed, FeedItem } from '../../utils/feeds';
import { isInvalidPattern, matchItem } from '../../utils/feedRules';

const PREVIEW_MAX = 8;

export interface RuleEditorSheetProps {
  visible: boolean;
  rule: FeedRule;
  isNew: boolean;
  feeds: Feed[];
  /** Items from the feeds as currently loaded, by feed id. Missing means not loaded yet. */
  itemsByFeed: Record<string, FeedItem[] | undefined>;
  onClose: () => void;
  onSave: (rule: FeedRule) => void;
  onDelete?: () => void;
}

export function RuleEditorSheet({ visible, rule, isNew, feeds, itemsByFeed, onClose, onSave, onDelete }: RuleEditorSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [draft, setDraft] = useState<FeedRule>(rule);

  useEffect(() => {
    if (visible) setDraft(rule);
  }, [visible, rule]);

  const set = (patch: Partial<FeedRule>) => setDraft((d) => ({ ...d, ...patch }));
  const allFeeds = draft.feedIds.length === 0;
  const toggleFeed = (id: string) =>
    set({ feedIds: draft.feedIds.includes(id) ? draft.feedIds.filter((f) => f !== id) : [...draft.feedIds, id] });

  const watched = allFeeds ? feeds : feeds.filter((f) => draft.feedIds.includes(f.id));
  const loaded = watched.some((f) => itemsByFeed[f.id]);
  const matches = useMemo(() => {
    const out: FeedItem[] = [];
    for (const f of watched) {
      for (const item of itemsByFeed[f.id] ?? []) if (matchItem(draft, item.title).match) out.push(item);
    }
    return out;
  }, [watched, itemsByFeed, draft]);

  const badInclude = isInvalidPattern(draft.include);
  const badExclude = isInvalidPattern(draft.exclude);
  const noInclude = draft.include.trim() === '';
  const canSave = !noInclude && !badInclude && !badExclude;

  return (
    <Sheet visible={visible} onClose={onClose} title={isNew ? 'قاعدهٔ تازه' : 'ویرایش قاعده'} scroll={false}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <TextField
            onSurface
            label="نام"
            value={draft.name}
            onChangeText={(name) => set({ name })}
            placeholder="برای نمونه، برنامهٔ من با کیفیت ۱۰۸۰"
            size="lg"
            accessibilityLabel="نام قاعده"
          />
        </View>

        <Text style={styles.label}>خوراک‌های زیر نظر</Text>
        <View style={styles.wrap}>
          <Chip label="همهٔ خوراک‌ها" selected={allFeeds} onPress={() => set({ feedIds: [] })} />
          {feeds.map((f) => (
            <Chip key={f.id} label={f.name} selected={draft.feedIds.includes(f.id)} onPress={() => toggleFeed(f.id)} />
          ))}
        </View>

        <View style={styles.field}>
          <TextField
            onSurface
            label="عنوان باید داشته باشد"
            value={draft.include}
            onChangeText={(include) => set({ include })}
            placeholder="show name 1080p"
            mono
            size="lg"
            help="همهٔ واژه‌ها باید بیایند. پیشرفته: برای الگو از /pattern/ استفاده کنید."
            error={badInclude ? 'آن الگو معتبر نیست، پس با چیزی همخوان نمی‌شود.' : noInclude && draft.include !== '' ? 'دست‌کم یک واژه وارد کنید.' : undefined}
            accessibilityLabel="واژه‌هایی که عنوان باید داشته باشد"
          />
        </View>

        <View style={styles.field}>
          <TextField
            onSurface
            label="رد کردن عنوان‌های دارای"
            value={draft.exclude}
            onChangeText={(exclude) => set({ exclude })}
            placeholder="cam hdts"
            mono
            size="lg"
            help="یک واژه برای رد کردن کافی است."
            error={badExclude ? 'آن الگو معتبر نیست، پس چیزی را رد نمی‌کند.' : undefined}
            accessibilityLabel="واژه‌هایی که عنوان را رد می‌کنند"
          />
        </View>

        <View style={styles.toggles}>
          <ListRow
            title="رد کردن قسمت‌هایی که دارم"
            subtitle="هر قسمت را یک بار بگیر، حتی وقتی کیفیت‌های دیگر بیایند."
            accessory={
              <Toggle
                value={draft.episodes === 'new_only'}
                onValueChange={(on) => set({ episodes: on ? 'new_only' : 'all' })}
                accessibilityLabel="رد کردن قسمت‌هایی که دارم"
              />
            }
          />
          <ListRow
            title="آغاز در حالت مکث"
            subtitle="تورنت‌های افزوده‌شده تا ادامه‌شان دهید صبر می‌کنند."
            accessory={<Toggle value={draft.startPaused} onValueChange={(startPaused) => set({ startPaused })} accessibilityLabel="آغاز در حالت مکث" />}
          />
          <ListRow
            title="قاعده روشن است"
            accessory={<Toggle value={draft.enabled} onValueChange={(enabled) => set({ enabled })} accessibilityLabel="قاعده روشن است" />}
          />
        </View>

        <Text style={styles.label}>پیش‌نمایش</Text>
        {watched.length === 0 ? (
          <Text style={styles.hint}>در زبانهٔ خوراک‌ها خوراکی بیفزایید تا ببینید این قاعده چه می‌گیرد.</Text>
        ) : !loaded ? (
          <Text style={styles.hint}>در حال بارگذاری خوراک‌ها</Text>
        ) : noInclude ? (
          <Text style={styles.hint}>برای دیدن همخوان‌ها دست‌کم یک واژه بیفزایید.</Text>
        ) : matches.length === 0 ? (
          <Text style={styles.hint}>اکنون چیزی در خوراک‌هایتان همخوان نیست.</Text>
        ) : (
          <View style={styles.preview} accessibilityLiveRegion="polite">
            <Text style={styles.previewCount}>{`${matches.length.toLocaleString('fa-IR')} مورد اکنون همخوان است`}</Text>
            {matches.slice(0, PREVIEW_MAX).map((m) => (
              <Text key={`${m.feedId}:${m.id}`} style={styles.previewItem} numberOfLines={2}>
                {m.title}
              </Text>
            ))}
            {matches.length > PREVIEW_MAX ? <Text style={styles.hint}>{`و ${(matches.length - PREVIEW_MAX).toLocaleString('fa-IR')} مورد بیشتر`}</Text> : null}
          </View>
        )}
        <Text style={styles.hint}>موردهای تازه هنگام بررسی خوراک‌ها افزوده می‌شوند. موردهایی که اکنون در خوراک‌اند دانلود نمی‌شوند.</Text>

        <View style={styles.actions}>
          {onDelete && !isNew ? <Button label="حذف" variant="danger" onPress={onDelete} /> : null}
          <View style={styles.spacer} />
          <Button label="لغو" variant="ghost" onPress={onClose} />
          <Button
            label="ذخیره"
            disabled={!canSave}
            onPress={() => onSave({ ...draft, name: draft.name.trim() || draft.include.trim().slice(0, 40) })}
          />
        </View>
      </ScrollView>
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    // flexShrink: the sheet caps its height below the status bar; the form scrolls inside it.
    scroll: { flexGrow: 0, flexShrink: 1 },
    label: { ...type.body, fontSize: type.size.md, color: c.textMuted, marginTop: spacing.md, marginBottom: spacing.sm },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    field: { marginTop: spacing.md },
    hint: { ...type.body, fontSize: type.size.sm, color: c.textMuted, marginTop: spacing.xs },
    toggles: { marginTop: spacing.md },
    preview: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.bg },
    previewCount: { ...type.bodyStrong, fontSize: type.size.md, color: c.accentText },
    previewItem: { ...type.mono, fontSize: type.size.sm, color: c.text },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl },
    spacer: { flex: 1 },
  });
