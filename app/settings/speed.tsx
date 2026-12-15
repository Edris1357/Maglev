import React from 'react';
import { Stack } from 'expo-router';
import { SectionHeader } from '../../components/ui';
import { SettingsPage } from '../../components/settings/SettingsParts';
import { SpeedSection } from '../../components/settings/SpeedSection';
import { QueueSection } from '../../components/settings/QueueSection';
import { BoostCard } from '../../components/settings/BoostCard';
import { networkCopy } from '../../constants/copy';

export default function SpeedSettings() {
  return (
    <SettingsPage title="سرعت و اشتراک‌گذاری">
      <Stack.Screen options={{ headerShown: false }} />
      <SectionHeader title="سرعت" />
      <SpeedSection />
      <SectionHeader title={networkCopy.boost.header} />
      <BoostCard />
      <SectionHeader title="صف" />
      <QueueSection />
    </SettingsPage>
  );
}
