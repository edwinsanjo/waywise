import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getPalette, type SemanticTone, type ThemeMode } from '@saferoute/shared';

export interface SurfaceCardProps {
  children: React.ReactNode;
  mode?: ThemeMode;
  highlightTone?: SemanticTone;
  padding?: number;
}

export function SurfaceCard({
  children,
  mode = 'light',
  highlightTone,
  padding = 16,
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
    <View
      style={[
        styles.card,
        {
          backgroundColor,
          borderColor,
          borderWidth: highlightTone ? 1.8 : 1,
          padding,
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
  },
});
