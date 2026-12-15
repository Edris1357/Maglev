import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { formatSpeed } from '../constants/format';
import { Button } from './ui';

export interface SpeedTelemetryHeaderProps {
  downloadBytes: number;
  uploadBytes: number;
  /** Show توقف همه when something is running, otherwise ادامهٔ همه. */
  canPause: boolean;
  canResume: boolean;
  onPauseAll: () => void;
  onResumeAll: () => void;
}

export function SpeedTelemetryHeader({ downloadBytes, uploadBytes, canPause, canResume, onPauseAll, onResumeAll }: SpeedTelemetryHeaderProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.strip}>
      <View style={styles.speeds}>
        <Text style={[styles.speed, { color: colors.download }]} accessibilityLabel={`دانلود ${formatSpeed(downloadBytes)}`}>
          {`↓ ${formatSpeed(downloadBytes)}`}
        </Text>
        <Text style={[styles.speed, { color: colors.upload }]} accessibilityLabel={`بارگذاری ${formatSpeed(uploadBytes)}`}>
          {`↑ ${formatSpeed(uploadBytes)}`}
        </Text>
      </View>
      {canPause ? (
        <Button label="توقف همه" variant="secondary" icon="pause" onPress={onPauseAll} />
      ) : canResume ? (
        <Button label="ادامهٔ همه" variant="secondary" icon="play" onPress={onResumeAll} />
      ) : null}
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    strip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      backgroundColor: c.bg,
    },
    speeds: { flexDirection: 'row', gap: spacing.lg, flexShrink: 1 },
    speed: { ...type.monoBold, fontSize: type.size.md },
  });
