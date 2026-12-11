import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
    <SurfaceCard mode={mode} padding={14}>
      <View style={styles.grid}>
        {items.map((item) => (
          <View key={item.label} style={styles.cell}>
            <Text style={[styles.value, { color: toneColor(item.tone) }]}>
              {String(item.value)}
            </Text>
            <Text style={[styles.label, { color: palette.mutedText }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  cell: {
    minWidth: '45%',
    flexGrow: 1,
    gap: 2,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
