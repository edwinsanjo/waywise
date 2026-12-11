import React from 'react';
import { getPalette, type SemanticTone, type ThemeMode } from '@saferoute/shared';

export interface SurfaceCardProps {
  children: React.ReactNode;
  mode?: ThemeMode;
  highlightTone?: SemanticTone;
  padding?: number;
  className?: string;
}

export function SurfaceCard({
  children,
  mode = 'dark',
  highlightTone,
  padding = 18,
  className,
}: SurfaceCardProps) {
  const palette = getPalette(mode);
  const borderColor =
    highlightTone === 'sos'
      ? palette.sos
      : highlightTone === 'safe'
        ? palette.safe
        : highlightTone === 'caution'
          ? palette.caution
          : palette.hairline;

  const backgroundColor =
    highlightTone === 'sos' ? palette.sosContainer : palette.surface;

  return (
    <div
      className={className}
      style={{
        backgroundColor,
        color: palette.text,
        borderRadius: 12,
        border: `${highlightTone ? 1.5 : 1}px solid ${borderColor}`,
        padding,
      }}
    >
      {children}
    </div>
  );
}
