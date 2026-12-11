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
  mode = 'dark',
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
    sos: { bg: '#ef4444', fg: '#ffffff', border: '#ef4444' },
    safe: { bg: palette.safe, fg: mode === 'dark' ? '#0b132b' : '#ffffff', border: palette.safe },
    outline: {
      bg: 'transparent',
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
        minHeight: variant === 'sos' ? 52 : compact ? 38 : 44,
        padding: compact ? '6px 12px' : '10px 18px',
        borderRadius: 8,
        border: `1px solid ${s.border}`,
        backgroundColor: s.bg,
        color: s.fg,
        fontSize: compact ? 12.5 : 13.5,
        fontWeight: 700,
        letterSpacing: '-0.01em',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'opacity 120ms ease, background-color 120ms ease',
      }}
    >
      {label}
    </button>
  );
}
