import React from 'react';
import { getPalette, type SemanticTone, type ThemeMode } from '@saferoute/shared';

export interface SafetyBadgeProps {
  label: string;
  tone?: SemanticTone;
  mode?: ThemeMode;
  compact?: boolean;
}

export function SafetyBadge({
  label,
  tone = 'neutral',
  mode = 'light',
  compact = false,
}: SafetyBadgeProps) {
  const palette = getPalette(mode);

  const toneColors: Record<SemanticTone, { bg: string; fg: string; border: string }> = {
    safe: { bg: palette.safeContainer, fg: palette.safe, border: palette.safe },
    caution: {
      bg: palette.cautionContainer,
      fg: palette.caution,
      border: palette.caution,
    },
    sos: { bg: palette.sosContainer, fg: palette.sos, border: palette.sos },
    info: { bg: palette.infoContainer, fg: palette.info, border: palette.info },
    neutral: {
      bg: palette.subtleSurface,
      fg: palette.mutedText,
      border: palette.hairline,
    },
  };

  const c = toneColors[tone];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: compact ? '3px 8px' : '5px 10px',
        borderRadius: 8,
        fontSize: compact ? 11 : 12,
        fontWeight: 700,
        lineHeight: 1.2,
        letterSpacing: '0.02em',
        fontVariantNumeric: 'tabular-nums',
        backgroundColor: c.bg,
        color: c.fg,
        border: `1px solid ${c.border}40`,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 6,
          height: 6,
          borderRadius: 999,
          backgroundColor: c.fg,
        }}
      />
      {label}
    </span>
  );
}
