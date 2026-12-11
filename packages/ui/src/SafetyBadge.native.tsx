import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
    <View
      style={[
        styles.badge,
        compact ? styles.compact : styles.regular,
        {
          backgroundColor: c.bg,
          borderColor: `${c.border}55`,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: c.fg }]} />
      <Text style={[styles.text, compact && styles.textCompact, { color: c.fg }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  regular: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  compact: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  textCompact: {
    fontSize: 11,
  },
});
