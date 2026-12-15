import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useMaglevEngine } from '../../context/EngineContext';
import { useSettings } from '../../context/SettingsContext';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { Banner, Button, Chip, EmptyBlock, Screen, Sheet } from '../../components/ui';
import { FeedItemRow } from '../../components/feeds/FeedItemRow';
import { NewFeedSheet } from '../../components/feeds/NewFeedSheet';
import { MobileDataSheet } from '../../components/search/MobileDataSheet';
import { oneTapAddNote } from '../../utils/addChecks';
import { SkeletonRows } from '../../components/search/SkeletonRows';
import { NoticeBanner, addErrorNotice, useNotice } from '../../components/search/Notice';
import {
  Feed,
  FeedItem,
  fetchFeed,
  hostOf,
  loadFeeds,
  countNewFromStored,
  loadFeedItemIds,
  loadSeen,
  normalizeFeedUrl,
  saveFeedItemIds,
  saveFeeds,
  saveSeen,
  setFeedsNewCount,
} from '../../utils/feeds';
import { syncFeedAutomationToNative } from '../../utils/prefs/feedAutomation';
import { banners, empty } from '../../constants/copy';
import { RefreshTrain } from '../../components/transfers/RefreshTrain';
import { DEBRID_SERVICES, useDebridAccounts, usableServices } from '../../utils/debridAccounts';
import { peerReadAllowed, unusableDefault } from '../../utils/debridAdd';

interface FeedState {
  status: 'loading' | 'ok' | 'error';
  items: FeedItem[];
  error?: string;
}

const ALL = 'all';
const faNum = (n: number) => n.toLocaleString('fa-IR');
/** Feed fetch errors come from utils/feeds in English; show them in Persian. */
function feedError(e: unknown): string {
  const m = e instanceof Error ? e.message : '';
  if (/not an RSS or Atom/i.test(m)) return 'این نشانی خوراک RSS یا Atom نیست.';
  const status = /answered (\d+)/.exec(m);
  if (status) return `سرور خوراک پاسخ ${faNum(Number(status[1]))} داد.`;
  if (/too long/i.test(m)) return 'پاسخ خوراک بیش از حد طول کشید.';
  if (/could not reach/i.test(m)) return 'به خوراک دسترسی نشد. اتصالتان را بررسی کنید.';
  return 'این خوراک بار نشد.';
}
/** Opening the tab refreshes the feeds, but never more than once in this long. */
const REFRESH_MIN_MS = 2 * 60 * 1000;

