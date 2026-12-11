import React from 'react';
import { getPalette, type ThemeMode } from '@saferoute/shared';

export type ActionButtonVariant = 'primary' | 'sos' | 'safe' | 'outline' | 'ghost';

export interface ActionButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ActionButtonVariant;
  mode?: ThemeMode;
  disabled?: boolean;
  fullWidth?: boolean;
  type?: 'button' | 'submit';
  compact?: boolean;
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  mode = 'light',
  disabled = false,
  fullWidth = false,
  type = 'button',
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
    <button
      type={type}
      disabled={disabled}
      onClick={onPress}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: fullWidth ? '100%' : undefined,
        minHeight: variant === 'sos' ? 54 : compact ? 40 : 48,
        padding: compact ? '8px 14px' : '12px 18px',
        borderRadius: 12,
        border: `1px solid ${s.border}`,
        backgroundColor: s.bg,
        color: s.fg,
        fontSize: compact ? 13 : 14,
        fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        transition: 'opacity 120ms ease',
      }}
    >
      {label}
    </button>
  );
}
