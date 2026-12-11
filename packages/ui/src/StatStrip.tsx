import React from 'react';
import { getPalette, type SemanticTone, type ThemeMode } from '@saferoute/shared';
import { SurfaceCard } from './SurfaceCard';

export interface StatItem {
  label: string;
  value: string | number;
  tone?: SemanticTone;
}

export interface StatStripProps {
  items: StatItem[];
  mode?: ThemeMode;
}

export function StatStrip({ items, mode = 'light' }: StatStripProps) {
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
        return palette.primary;
    }
  };

  return (
    <SurfaceCard mode={mode} padding={16}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
          gap: 16,
        }}
      >
        {items.map((item) => (
          <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                lineHeight: 1.15,
                fontVariantNumeric: 'tabular-nums',
                color: toneColor(item.tone),
              }}
            >
              {item.value}
            </span>
            <span style={{ fontSize: 12, color: palette.mutedText, fontWeight: 600 }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </SurfaceCard>
  );
}
