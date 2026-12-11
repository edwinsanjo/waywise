import React from 'react';
import { getPalette, type SemanticTone, type ThemeMode } from '@saferoute/shared';

export interface StatItem {
  label: string;
  value: string | number;
  tone?: SemanticTone;
}

export interface StatStripProps {
  items: StatItem[];
  mode?: ThemeMode;
}

export function StatStrip({ items, mode = 'dark' }: StatStripProps) {
  const palette = getPalette(mode);

  const toneColor = (tone?: SemanticTone) => {
    switch (tone) {
      case 'safe':
        return palette.safe;
      case 'caution':
        return palette.caution;
      case 'sos':
        return palette.sos;
      case 'info':
        return palette.info;
      default:
        return palette.text;
    }
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        backgroundColor: palette.surface,
        border: `1px solid ${palette.hairline}`,
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      {items.map((item, idx) => (
        <div
          key={item.label}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            padding: '14px 16px',
            borderLeft: idx > 0 ? `1px solid ${palette.hairline}` : undefined,
            borderTop: `1px solid transparent`,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: palette.mutedText,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {item.label}
          </span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              lineHeight: 1.15,
              fontVariantNumeric: 'tabular-nums',
              color: toneColor(item.tone),
            }}
          >
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
