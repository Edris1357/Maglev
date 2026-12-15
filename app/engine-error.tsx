import React, { useCallback, useMemo } from 'react';
import { Platform, ScrollView, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Screen, EmptyBlock } from '../components/ui';
import { useMaglevEngine } from '../context/EngineContext';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing } from '../constants/theme';
import { empty } from '../constants/copy';
import { maglevEngine } from 'maglev-engine';
import { START_ENGINE_LABEL, engineFailureAction } from '../utils/addErrorNotice';

export default function EngineErrorScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { engineStatus, retryEngine } = useMaglevEngine();
  const failure = engineFailureAction(engineStatus.kind === 'unavailable' ? engineStatus.code : undefined);
  const message = engineStatus.kind === 'starting'
    ? 'راه‌اندازی دانلودر بیش از حد طول کشید.'
    : engineStatus.message || "دانلودر دلیلش را نگفت.";

  const copyDetails = useCallback(async () => {
    const details = [
      empty.engineError.title,
      message,
      `سکو: ${Platform.OS} ${String(Platform.Version)}`,
    ].join('\n');
    try {
      await Clipboard.setStringAsync(details);
    } catch {
      // Clipboard unavailable; nothing else to do.
    }
  }, [message]);

  // Pick folder again: choose a folder (it is persisted as the target), then start the engine.
  const primaryPress = useCallback(async () => {
    if (failure.action === 'pickFolder') {
      try {
        await maglevEngine.pickDownloadFolder();
      } catch {
        // The picker failed; starting again below still reports the real reason.
      }
    }
    await retryEngine();
  }, [failure.action, retryEngine]);

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']} testID="engine-error">
      {/* Scrollable: a long failure message at a large font outgrows the screen, and a fixed
          centred column would spill into the status bar above and the navigation bar below. */}
      <ScrollView contentContainerStyle={styles.center} showsVerticalScrollIndicator={false}>
        <EmptyBlock
          icon="warning"
          error
          title={empty.engineError.title}
          body={message}
          primary={{ label: failure.label, onPress: primaryPress }}
          secondary={
            failure.action === 'pickFolder'
              ? { label: START_ENGINE_LABEL, onPress: () => void retryEngine() }
              : { label: 'کپی جزئیات', onPress: copyDetails }
          }
        />
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (_c: ThemeColors) =>
  StyleSheet.create({ center: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.lg } });
