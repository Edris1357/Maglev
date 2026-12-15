import React, { useEffect, useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, type Href } from 'expo-router';
import Constants from 'expo-constants';
import { maglevEngine } from 'maglev-engine';
import { ThemeColors, spacing, touch, type } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Button, Dialog, ListRow, PressableScale } from '../../components/ui';
import { useMaglevEngine } from '../../context/EngineContext';
import { Card, SettingsPage } from '../../components/settings/SettingsParts';
import { Wordmark } from '../../components/settings/Wordmark';
import { EdrisMark } from '../../components/brand/EdrisMark';
import { errorScreenCopy, updateCopy } from '../../constants/copy';
import { clearCrashLog, copyCrashReport, getCrashLog } from '../../utils/crashLog';
import * as Clipboard from 'expo-clipboard';
import { REPO_URL } from '../../components/settings/StarTicket';
import { PixelIcon } from '../../components/PixelIcon';
import { REDDIT_URL, aboutExtrasCopy } from '../../constants/aboutCopy';
import { openBugReport } from '../../utils/update/reportBug';
import { useHasUpdate } from '../../components/settings/updates/useHasUpdate';

type Extra = { homepage?: string; privacyUrl?: string };

export default function AboutSettings() {
  const { colors } = useTheme();
  const router = useRouter();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [crashCount, setCrashCount] = useState(() => getCrashLog().length);
  const [engine, setEngine] = useState<string>('—');
  const appVersion = Constants.expoConfig?.version ?? '—';
  const extra = (Constants.expoConfig?.extra ?? {}) as Extra;
  const { hasUpdate, version } = useHasUpdate();

  useEffect(() => {
    let alive = true;
    maglevEngine
      .version()
      .then((v) => {
        if (!alive) return;
        setEngine(v.engine === 'unavailable' || !v.version ? 'در دسترس نیست' : `${v.engine} ${v.version}`);
      })
      .catch(() => alive && setEngine('در دسترس نیست'));
    return () => {
      alive = false;
    };
  }, []);

  const links = [
    extra.homepage && { title: 'وب‌سایت', url: extra.homepage, icon: 'network' },
    extra.privacyUrl && { title: 'سیاست حریم خصوصی', url: extra.privacyUrl, icon: 'shield' },
  ].filter(Boolean) as { title: string; url: string; icon: 'network' | 'shield' }[];

  const openUpdates = () => router.push('/settings/updates');

  const { showNotice } = useMaglevEngine();
  const [logWarning, setLogWarning] = useState(false);
  const [sharing, setSharing] = useState(false);
  const shareLog = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const made = await maglevEngine.exportDebugLog();
      if (!made.ok) throw new Error(made.code);
      const shared = await maglevEngine.shareDebugLog(made.uri);
      if (!shared.ok) throw new Error(shared.code);
    } catch {
      showNotice({ message: aboutExtrasCopy.debugLog.failed });
    } finally {
      setSharing(false);
      setLogWarning(false);
    }
  };

  const external = <PixelIcon name="external" size={16} color={colors.textFaint} />;

  return (
    <SettingsPage title="درباره">
      <Stack.Screen options={{ headerShown: false }} />
      <View style={s.brand}>
        <EdrisMark size={96} />
        <Wordmark />
        <Text style={s.subtitleFa} accessibilityRole="header">دانلودر ادریس</Text>
        <Text style={s.tagline}>{aboutExtrasCopy.tagline}</Text>
      </View>
      <Card>
        <ListRow
          title="طراح و سازنده: ادریس صالح زاده"
          subtitle="دانلودر ادریس (Edris Downloader)"
          icon="heart"
          iconTone="accent"
        />
        {hasUpdate && version ? (
          <ListRow title={updateCopy.available(version)} icon="download" onPress={openUpdates} />
        ) : null}
        <ListRow title={updateCopy.report.title} subtitle={updateCopy.report.subtitle} icon="external" onPress={openBugReport} />
        <ListRow
          title={aboutExtrasCopy.debugLog.title}
          subtitle={aboutExtrasCopy.debugLog.subtitle}
          icon="copy"
          onPress={() => setLogWarning(true)}
        />
        <ListRow
          title="بر پایهٔ Maglev ساختهٔ Harsh (Kaos599)"
          subtitle="فورک Edris Downloader — کد منبع در GitHub؛ مجوز متن‌باز GPL-3.0"
          icon="code"
          onPress={() => void Linking.openURL(REPO_URL)}
          accessibilityHint="کد منبع Edris Downloader را در GitHub باز می‌کند"
        />
        <ListRow
          title={aboutExtrasCopy.reddit.title}
          subtitle={aboutExtrasCopy.reddit.subtitle}
          icon="peers"
          accessory={external}
          onPress={() => void Linking.openURL(REDDIT_URL)}
          accessibilityHint={aboutExtrasCopy.reddit.hint}
        />
        <ListRow
          title={aboutExtrasCopy.licence.title}
          value={aboutExtrasCopy.licence.value}
          icon="file"
          onPress={() => router.push('/settings/licenses' as Href)}
          accessibilityHint={aboutExtrasCopy.licence.hint}
        />
        <ListRow
          title={aboutExtrasCopy.releaseNotes}
          value={appVersion}
          icon="clock"
          onPress={() => router.push('/settings/whats-new' as Href)}
        />
        {links.map((l) => (
          <ListRow key={l.url} title={l.title} icon={l.icon} accessory={external} onPress={() => void Linking.openURL(l.url)} />
        ))}
      </Card>
      {crashCount > 0 ? (
        <Card>
          <ListRow
            title={errorScreenCopy.copy}
            subtitle={errorScreenCopy.about.subtitle}
            icon="copy"
            onPress={() => void copyCrashReport()}
          />
          <ListRow
            title={errorScreenCopy.about.clear}
            icon="trash"
            onPress={() => {
              clearCrashLog();
              setCrashCount(0);
            }}
          />
        </Card>
      ) : null}
      <PressableScale
        onPress={openUpdates}
        style={s.footer}
        accessibilityRole="button"
        accessibilityLabel={`نسخهٔ ${appVersion}. به‌روزرسانی‌ها را باز می‌کند`}
      >
        <Text style={s.footerText}>{`نسخهٔ ${appVersion} · ${engine}`}</Text>
      </PressableScale>
      <Dialog
        visible={logWarning}
        onClose={() => setLogWarning(false)}
        title={aboutExtrasCopy.debugLog.dialogTitle}
        actions={
          <>
            <Button label={aboutExtrasCopy.debugLog.share} fullWidth loading={sharing} onPress={() => void shareLog()} />
            <Button
              label={aboutExtrasCopy.debugLog.cancel}
              variant="secondary"
              fullWidth
              onPress={() => setLogWarning(false)}
            />
          </>
        }
      >
        <Text style={s.dialogBody}>{aboutExtrasCopy.debugLog.dialogBody}</Text>
      </Dialog>
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    brand: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxl },
    subtitleFa: { ...type.heading, fontSize: type.size.lg, lineHeight: type.lineHeight.lg, color: c.accent, textAlign: 'center', marginTop: -spacing.md },
    tagline: { ...type.body, fontSize: type.size.base, lineHeight: type.lineHeight.base, color: c.textMuted, textAlign: 'center', paddingHorizontal: spacing.lg },
    footer: { minHeight: touch.min, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md },
    dialogBody: { ...type.body, color: c.textMuted },
    footerText: { ...type.mono, fontSize: type.size.md, lineHeight: type.lineHeight.md, color: c.textMuted, textAlign: 'center' },
  });
