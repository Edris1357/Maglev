import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { Chip, ListRow, SectionHeader, Toggle } from '../../components/ui';
import { Caption, Card, ChipGroup, SettingsPage } from '../../components/settings/SettingsParts';
import { ProviderRow } from '../../components/search-providers/ProviderRow';
import { ProviderSheet, TestOutcome } from '../../components/search-providers/ProviderSheet';
import { TorznabDraft, TorznabSheet } from '../../components/search-providers/TorznabSheet';
import { CATEGORY_LABEL, ProviderInfo, TORZNAB_PREFIX, allProviderInfo, coverage, formatSeconds } from '../../components/search/meta';
import { loadExtraProviders } from '../../components/search/extra';
import { clearCookies } from 'maglev-engine';
import { SearchPrefs, clearSiteChecks, deleteTorznabApiKey, setTorznabApiKey, useSearchPrefs } from '../../utils/prefs/search';
import { listsCopy } from '../../constants/copy';
import { useListsVersion } from '../../utils/lists/hooks';
import { CloudflareSolverSheet } from '../../components/search/CloudflareSolverSheet';
import { testProvider } from '../../utils/search/aggregate';
import { CATEGORY_ORDER, type Category } from '../../utils/search/types';
import { providerCovers } from '../../utils/search/providerFilter';

const WAITS = [
  { value: 5, label: '۵ ثانیه' },
  { value: 8, label: '۸ ثانیه' },
  { value: 15, label: '۱۵ ثانیه' },
] as const;
const LIMITS = [
  { value: 25, label: '۲۵' },
  { value: 50, label: '۵۰' },
  { value: 100, label: '۱۰۰' },
] as const;
const RESULT_NAME_LINES = [
  { value: 1, label: '۱' },
  { value: 2, label: '۲' },
  { value: 3, label: '۳' },
  { value: 0, label: 'نام کامل' },
] as const;

/** Torznab entries default to every category except adult; the user narrows it per source. */
const TORZNAB_DEFAULT_CATEGORIES: Category[] = ['movies', 'tv', 'anime', 'music', 'apps', 'games', 'books', 'other'];

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16);
    return (ch === 'x' ? r : (r & 3) | 8).toString(16);
  });
}

