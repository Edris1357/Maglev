/**
 * The year ticket: a card in Records (the teaser outside December and January), and a sheet that shows the ticket, lets the
 * person pick which lines it holds, and shares it as a PNG. The picture is drawn on the phone from the ticket view itself and
 * nothing is sent anywhere until the person picks a target in Android's share sheet.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { findNodeHandle, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { maglevEngine } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { useEngineActions } from '../../context/EngineContext';
import { ThemeColors, buildColors, radius, spacing, type } from '../../constants/theme';
import { notices, statsCopy as C } from '../../constants/copy';
import { Button, Sheet } from '../ui';
import { PressableScale } from '../ui/PressableScale';
import { PixelIcon } from '../PixelIcon';
import { MARK_BODY, MARK_CYAN, MARK_LIME, MARK_LINES, MARK_RATIO, MARK_RAILS, MARK_VIEWBOX } from '../brand/markPaths';
import { Card, SecHead, type SectionProps, useStatsStyles } from './cards';
import { getStatsStore } from '../../utils/stats';
import { asSliceRange, type Slice } from '../../utils/stats/slice';
import {
  getTicketOptions, setTicketOptions, ticketFileName, ticketLines, ticketWindow, yearRange, TICKET_OPTION_KEYS,
  type TicketLines, type TicketOptions, type TicketWindow,
} from '../../utils/stats/ticket';

/** Does that year have at least one finished download? Without one there is nothing to put on a ticket. */
export const yearHasFinishes = (daily: Slice['dailyAll'], year: number): boolean => daily.some((d) => d.day.startsWith(`${year}-`) && d.finished > 0);

/** The ticket window for now, and whether the screen has something to offer in it. */
export function useTicketOffer(daily: Slice['dailyAll'], now: number): TicketWindow & { ready: boolean } {
  const win = useMemo(() => ticketWindow(now), [now]);
  return { ...win, ready: win.offered && yearHasFinishes(daily, win.year) };
}

const MARK_H = 20;
const MARK_W = MARK_H * MARK_RATIO;

