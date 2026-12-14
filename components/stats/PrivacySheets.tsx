/**
 * The two Stats privacy sheets: What Stats keeps (what is stored, for how long, the Keep stats switch and the Delete
 * history row) and the confirm that does the deleting. Deleting never touches downloaded files or the transfer list.
 */
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { statsCopy as C, notices } from '../../constants/copy';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { useEngineActions } from '../../context/EngineContext';
import { Button, ButtonPair, ListRow, Sheet, Toggle } from '../ui';
import { useStatsStyles } from './cards';
import { forgetHistory } from '../../utils/stats';
import { setStatsPrefs, useStatsPrefs } from '../../utils/stats/prefs';

export function PrivacySheets({ privacy, onClosePrivacy, onOpenForget, forget, onCloseForget }: {
  privacy: boolean;
  onClosePrivacy: () => void;
  onOpenForget: () => void;
  forget: boolean;
  onCloseForget: () => void;
}) {
  const { s, colors } = useStatsStyles();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { showNotice } = useEngineActions();
  const prefs = useStatsPrefs();
  const [busy, setBusy] = useState(false);
  const p = C.privacy;
  const row = (r: { title: string; keep: string; what: string }) => (
    <View key={r.title} style={[styles.row, { borderTopColor: colors.border }]} accessible accessibilityLabel={`${r.title}. ${r.keep}. ${r.what}`}>
      <View style={styles.rowTop}>
        <Text style={[styles.rowTitle, { color: colors.text }]}>{r.title}</Text>
        <Text style={s.cap}>{r.keep}</Text>
      </View>
      <Text style={s.cap}>{r.what}</Text>
    </View>
  );
  const changeKeep = (next: boolean) => {
    setStatsPrefs({ keepStats: next });
    showNotice({ message: next ? notices.statsOn : notices.statsOff }, 3000);
  };
  const doForget = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await forgetHistory();
      showNotice({ message: notices.statsForgotten }, 4000);
    } catch {
      showNotice({ message: notices.statsForgetFailed });
    } finally {
      setBusy(false);
      onCloseForget();
    }
  };
  return (
    <>
      <Sheet visible={privacy} onClose={onClosePrivacy} title={p.title}>
        <Text style={[s.cap, styles.lead]}>{p.lead}</Text>
        <ListRow
          title={p.keep}
          subtitle={p.keepSub}
          accessory={<Toggle value={prefs.keepStats} onValueChange={changeKeep} accessibilityLabel={p.keep} />}
        />
        {row(p.rows)}
        {row(p.days)}
        <Text style={[s.cap, styles.note]}>{p.names}</Text>
        <Text style={[s.cap, styles.note]}>{p.never}</Text>
        <Text style={[s.cap, styles.note]}>{p.backup}</Text>
        <View style={styles.forgetRow}>
          <ListRow
            icon="trash"
            title={p.forget}
            subtitle={p.forgetSub}
            destructive
            onPress={() => {
              onClosePrivacy();
              onOpenForget();
            }}
          />
        </View>
        <View style={styles.actions}>
          <Button label={p.close} variant="ghost" fullWidth onPress={onClosePrivacy} />
        </View>
      </Sheet>
      <Sheet visible={forget} onClose={onCloseForget} title={C.forget.title}>
        <Text style={s.cap}>{C.forget.body}</Text>
        <View style={styles.actions}>
          <ButtonPair>
            <Button label={C.forget.confirm} variant="dangerFilled" fullWidth disabled={busy} onPress={doForget} />
            <Button label={C.forget.cancel} variant="ghost" fullWidth onPress={onCloseForget} />
          </ButtonPair>
        </View>
      </Sheet>
    </>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    lead: { marginBottom: spacing.sm },
    row: { gap: 2, paddingVertical: spacing.md, borderTopWidth: 1 },
    rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
    rowTitle: { ...type.bodyStrong, fontSize: type.size.base, flex: 1 },
    note: { marginTop: spacing.sm },
    forgetRow: { marginTop: spacing.sm, marginHorizontal: -spacing.lg, borderTopWidth: 1, borderTopColor: c.border },
    actions: { gap: spacing.sm, paddingTop: spacing.lg },
  });
