import React from 'react';
import { Field } from './Field';

/** API key. Hidden as you type. It is saved in the phone's secure storage only after the model test passes. */
export function KeyField({ value, onChange, editable = true }: { value: string; onChange: (t: string) => void; editable?: boolean }) {
  return (
    <Field
      label="کلید API"
      value={value}
      onChangeText={onChange}
      secure
      editable={editable}
      placeholder="کلید خود را بچسبانید"
      caption="در فضای ذخیره‌سازی امن همین گوشی نگه داشته می‌شود. جز برای ارائه‌دهنده به هیچ‌جا فرستاده نمی‌شود."
      testID="assistant-key"
    />
  );
}
