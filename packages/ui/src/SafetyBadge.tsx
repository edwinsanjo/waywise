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
  mode = 'dark',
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
        padding: compact ? '2px 7px' : '4px 9px',
        borderRadius: 6,
        fontSize: compact ? 10.5 : 11,
        fontWeight: 700,
        lineHeight: 1.2,
        letterSpacing: '0.04em',
        fontVariantNumeric: 'tabular-nums',
        backgroundColor: c.bg,
        color: c.fg,
        border: `1px solid ${c.border}55`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}