export default function SearchProvidersSettings() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [prefs, update] = useSearchPrefs();
  const [openId, setOpenId] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>('all');
  const [torznabOpen, setTorznabOpen] = useState(false);
  const [tests, setTests] = useState<Record<string, TestOutcome>>({});
  const [testing, setTesting] = useState<string | null>(null);
  const [solving, setSolving] = useState<string | null>(null);

  // A new source list changes mirrors, warnings and which sources are turned off.
  const listsVersion = useListsVersion();
  const all = useMemo(() => allProviderInfo(prefs), [prefs, listsVersion]);
  const byId = useMemo(() => new Map(all.map((p) => [p.id, p])), [all]);
  // Sources that last sat behind a Cloudflare check get their own section on top and are not listed twice.
  const checkList = useMemo(
    () => prefs.needsCheck.filter((id) => prefs.enabled.includes(id) && !byId.get(id)?.turnedOff).map((id) => byId.get(id)).filter((p): p is ProviderInfo => !!p?.cloudflare),
    [prefs.needsCheck, prefs.enabled, byId],
  );
  const checkIds = useMemo(() => new Set(checkList.map((p) => p.id)), [checkList]);
  const onList = useMemo(() => prefs.enabled.filter((id) => !checkIds.has(id)).map((id) => byId.get(id)).filter((p): p is ProviderInfo => !!p && !p.turnedOff), [prefs.enabled, byId, checkIds]);
  const offList = useMemo(
    () => all.filter((p) => (!prefs.enabled.includes(p.id) || !!p.turnedOff) && (prefs.adult || !p.nsfw)),
    [all, prefs.enabled, prefs.adult],
  );
  // The category filter narrows On and Off; sources needing a check always show.
  const shownOn = useMemo(() => onList.filter((p) => providerCovers(p, category)), [onList, category]);
  const shownOff = useMemo(() => offList.filter((p) => providerCovers(p, category)), [offList, category]);

  const setEnabled = useCallback(
    (id: string, on: boolean) =>
      update((p) => ({ enabled: on ? (p.enabled.includes(id) ? p.enabled : [...p.enabled, id]) : p.enabled.filter((x) => x !== id) })),
    [update],
  );

  const move = useCallback(
    (id: string, delta: -1 | 1) =>
      update((p) => {
        const i = p.enabled.indexOf(id);
        const j = i + delta;
        if (i < 0 || j < 0 || j >= p.enabled.length) return {};
        const next = [...p.enabled];
        [next[i], next[j]] = [next[j], next[i]];
        return { enabled: next };
      }),
    [update],
  );

  const runTest = useCallback(
    async (id: string) => {
      setTesting(id);
      try {
        const extraProviders = await loadExtraProviders(prefs.torznab);
        const r = await testProvider(id, { extraProviders, mirrorOverride: prefs.mirrorOverride, waitSeconds: prefs.waitSeconds });
        setTests((t) => ({ ...t, [id]: { ok: r.ok, ms: r.ms, message: r.message } }));
      } catch {
        setTests((t) => ({ ...t, [id]: { ok: false, ms: 0, message: "Didn't answer" } }));
      } finally {
        setTesting(null);
      }
    },
    [prefs],
  );

  const addTorznab = useCallback(
    async (draft: TorznabDraft) => {
      const id = uuid();
      await setTorznabApiKey(id, draft.apiKey);
      update((p) => ({
        torznab: [...p.torznab, { id, name: draft.name, url: draft.url, categories: TORZNAB_DEFAULT_CATEGORIES }],
        enabled: [...p.enabled, `${TORZNAB_PREFIX}${id}`],
      }));
      setTorznabOpen(false);
    },
    [update],
  );

  const removeTorznab = useCallback(
    (providerId: string) => {
      const bare = providerId.slice(TORZNAB_PREFIX.length);
      void deleteTorznabApiKey(bare);
      update((p) => {
        const useFor = { ...p.useFor };
        delete useFor[providerId];
        return {
          torznab: p.torznab.filter((t) => t.id !== bare),
          enabled: p.enabled.filter((x) => x !== providerId),
          useFor,
        };
      });
      setOpenId(null);
    },
    [update],
  );

  const setAddress = useCallback(
    (p: ProviderInfo, value: string) => {
      if (p.custom) {
        if (!value) return;
        const bare = p.id.slice(TORZNAB_PREFIX.length);
        update((s) => ({ torznab: s.torznab.map((t) => (t.id === bare ? { ...t, url: value } : t)) }));
        return;
      }
      update((s) => {
        const mirrorOverride = { ...s.mirrorOverride };
        if (value) mirrorOverride[p.id] = value;
        else delete mirrorOverride[p.id];
        return { mirrorOverride };
      });
    },
    [update],
  );

  const setUseFor = useCallback(
    (id: string, cats: Category[] | null) =>
      update((s: SearchPrefs) => {
        const useFor = { ...s.useFor };
        if (cats) useFor[id] = cats;
        else delete useFor[id];
        return { useFor };
      }),
    [update],
  );

  const note = (p: ProviderInfo): { text: string; tone: 'normal' | 'warning' | 'danger' } => {
    if (p.turnedOff) return { text: p.turnedOff.note ? listsCopy.providers.turnedOffWithNote(p.turnedOff.note) : listsCopy.providers.turnedOff, tone: 'warning' };
    const t = tests[p.id];
    if (t && !t.ok) return { text: `${coverage(p)} · پاسخ نمی‌دهد`, tone: 'danger' };
    if (p.unsafeReason) return { text: p.unsafeReason, tone: 'warning' };
    return { text: t?.ok ? `${coverage(p)} · ${formatSeconds(t.ms)}` : coverage(p), tone: 'normal' };
  };

  const solvingProvider = solving ? byId.get(solving) : undefined;
  const open = openId ? byId.get(openId) ?? null : null;
  const openPos = open ? prefs.enabled.indexOf(open.id) : -1;

  return (
    <SettingsPage title="منابع جستجو">
      <Stack.Screen options={{ headerShown: false }} />
      <Caption>برنامه از همهٔ منابعی که روشن کرده‌اید هم‌زمان می‌پرسد. یک منبع را باز کنید تا مشخص کنید وقتی دو منبع یک تورنت را برمی‌گردانند کدام برنده شود.</Caption>

      {checkList.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="نیازمند بررسی سریع" />
          <Card>
            {checkList.map((p, i) => (
              <ProviderRow
                key={p.id}
                provider={p}
                enabled
                note="برای باز کردن یک‌بارهٔ سایت، ؟ را بزنید"
                noteTone="accent"
                first={i === 0}
                onOpen={() => setOpenId(p.id)}
                onToggle={(on) => setEnabled(p.id, on)}
                onCheck={() => setSolving(p.id)}
              />
            ))}
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader title="کدام منابع نشان داده شوند" />
        <Card>
          <ListRow
            title="نمایش منابع بزرگسال"
            subtitle={prefs.adult ? 'منابع بزرگسال زیر «خاموش» فهرست می‌شوند' : 'تا وقتی این را روشن نکنید پنهان‌اند'}
            accessory={<Toggle value={prefs.adult} onValueChange={(adult) => update({ adult })} accessibilityLabel="نمایش منابع بزرگسال" />}
          />
          {prefs.adult ? (
            <ListRow
              title="گنجاندن نتایج بزرگسال در «همه»"
              subtitle="خاموش، نتایج بزرگسال را فقط زیر برچسب «بزرگسال» نگه می‌دارد."
              accessory={<Toggle value={prefs.adultInAll} onValueChange={(adultInAll) => update({ adultInAll })} accessibilityLabel="گنجاندن نتایج بزرگسال در «همه»" />}
            />
          ) : null}
          <ListRow
            title="هشدار دربارهٔ منابع پرخطر"
            subtitle="نتایج منابعی را که به بارگذاری‌های جعلی یا زیان‌بار شناخته شده‌اند نشانه بزن."
            accessory={<Toggle value={prefs.warnUnsafe} onValueChange={(warnUnsafe) => update({ warnUnsafe })} accessibilityLabel="هشدار دربارهٔ منابع پرخطر" />}
          />
          {prefs.clearances.length > 0 ? (
            <ListRow
              icon="trash"
              title="پاک کردن گذرهای بررسی ربات"
              subtitle={`بررسی‌هایی را که در ${prefs.clearances.length} سایت گذرانده‌اید فراموش کن. دوباره از شما پرسیده می‌شود.`}
              onPress={() => {
                const hosts = clearSiteChecks();
                void clearCookies(hosts.map((h) => `https://${h.host}/`));
              }}
            />
          ) : null}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="رفتار جست‌وجو" />
        <Card>
          <ChipGroup
            label="صبر برای منابع کند"
            options={WAITS}
            value={prefs.waitSeconds}
            onChange={(waitSeconds) => update({ waitSeconds })}
          />
          <ChipGroup label="نتایج هر منبع" options={LIMITS} value={prefs.limit} onChange={(limit) => update({ limit })} />
          <ListRow
            title="پنهان کردن تورنت‌های مرده"
            subtitle="نتایجی که هیچ‌کس به اشتراک نمی‌گذارد"
            accessory={<Toggle value={prefs.hideDead} onValueChange={(hideDead) => update({ hideDead })} accessibilityLabel="پنهان کردن تورنت‌های مرده" />}
          />
          <ListRow
            title="فقط بارگذاران مورد اعتماد"
            subtitle="بارگذاری‌های Pirate Bay از اعضای معمولی را پنهان کن"
            accessory={<Toggle value={prefs.trustedUploadersOnly} onValueChange={(trustedUploadersOnly) => update({ trustedUploadersOnly })} accessibilityLabel="فقط بارگذاران مورد اعتماد" />}
          />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="نتایج" />
        <Card>
          <ChipGroup
            label="خط‌های نام نتیجه"
            options={RESULT_NAME_LINES}
            value={prefs.resultNameLines}
            onChange={(resultNameLines) => update({ resultNameLines })}
          />
        </Card>
        <Caption>نام بلند نتیجه در جست‌وجو چند خط می‌تواند بگیرد.</Caption>
      </View>

      <View style={styles.section}>
        <SectionHeader title="نمایش منابع برای" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow} accessibilityRole="radiogroup" accessibilityLabel="نمایش منابع برای">
          {CATEGORY_ORDER.filter((c) => c !== 'adult' || prefs.adult).map((c) => (
            <Chip key={c} label={CATEGORY_LABEL[c]} role="radio" selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <SectionHeader title={`روشن · ${onList.length + checkList.length}`} />
        <Card>
          {onList.length === 0 ? <Text style={styles.empty}>هیچ‌چیز روشن نیست. یک منبع در پایین روشن کنید.</Text> : shownOn.length === 0 ? <Text style={styles.empty}>هیچ منبع روشنی {CATEGORY_LABEL[category]} را پوشش نمی‌دهد.</Text> : null}
          {shownOn.map((p, i) => {
            const n = note(p);
            return (
              <ProviderRow
                key={p.id}
                provider={p}
                enabled
                position={prefs.enabled.indexOf(p.id) + 1}
                note={n.text}
                noteTone={n.tone}
                first={i === 0}
                onOpen={() => setOpenId(p.id)}
                onToggle={(on) => setEnabled(p.id, on)}
              />
            );
          })}
        </Card>
      </View>

      {shownOff.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="خاموش" />
          <Card>
            {shownOff.map((p, i) => {
              const n = note(p);
              return (
                <ProviderRow
                  key={p.id}
                  provider={p}
                  enabled={false}
                  note={n.text}
                  noteTone={n.tone}
                  first={i === 0}
                  locked={!!p.turnedOff}
                  onOpen={() => setOpenId(p.id)}
                  onToggle={(on) => setEnabled(p.id, on)}
                />
              );
            })}
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader title="نمایه‌ساز خودتان" />
        <Card>
          <ListRow
            icon="plus"
            title="اتصال Jackett یا Prowlarr"
            subtitle="هر ردیابی را که سرورتان پشتیبانی می‌کند جست‌وجو کنید، از جمله خصوصی‌ها"
            onPress={() => setTorznabOpen(true)}
          />
        </Card>
      </View>

      <Caption>این برنامه چیزی را میزبانی یا نمایه نمی‌کند. منابع وب‌سایت‌های شخص ثالث‌اند؛ مسئولیت آنچه دانلود می‌کنید با شماست.</Caption>

      <ProviderSheet
        provider={open}
        prefs={prefs}
        enabled={!!open && prefs.enabled.includes(open.id) && !open.turnedOff}
        position={openPos}
        onCount={prefs.enabled.length}
        test={open ? tests[open.id] : undefined}
        testing={!!open && testing === open.id}
        onClose={() => setOpenId(null)}
        onTest={() => open && runTest(open.id)}
        onToggle={(on) => open && setEnabled(open.id, on)}
        onMove={(d) => open && move(open.id, d)}
        onUseFor={(cats) => open && setUseFor(open.id, cats)}
        onAddress={(v) => open && setAddress(open, v)}
        onRemove={open?.custom ? () => removeTorznab(open.id) : undefined}
      />
      {solvingProvider?.cloudflare ? (
        <CloudflareSolverSheet
          visible
          providerName={solvingProvider.name}
          solverUrl={solvingProvider.cloudflare.solverUrl}
          onClose={() => setSolving(null)}
          onSolved={() => {
            const id = solving;
            setSolving(null);
            if (id) update((p) => ({ needsCheck: p.needsCheck.filter((x) => x !== id) }));
          }}
        />
      ) : null}
      <TorznabSheet visible={torznabOpen} onClose={() => setTorznabOpen(false)} onAdd={addTorznab} />
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    filterRow: { gap: spacing.sm, paddingVertical: spacing.xs },
    section: { gap: spacing.sm },
    empty: { ...type.body, fontSize: type.size.md, color: c.textMuted, padding: spacing.lg },
  });