/** The ticket itself. Always the dark theme, so the shared image looks the same whatever the phone is set to. */
export function TicketView({ lines, width, viewRef }: { lines: TicketLines; width: number; viewRef?: React.Ref<React.ComponentRef<typeof View>> }) {
  const dark = useMemo(() => buildColors('oled', 'lime'), []);
  const { colors } = useTheme();
  // `dark` never changes, but type.* follows the active font style, so a style change must rebuild these too.
  const t = useMemo(() => makeTicketStyles(dark), [dark, colors]);
  const R = C.year.rows;
  const value = (label: string) => lines.rows.find((r) => r.label === label)?.value;
  const maxMonth = Math.max(1, ...lines.months);
  // Aggregate records always have a cell (a dash only when there is no data); a row-backed cell exists only while its
  // option keeps the row, so a turned-off line leaves no placeholder behind.
  const rowCells = [
    { k: R.streak, v: value(R.streak) },
    { k: R.hour, v: value(R.hour) },
    { k: R.ads, v: value(R.ads) },
  ].flatMap((cell) => (cell.v ? [{ ...cell, v: cell.v, cyan: false }] : []));
  const cells = [
    { k: C.year.cells.biggest, v: lines.biggest ?? '—', cyan: false },
    { k: C.year.cells.fastest, v: lines.fastest ?? '—', cyan: true },
    { k: C.year.cells.activeDays, v: lines.activeDays == null ? '—' : String(lines.activeDays), cyan: false },
    ...rowCells,
  ];
  const mix = [
    lines.torrents == null ? null : C.year.torrents(String(lines.torrents)),
    lines.links == null ? null : C.year.links(String(lines.links)),
    lines.wifiPct == null ? null : C.year.wifi(String(lines.wifiPct)),
  ].filter((x): x is string => x != null);
  const label = [lines.band, lines.big ? `${C.year.downloaded} ${lines.big}` : null, lines.summary].filter(Boolean).join('. ');
  return (
    <View ref={viewRef} collapsable={false} style={[t.ticket, { width }]} accessible accessibilityLabel={label}>
      <View style={t.head}>
        {/* The ticket is always dark, so the mark keeps its brand colours here: MaglevMark follows the app
            theme and would turn near-black on a light one. */}
        <Svg width={MARK_W} height={MARK_H} viewBox={MARK_VIEWBOX}>
          <Path d={MARK_LINES} fill={MARK_CYAN} />
          <Path d={MARK_BODY} fill={MARK_LIME} fillRule="evenodd" />
          <Path d={MARK_RAILS} fill={MARK_CYAN} />
        </Svg>
        <View style={t.headWords}>
          <Text style={t.wordmark} numberOfLines={1}>
            MAGLEV
          </Text>
          <Text style={t.kicker} numberOfLines={1}>
            {C.year.kicker}
          </Text>
        </View>
        <View style={t.yearBox}>
          <Text style={t.year}>{lines.year}</Text>
          <Text style={t.yearSub}>{C.year.yearLabel}</Text>
        </View>
      </View>

      {lines.big ? (
        <View style={t.hero}>
          <Text style={t.heroN} numberOfLines={1}>
            {lines.big}
          </Text>
          <Text style={t.heroL}>{C.year.downloaded}</Text>
        </View>
      ) : null}
      {lines.summary ? <Text style={t.sum1}>{lines.summary}</Text> : null}
      {mix.length > 0 ? <Text style={t.sum2}>{mix.join(' · ')}</Text> : null}

      <View style={t.skywrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={t.skyline}>
          {lines.months.map((n, m) => {
            const h = n > 0 ? 14 + Math.round((n / maxMonth) * 50) : 6;
            const rows = Math.max(0, Math.floor((h - 8) / 6));
            return (
              <View key={m} style={[t.bldg, { height: h }]}>
                {Array.from({ length: rows * 2 }, (_, i) => {
                  const r = Math.floor(i / 2);
                  const col = i % 2;
                  const on = n > 0 && (m * 13 + r * 7 + col * 5 + m * r) % 11 < 4;
                  return <View key={i} style={[t.win, on && t.winOn]} />;
                })}
              </View>
            );
          })}
        </View>
      </View>
      <View style={t.months} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {C.year.months.map((m, i) => (
          <Text key={i} style={t.month}>
            {m}
          </Text>
        ))}
      </View>

      <View style={t.grid}>
        {cells.map((cell, i) => (
          <View key={cell.k} style={[t.cell, i % 3 !== 0 && t.cellLeft, Math.floor(i / 3) > 0 && t.cellTop]}>
            <Text style={t.cellK} numberOfLines={2}>
              {cell.k}
            </Text>
            <Text style={[t.cellV, cell.cyan && t.cellCyan]} numberOfLines={2}>
              {cell.v}
            </Text>
          </View>
        ))}
      </View>

      <View style={t.rows}>
        {[R.sites, R.quality].map((rowLabel) => {
          const v = value(rowLabel);
          return v ? (
            <View key={rowLabel} style={t.row}>
              <Text style={t.rowL}>{rowLabel}</Text>
              <Text style={t.rowV} numberOfLines={2}>
                {v}
              </Text>
            </View>
          ) : null;
        })}
      </View>

      <View style={t.foot}>
        <View style={t.route}>
          <Text style={t.end}>{lines.route.from.toUpperCase()}</Text>
          <View style={t.rail}>
            <View style={[t.dot, t.dotEnd, { left: 0 }]} />
            <View style={[t.dot, t.dotOn, { left: '34%' }]} />
            <View style={[t.dot, t.dotOn, { left: '68%' }]} />
            <View style={[t.dot, t.dotEnd, { right: 0 }]} />
          </View>
          <Text style={t.end}>{lines.route.to.toUpperCase()}</Text>
        </View>
        <Text style={t.id}>{C.year.routeId(lines.year)}</Text>
      </View>
    </View>
  );
}

/** The Year in review card: the teaser, or a button that opens the ticket sheet. */
export function YearCard({ slice, off, onOpenTicket, now }: SectionProps & { off: boolean; onOpenTicket: () => void; now: number }) {
  const { s } = useStatsStyles();
  const win = useMemo(() => ticketWindow(now), [now]);
  const hasFinishes = yearHasFinishes(slice.dailyAll, win.year);
  return (
    <View>
      <SecHead title={C.year.title} scope={String(win.year)} />
      <Card gap>
        {!win.offered ? (
          <>
            <Text style={s.emptyTitle}>{C.year.teaser(String(win.year))}</Text>
            <Text style={s.cap}>{C.year.teaserSub}</Text>
          </>
        ) : !hasFinishes || off ? (
          <Text style={s.cap}>{C.year.nothing}</Text>
        ) : (
          <>
            <Text style={s.cap}>{C.year.here(String(win.year))}</Text>
            <Button label={C.year.shareTicket} variant="secondary" fullWidth onPress={onOpenTicket} />
          </>
        )}
      </Card>
    </View>
  );
}

/** The sheet: the ticket as it will look, a tick for each line, and Share image. */
export function TicketSheet({ visible, onClose, now }: { visible: boolean; onClose: () => void; now: number }) {
  const { s, colors } = useStatsStyles();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { showNotice } = useEngineActions();
  const win = useMemo(() => ticketWindow(now), [now]);
  const [opts, setOpts] = useState<TicketOptions>(() => getTicketOptions());
  const [year, setYear] = useState<Slice | null>(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const { width: screenW } = useWindowDimensions();
  useEffect(() => {
    if (!visible) return;
    let alive = true;
    getStatsStore()
      .then((st) => st.slice(asSliceRange(yearRange(win.year))))
      .then((sl) => alive && setYear(sl))
      .catch(() => alive && setYear(null));
    return () => {
      alive = false;
    };
  }, [visible, win.year]);
  const lines = useMemo(() => (year ? ticketLines(year, win, opts, now) : null), [year, win, opts, now]);
  const flip = useCallback((k: keyof TicketOptions) => {
    setOpts((cur) => {
      const next = { ...cur, [k]: !cur[k] };
      setTicketOptions(next);
      return next;
    });
  }, []);
  const share = useCallback(async () => {
    const tag = findNodeHandle(ref.current);
    if (tag == null || busy) return;
    setBusy(true);
    try {
      const res = await maglevEngine.shareViewPng(tag, 1080, ticketFileName(win.year));
      if (!res.ok) showNotice({ message: notices.statsTicketFailed });
    } catch {
      showNotice({ message: notices.statsTicketFailed });
    } finally {
      setBusy(false);
    }
  }, [busy, win.year, showNotice]);
  return (
    <Sheet visible={visible} onClose={onClose} title={C.year.sheetTitle(String(win.year))} subtitle={C.year.sheetLead} stableHeight>
      {lines ? <TicketView lines={lines} width={Math.min(360, screenW - 2 * spacing.lg)} viewRef={ref} /> : null}
      <Text style={[s.cap, { marginTop: spacing.md }]}>{C.year.show}</Text>
      {TICKET_OPTION_KEYS.map((k) => (
        <PressableScale
          key={k}
          onPress={() => flip(k)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: opts[k] }}
          accessibilityLabel={C.year.options[k]}
          style={styles.opt}
        >
          <PixelIcon name={opts[k] ? 'check' : 'checkbox-empty'} size={20} color={colors.text} />
          <Text style={styles.optText}>{C.year.options[k]}</Text>
        </PressableScale>
      ))}
      <Text style={[s.cap, { marginVertical: spacing.sm }]}>{C.year.privacyNote}</Text>
      <Button label={C.year.shareImage} fullWidth disabled={!lines || busy} onPress={share} />
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    opt: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 },
    optText: { ...type.body, fontSize: type.size.base, flex: 1, color: c.text },
  });