export default function FeedsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const router = useRouter();
  const { startTorrent, restartEngine, telemetry, onMeteredNetwork } = useMaglevEngine();
  const { settings } = useSettings();
  // A one-tap add reaches peers at once. With a debrid default it goes through Add torrent, where the choice is made.
  const { accounts: debridAccounts, loaded: debridLoaded, failed: debridFailed, reload: reloadDebrid } = useDebridAccounts();
  useFocusEffect(
    useCallback(() => {
      void reloadDebrid();
    }, [reloadDebrid]),
  );
  const peersFirst = peerReadAllowed(
    settings.debrid.downloadWith,
    usableServices(debridAccounts),
    unusableDefault(settings.debrid.downloadWith, debridAccounts, debridFailed, DEBRID_SERVICES),
    debridLoaded,
  );

  const [feeds, setFeeds] = useState<Feed[]>(() => loadFeeds());
  const [states, setStates] = useState<Record<string, FeedState>>({});
  const [selected, setSelected] = useState<string>(ALL);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [seen, setSeen] = useState<Record<string, string[]>>(() => loadSeen());
  const [sessionAdded, setSessionAdded] = useState<Set<string>>(() => new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Feed | null>(null);
  const [mobileAsk, setMobileAsk] = useState<{ item: FeedItem; note: string } | null>(null);
  const lastRefresh = useRef(0);
  const { notice, show, dismiss } = useNotice();

  // Ids that were unseen when this visit began; keeps "new" stable while the screen is open.
  const seenRef = useRef(seen);
  seenRef.current = seen;
  const statesRef = useRef(states);
  statesRef.current = states;

  const loadOne = useCallback(async (feed: Feed) => {
    setStates((p) => ({ ...p, [feed.id]: { status: 'loading', items: p[feed.id]?.items ?? [] } }));
    try {
      const parsed = await fetchFeed(feed.url);
      const items: FeedItem[] = parsed.items.map((i) => ({ ...i, feedId: feed.id }));
      setStates((p) => ({ ...p, [feed.id]: { status: 'ok', items } }));
      // First successful load of a feed seeds "seen" so a new feed does not report everything as new.
      if (!seenRef.current[feed.id]) {
        const next = { ...seenRef.current, [feed.id]: items.map((i) => i.id) };
        setSeen(next);
        saveSeen(next);
      }
    } catch (e) {
      setStates((p) => ({
        ...p,
        [feed.id]: { status: 'error', items: p[feed.id]?.items ?? [], error: feedError(e) },
      }));
    }
  }, []);

  const refreshAll = useCallback(
    async (list: Feed[]) => {
      await Promise.all(list.map(loadOne));
    },
    [loadOne],
  );

  useEffect(() => {
    void refreshAll(feeds.filter((f) => !statesRef.current[f.id]));
    // Initial load only; later changes call loadOne directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A show followed from Search adds a feed while this tab stays mounted: pick it up when the tab is shown.
  useFocusEffect(
    useCallback(() => {
      const latest = loadFeeds();
      setFeeds((prev) => (JSON.stringify(prev) === JSON.stringify(latest) ? prev : latest));
      const fresh = latest.filter((f) => !statesRef.current[f.id]);
      if (fresh.length > 0) void refreshAll(fresh);
      // Come back after a while: check the feeds that were not just loaded.
      const now = Date.now();
      if (lastRefresh.current === 0) lastRefresh.current = now;
      else if (now - lastRefresh.current >= REFRESH_MIN_MS) {
        lastRefresh.current = now;
        const stale = latest.filter((f) => statesRef.current[f.id]);
        if (stale.length > 0) void refreshAll(stale);
      }
    }, [refreshAll]),
  );

  // "New" stays until the user acts on an item or taps Mark all seen; leaving the tab changes nothing.
  const markSeen = useCallback((ids: { feedId: string; id: string }[]) => {
    const next = { ...seenRef.current };
    for (const { feedId, id } of ids) {
      const list = next[feedId] ?? [];
      if (!list.includes(id)) next[feedId] = [...list, id];
    }
    seenRef.current = next;
    setSeen(next);
    saveSeen(next);
  }, []);

  const onRefresh = useCallback(async () => {
    lastRefresh.current = Date.now();
    setRefreshing(true);
    await refreshAll(feeds);
    setRefreshing(false);
  }, [feeds, refreshAll]);

  const addFeed = useCallback(
    async (rawUrl: string): Promise<string | null> => {
      const url = normalizeFeedUrl(rawUrl);
      if (!url) return 'نشانی وبی وارد کنید که با http:// یا https:// آغاز شود.';
      if (feeds.some((f) => f.url === url)) return 'این خوراک را از پیش دنبال می‌کنید.';
      try {
        const parsed = await fetchFeed(url);
        const feed: Feed = {
          id: `feed_${Date.now().toString(36)}`,
          name: parsed.title.trim() || hostOf(url),
          url,
        };
        const items: FeedItem[] = parsed.items.map((i) => ({ ...i, feedId: feed.id }));
        const nextFeeds = [...feeds, feed];
        setFeeds(nextFeeds);
        saveFeeds(nextFeeds);
        void syncFeedAutomationToNative();
        setStates((p) => ({ ...p, [feed.id]: { status: 'ok', items } }));
        const nextSeen = { ...seenRef.current, [feed.id]: items.map((i) => i.id) };
        setSeen(nextSeen);
        saveSeen(nextSeen);
        setSelected(feed.id);
        setSheetOpen(false);
        return null;
      } catch (e) {
        return feedError(e);
      }
    },
    [feeds],
  );

  const removeFeed = useCallback(
    (feed: Feed) => {
      const next = feeds.filter((f) => f.id !== feed.id);
      setFeeds(next);
      saveFeeds(next);
      void syncFeedAutomationToNative();
      setStates((p) => {
        const { [feed.id]: _gone, ...rest } = p;
        return rest;
      });
      const nextSeen = { ...seenRef.current };
      delete nextSeen[feed.id];
      setSeen(nextSeen);
      saveSeen(nextSeen);
      setSelected(ALL);
      setRemoving(null);
    },
    [feeds],
  );

  const feedById = useMemo(() => new Map(feeds.map((f) => [f.id, f])), [feeds]);
  const inList = useMemo(() => new Set(telemetry.torrents.map((t) => t.id.toLowerCase())), [telemetry.torrents]);

  const newCount = useMemo(() => {
    let n = 0;
    for (const f of feeds) {
      const st = states[f.id];
      if (!st) continue;
      const known = new Set(seen[f.id] ?? []);
      n += st.items.filter((i) => !known.has(i.id)).length;
    }
    return n;
  }, [feeds, states, seen]);

  // Publish the count to the tab badge. Feeds not loaded yet fall back to their last stored ids.
  useEffect(() => {
    const stored = loadFeedItemIds();
    const ids: Record<string, string[]> = {};
    for (const f of feeds) {
      const st = states[f.id];
      const live = st && (st.status === 'ok' || st.items.length > 0);
      ids[f.id] = live ? st.items.map((i) => i.id) : stored[f.id] ?? [];
    }
    saveFeedItemIds(ids);
    setFeedsNewCount(countNewFromStored(feeds, ids, seen));
  }, [feeds, states, seen]);

  const isNew = useCallback((item: FeedItem) => !(seen[item.feedId] ?? []).includes(item.id), [seen]);

  const visibleFeeds = selected === ALL ? feeds : feeds.filter((f) => f.id === selected);
  const items = useMemo(() => {
    const all: FeedItem[] = [];
    for (const f of visibleFeeds) all.push(...(states[f.id]?.items ?? []));
    return all.sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));
  }, [visibleFeeds, states]);
  const errored = visibleFeeds.filter((f) => states[f.id]?.status === 'error');
  const loadingAny = visibleFeeds.some((f) => !states[f.id] || states[f.id].status === 'loading');

  const isAdded = useCallback(
    (item: FeedItem) => sessionAdded.has(`${item.feedId}:${item.id}`) || (!!item.infoHash && inList.has(item.infoHash)),
    [inList, sessionAdded],
  );

  const handleAdd = useCallback(
    async (item: FeedItem, skipMobileAsk = false) => {
      if (!item.source) return;
      if (!peersFirst) {
        router.push({ pathname: '/add-torrent', params: { source: item.source } });
        return;
      }
      const note = oneTapAddNote({ sizeBytes: item.sizeBytes, onMetered: onMeteredNetwork, wifiOnly: settings.network.wifiOnly });
      if (note && !settings.network.wifiOnly && !skipMobileAsk) {
        setMobileAsk({ item, note });
        return;
      }
      const key = `${item.feedId}:${item.id}`;
      setBusyId(key);
      try {
        await startTorrent(item.source);
        setSessionAdded((p) => new Set(p).add(key));
        markSeen([item]);
        show({ tone: 'success', title: 'به انتقال‌ها افزوده شد', body: note ?? undefined, actionLabel: 'مشاهده', onAction: () => router.push('/' as never) });
      } catch (e) {
        const { duplicate, notice: n } = addErrorNotice(e, () => {
          void restartEngine().then((ok) => {
            if (ok) void handleAdd(item, true);
          });
        });
        if (duplicate) setSessionAdded((p) => new Set(p).add(key));
        show(n);
      } finally {
        setBusyId(null);
      }
    },
    [show, startTorrent, restartEngine, onMeteredNetwork, settings.network.wifiOnly, markSeen, router, peersFirst],
  );

  const renderItem = useCallback(
    ({ item }: { item: FeedItem }) => (
      <FeedItemRow
        title={item.title}
        feedName={feedById.get(item.feedId)?.name ?? ''}
        sizeBytes={item.sizeBytes}
        publishedAt={item.publishedAt}
        hasSource={!!item.source}
        added={isAdded(item)}
        busy={busyId === `${item.feedId}:${item.id}`}
        onAdd={() => handleAdd(item)}
        isNew={isNew(item)}
      />
    ),
    [busyId, feedById, handleAdd, isAdded, isNew],
  );

  const sheet = (
    <>
      <NewFeedSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} onSubmit={addFeed} />
      <Sheet visible={!!removing} onClose={() => setRemoving(null)} title={`حذف ${removing?.name ?? 'خوراک'}؟`} subtitle="تورنت‌هایی که از پیش افزوده‌اید در فهرستتان می‌مانند.">
        <View style={styles.stack}>
          <Button label="حذف خوراک" variant="danger" fullWidth onPress={() => removing && removeFeed(removing)} />
          <Button label="لغو" variant="ghost" fullWidth onPress={() => setRemoving(null)} />
        </View>
      </Sheet>
      <MobileDataSheet
        note={mobileAsk?.note ?? null}
        onClose={() => setMobileAsk(null)}
        onConfirm={() => {
          const it = mobileAsk?.item;
          setMobileAsk(null);
          if (it) void handleAdd(it, true);
        }}
      />
    </>
  );

  if (feeds.length === 0) {
    return (
      <Screen title="خوراک‌ها">
        <EmptyBlock
          icon="feeds"
          title={empty.feeds.none.title}
          body={empty.feeds.none.body}
          primary={{ label: 'خوراک تازه', icon: 'plus', onPress: () => setSheetOpen(true) }}
          secondary={{ label: 'قاعده‌های دانلود خودکار', onPress: () => router.push('/settings/feeds' as never) }}
        />
        {sheet}
      </Screen>
    );
  }

  const selectedFeed = selected === ALL ? null : feedById.get(selected) ?? null;

  const header = (
    <View>
      {notice ? <NoticeBanner notice={notice} onDismiss={dismiss} /> : null}
      {errored.map((f) => (
        <View key={f.id} style={styles.errorWrap}>
          <Banner
            tone="danger"
            title={banners.feeds.loadFailed(f.name).title}
            body={states[f.id]?.error}
            actionLabel="دوباره امتحان کن"
            onAction={() => void loadOne(f)}
          />
        </View>
      ))}
    </View>
  );

  return (
    <Screen title="خوراک‌ها">
      <View style={styles.sub}>
        <Text style={styles.subText} accessibilityLiveRegion="polite">
          {`${faNum(feeds.length)} خوراک · ${faNum(newCount)} تازه`}
        </Text>
        <Button label="خوراک تازه" icon="plus" onPress={() => setSheetOpen(true)} />
      </View>
      <View style={styles.autoRow}>
        {newCount > 0 ? (
          <Button
            label="همه دیده‌شده شود"
            variant="ghost"
            onPress={() => markSeen(feeds.flatMap((f) => (states[f.id]?.items ?? []).map((i) => ({ feedId: f.id, id: i.id }))))}
          />
        ) : null}
        <Button label="قاعده‌های دانلود خودکار" icon="rule" variant="ghost" onPress={() => router.push('/settings/feeds' as never)} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
        <Chip label="همه" selected={selected === ALL} onPress={() => setSelected(ALL)} />
        {feeds.map((f) => (
          <Chip key={f.id} label={f.name} selected={selected === f.id} onPress={() => setSelected(f.id)} />
        ))}
      </ScrollView>
      {selectedFeed ? (
        <View style={styles.feedBar}>
          <Text style={styles.feedHost} numberOfLines={1}>
            {hostOf(selectedFeed.url)}
          </Text>
          <Button label="حذف خوراک" variant="danger" onPress={() => setRemoving(selectedFeed)} />
        </View>
      ) : null}
      <RefreshTrain refreshing={refreshing} />
      <FlatList
        data={items}
        keyExtractor={(i) => `${i.feedId}:${i.id}`}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={
          loadingAny ? (
            <SkeletonRows />
          ) : errored.length > 0 ? undefined : (
            <EmptyBlock icon="feeds" title={empty.feeds.nothingNew.title} body={empty.feeds.nothingNew.body} />
          )
        }
        contentContainerStyle={styles.list}
        refreshControl={
          // The platform spinner is invisible: the Maglev train above the list is the indicator, as in Transfers.
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['transparent']} progressBackgroundColor="transparent" tintColor="transparent" />
        }
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={7}
      />
      {sheet}
    </Screen>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    sub: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
    subText: { ...type.mono, flex: 1, minWidth: 0, fontSize: type.size.md, color: c.textMuted },
    autoRow: { paddingHorizontal: spacing.lg, alignItems: 'flex-start', paddingBottom: spacing.xs },
    // flexShrink 0: a horizontal ScrollView shrinks by default, and the long list below squeezed the chips to half height.
    chipScroll: { flexGrow: 0, flexShrink: 0, marginBottom: spacing.sm },
    chips: { paddingHorizontal: spacing.lg, gap: spacing.sm },
    feedBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
    feedHost: { ...type.mono, flex: 1, fontSize: type.size.sm, color: c.textMuted, marginEnd: spacing.md, textAlign: 'left', writingDirection: 'ltr' },
    stack: { gap: spacing.sm },
    errorWrap: { marginBottom: spacing.sm },
    list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl, flexGrow: 1 },
  });

export { ErrorBoundary } from '../../components/ErrorScreen';
