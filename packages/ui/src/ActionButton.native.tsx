import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { getPalette, type ThemeMode } from '@saferoute/shared';

export type ActionButtonVariant = 'primary' | 'sos' | 'safe' | 'outline' | 'ghost';

export interface ActionButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ActionButtonVariant;
  mode?: ThemeMode;
  disabled?: boolean;
  fullWidth?: boolean;
  compact?: boolean;
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  mode = 'light',
  disabled = false,
  fullWidth = false,
  compact = false,
}: ActionButtonProps) {
  const palette = getPalette(mode);

  const stylesMap: Record<
    ActionButtonVariant,
    { bg: string; fg: string; border: string }
  > = {
    primary: { bg: palette.primary, fg: palette.onPrimary, border: palette.primary },
    sos: { bg: '#dc2626', fg: '#ffffff', border: '#dc2626' },
    safe: { bg: '#15803d', fg: '#ffffff', border: '#15803d' },
    outline: {
      bg: palette.surface,
      fg: palette.text,
      border: palette.hairline,
    },
    ghost: { bg: 'transparent', fg: palette.mutedText, border: 'transparent' },
  };

  const s = stylesMap[variant];

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        variant === 'sos' ? styles.sosHeight : compact ? styles.compactHeight : styles.regularHeight,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: s.bg,
          borderColor: s.border,
          opacity: disabled ? 0.55 : pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text style={[styles.text, compact && styles.textCompact, { color: s.fg }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  regularHeight: {
    minHeight: 48,
    paddingVertical: 12,
  },
  compactHeight: {
    minHeight: 40,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  sosHeight: {
    minHeight: 54,
    paddingVertical: 14,
  },
  fullWidth: {
    width: '100%',
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
  },
  textCompact: {
    fontSize: 13,
  },
});