const makeTicketStyles = (c: ThemeColors) =>
  StyleSheet.create({
    ticket: { backgroundColor: c.bg, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, overflow: 'hidden', alignSelf: 'center', padding: spacing.lg },
    head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    headWords: { flex: 1, minWidth: 0 },
    wordmark: { ...type.brand, fontSize: type.size.lg, color: c.accentText, letterSpacing: 1 },
    kicker: { ...type.mono, fontSize: type.size.xs, color: c.textMuted, marginTop: 2 },
    yearBox: { alignItems: 'flex-end' },
    year: { ...type.monoBold, fontSize: type.size.xxl, color: c.text },
    yearSub: { ...type.mono, fontSize: type.size.xs, color: c.textMuted },
    hero: { marginTop: spacing.lg },
    heroN: { ...type.monoBold, fontSize: type.size.display, color: c.accentText, lineHeight: 32 },
    heroL: { ...type.mono, fontSize: type.size.xs, color: c.textMuted, marginTop: 2 },
    sum1: { ...type.body, fontSize: type.size.xs, color: c.text, marginTop: spacing.sm, opacity: 0.85 },
    sum2: { ...type.mono, fontSize: type.size.xs, color: c.textMuted, marginTop: 2 },
    skywrap: { marginTop: spacing.md, borderBottomWidth: 1, borderBottomColor: c.border },
    skyline: { height: 64, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
    bldg: { flex: 1, backgroundColor: c.bg, borderWidth: 1, borderBottomWidth: 0, borderColor: c.border, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', gap: 2, padding: 2, overflow: 'hidden' },
    win: { width: 3, height: 3, backgroundColor: c.border },
    winOn: { backgroundColor: c.accent },
    months: { flexDirection: 'row', gap: 3, marginTop: 2 },
    month: { ...type.mono, fontSize: type.size.xs, color: c.textMuted, flex: 1, textAlign: 'center' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border, marginTop: spacing.md },
    cell: { width: '33.333%', paddingVertical: spacing.sm, paddingHorizontal: spacing.sm, minHeight: 56, justifyContent: 'center' },
    cellLeft: { borderLeftWidth: 1, borderLeftColor: c.border },
    cellTop: { borderTopWidth: 1, borderTopColor: c.border },
    cellK: { ...type.mono, fontSize: type.size.xs, color: c.textMuted },
    cellV: { ...type.monoBold, fontSize: type.size.base, color: c.text, marginTop: 2 },
    cellCyan: { color: c.download },
    rows: { marginTop: spacing.sm },
    row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: c.border },
    rowL: { ...type.mono, fontSize: type.size.xs, color: c.textMuted },
    rowV: { ...type.body, fontSize: type.size.sm, color: c.text, flex: 1, flexShrink: 1, textAlign: 'right' },
    foot: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
    route: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    end: { ...type.mono, fontSize: type.size.xs, color: c.textMuted },
    rail: { flex: 1, height: 1, backgroundColor: c.borderStrong, position: 'relative' },
    dot: { position: 'absolute', top: -2, width: 5, height: 5, borderRadius: 3 },
    dotEnd: { backgroundColor: c.text },
    dotOn: { backgroundColor: c.accent },
    id: { ...type.mono, fontSize: type.size.xs, color: c.textFaint },
  });
