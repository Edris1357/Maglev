import React from 'react';
import { Stack } from 'expo-router';
import { ListRow, Toggle } from '../../components/ui';
import { View } from 'react-native';
import { Card, Caption, SettingsPage } from '../../components/settings/SettingsParts';
import { spacing } from '../../constants/theme';
import { ExperimentalTag } from '../../components/ui';
import { assistantPrefs, useAssistantPrefs } from '../../utils/prefs/assistantApp';
import { ProviderSection } from '../../components/assistant/provider/ProviderSection';
import { SectionHeader } from '../../components/ui';

const fmt = (n: number) => n.toLocaleString();

export default function AssistantSettings() {
  const p = useAssistantPrefs();
  const used = p.tokensUsed.input + p.tokensUsed.output;
  return (
    <SettingsPage title="دستیار">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <ListRow
          title="دستیار"
          subtitle="زبانهٔ دستیار را اضافه می‌کند. وقتی خاموش است، زبانه نیست و چیزی به هیچ‌جا فرستاده نمی‌شود."
          accessory={
            <Toggle
              value={p.enabled}
              onValueChange={(v) => assistantPrefs.update({ enabled: v })}
              accessibilityLabel="دستیار"
            />
          }
        />
        {used > 0 ? (
          <ListRow
            title="توکن‌های مصرف‌شده"
            value={fmt(used)}
            subtitle={`${fmt(p.tokensUsed.input)} فرستاده‌شده · ${fmt(p.tokensUsed.output)} دریافت‌شده`}
          />
        ) : null}
        {p.warningAcceptedAt ? (
          <ListRow
            title="نمایش دوبارهٔ اطلاعیهٔ استفاده"
            subtitle="دفعهٔ بعد که زبانهٔ دستیار را باز کنید آن را می‌بینید."
            onPress={() => assistantPrefs.update({ warningAcceptedAt: null })}
          />
        ) : null}
      </Card>
      <View style={{ gap: spacing.sm }}>
        <ExperimentalTag />
        <Caption>آزمایشی است. ممکن است اشتباه کند و ویژگی‌ها تغییر کنند.</Caption>
      </View>
      <SectionHeader title="ارائه‌دهنده" />
      <ProviderSection />
    </SettingsPage>
  );
}
