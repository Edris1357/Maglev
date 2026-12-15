import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { parseAuthCode } from '../../../utils/assistantApp/openrouterAuth';
import { useTheme } from '../../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../../constants/theme';
import { Button } from '../../ui';
import { Field } from './Field';

/** OpenRouter's own page talks about a terminal; this is not one. */
const TERMINAL_NOTE = 'صفحهٔ OpenRouter ممکن است بگوید کد را در یک ترمینال بچسبانید. به‌جای آن، کد را همین‌جا در برنامه بچسبانید.';

/** Sign in with OpenRouter: the primary way to get a key (noKey, editing, invalid). */
export function OpenRouterSignInButton({ onPress, primary = true }: { onPress: () => void; primary?: boolean }) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={s.wrap}>
      <Button label="ورود با OpenRouter" onPress={onPress} variant={primary ? 'primary' : 'secondary'} fullWidth testID="assistant-sign-in" />
      <Text style={s.caption}>یک کلید برای مدل‌های بسیار. در openrouter.ai وارد می‌شوید، بعد کدی را که نشانتان می‌دهد می‌چسبانید.</Text>
      <Text style={s.caption}>{TERMINAL_NOTE}</Text>
    </View>
  );
}

/** awaitingCode: paste the code. exchanging: wait. Both can be cancelled. */
export function OpenRouterCodeEntry({
  exchanging,
  error,
  onSubmit,
  onCancel,
}: {
  exchanging: boolean;
  error: string | null;
  onSubmit: (pasted: string) => void;
  onCancel: () => void;
}) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const [code, setCode] = useState('');
  const codeRef = useRef(code);
  codeRef.current = code;

  // Back from the OpenRouter page: if the clipboard holds something code-shaped, fill it in (never submit).
  useEffect(() => {
    if (exchanging) return;
    const sub = AppState.addEventListener('change', async (st) => {
      if (st !== 'active' || codeRef.current) return;
      try {
        const found = parseAuthCode((await Clipboard.getStringAsync()).trim());
        if (found && !codeRef.current) setCode(found);
      } catch {
        // No clipboard access: the user can still paste by hand.
      }
    });
    return () => sub.remove();
  }, [exchanging]);

  const paste = async () => {
    let clip = '';
    try {
      clip = (await Clipboard.getStringAsync()).trim();
    } catch {
      // The empty-code hint shows from onSubmit.
    }
    setCode(clip);
    onSubmit(clip);
  };
  return (
    <View style={s.wrap}>
      <Text style={s.title}>{exchanging ? 'در حال گرفتن کلید شما' : 'در OpenRouter تمام کنید'}</Text>
      {exchanging ? (
        <Text style={s.caption}>یک لحظه صبر کنید.</Text>
      ) : (
        <>
          <Text style={s.caption}>وارد شوید و «اجازه بده» را بزنید. OpenRouter یک کد نشان می‌دهد. آن را کپی کنید، برگردید و «چسباندن کد» را بزنید. این کد ۱۰ دقیقه کار می‌کند.</Text>
          <Text style={s.caption}>{TERMINAL_NOTE}</Text>
          <Field label="کد از OpenRouter" value={code} onChangeText={setCode} placeholder="کد را بچسبانید" onSubmitEditing={() => onSubmit(code)} testID="assistant-code" />
          {error ? (
            <Text style={s.error} accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}
        </>
      )}
      <View style={s.actions}>
        {exchanging ? null : <Button label="چسباندن کد" variant="secondary" onPress={paste} testID="assistant-code-paste" />}
        {exchanging ? null : <Button label="ادامه" onPress={() => onSubmit(code)} disabled={!code.trim()} testID="assistant-code-continue" />}
        <Button label="لغو" variant="ghost" onPress={onCancel} testID="assistant-sign-in-cancel" />
      </View>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    wrap: { gap: spacing.sm },
    title: { ...type.bodyStrong, fontSize: type.size.lg, color: c.text },
    caption: { ...type.body, fontSize: type.size.sm, lineHeight: type.lineHeight.sm, color: c.textMuted },
    error: { ...type.body, fontSize: type.size.sm, color: c.danger },
    actions: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'flex-end' },
  });
