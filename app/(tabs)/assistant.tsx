import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { PixelIcon, PixelIconName } from '../../components/PixelIcon';
import { Button, Screen } from '../../components/ui';
import { AssistantChatView } from '../../components/assistant/AssistantChatView';
import type { ToolRunner } from '../../utils/assistant/runtime';
import { createAppToolRunner } from '../../utils/assistantApp/appToolRunner';
import { useAssistantChat } from '../../utils/assistantApp/useAssistantChat';
import { assistantPrefs, useAssistantPrefs } from '../../utils/prefs/assistantApp';

/** The usage notice: shown until accepted (Settings > Assistant can show it again). */
const NOTICE: { icon: PixelIconName; title: string; body: string }[] = [
  {
    icon: 'external',
    title: 'چه چیزی فرستاده می‌شود',
    body: 'پیام‌های شما و نام‌ها، حجم‌ها و نتایج جست‌وجوی تورنت‌هایی که دستیار نگاه می‌کند، به ارائه‌دهندهٔ هوش مصنوعی‌ای که انتخاب می‌کنید می‌روند. فایل‌های شما هرگز از گوشی بیرون نمی‌روند.',
  },
  {
    icon: 'shield',
    title: 'کلید شما همین‌جا می‌ماند',
    body: 'کلید API شما در فضای ذخیره‌سازی امن همین گوشی نگه داشته می‌شود و فقط برای همان ارائه‌دهنده فرستاده می‌شود.',
  },
  {
    icon: 'warning',
    title: 'ممکن است اشتباه کند',
    body: 'پیش از تأیید، نام، حجم و منبع روی هر کارت را بررسی کنید.',
  },
  {
    icon: 'check',
    title: 'بدون ضربهٔ شما هیچ اتفاقی نمی‌افتد',
    body: 'فقط پیشنهاد می‌دهد. افزودن، حذف و تغییر هر چیزی نیاز دارد که «تأیید» را بزنید.',
  },
  {
    icon: 'bandwidth',
    title: 'ارائه‌دهندهٔ شما ممکن است هزینه بگیرد',
    body: 'هر پیام روی حساب ارائه‌دهندهٔ شما توکن مصرف می‌کند. برنامه تعداد را نشان می‌دهد، نه هزینه را.',
  },
];

/** One runner for the app's lifetime: the chat controller is keyed by it, so the chat survives leaving the tab. */
let runner: ToolRunner | null = null;
const appRunner = () => (runner ??= createAppToolRunner());

export default function AssistantTab() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const prefs = useAssistantPrefs();
  const chat = useAssistantChat(appRunner());
  const openSettings = useCallback(() => router.push('/settings/assistant' as never), [router]);
  const chooseFiles = useCallback((source: string) => router.push({ pathname: '/add-torrent', params: { source } }), [router]);

  if (!prefs.warningAcceptedAt) {
    return (
      <Screen title="دستیار">
        <ScrollView contentContainerStyle={styles.notice}>
          <Text style={styles.lead}>پیش از شروع</Text>
          {NOTICE.map((n) => (
            <View key={n.title} style={styles.point}>
              <PixelIcon name={n.icon} size={20} color={colors.accentText} />
              <View style={styles.pointText}>
                <Text style={styles.pointTitle}>{n.title}</Text>
                <Text style={styles.pointBody}>{n.body}</Text>
              </View>
            </View>
          ))}
          <Text style={styles.legal}>فقط چیزی را دانلود کنید که حقش را دارید.</Text>
          <View style={styles.actions}>
            <Button label="متوجه شدم" fullWidth onPress={() => assistantPrefs.update({ warningAcceptedAt: Date.now() })} />
            <Button label="الان نه" variant="ghost" fullWidth onPress={() => router.navigate('/')} />
          </View>
        </ScrollView>
      </Screen>
    );
  }

  return <AssistantChatView chat={chat} onOpenSettings={openSettings} onChooseFiles={chooseFiles} />;
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    notice: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
    lead: { ...type.heading, fontSize: type.size.xl, color: c.text },
    point: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
    pointText: { flex: 1, gap: spacing.xs },
    pointTitle: { ...type.bodyStrong, fontSize: type.size.lg, color: c.text },
    pointBody: { ...type.body, fontSize: type.size.md, color: c.textMuted, lineHeight: 23 },
    legal: { ...type.body, fontSize: type.size.sm, color: c.textMuted },
    actions: { gap: spacing.sm, marginTop: spacing.sm },
  });

export { ErrorBoundary } from '../../components/ErrorScreen';
