import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getPalette, type SortOption, type ThemeMode } from '@saferoute/shared';

export interface SortFilterBarProps {
  options: SortOption[];
  selectedKey: string;
  ascending: boolean;
  onSortChanged: (key: string, ascending: boolean) => void;
  label?: string;
  mode?: ThemeMode;
  trailing?: React.ReactNode;
}

export function SortFilterBar({
  options,
  selectedKey,
  ascending,
  onSortChanged,
  label = 'Sort by',
  mode = 'light',
  trailing,
}: SortFilterBarProps) {
  const palette = getPalette(mode);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.surface, borderColor: palette.hairline },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: palette.text }]}>
          <Text style={{ color: palette.safe }}>⇅ </Text>
          {label}
        </Text>
        <Pressable
          onPress={() => onSortChanged(selectedKey, !ascending)}
          accessibilityRole="button"
          accessibilityLabel={`Toggle sort direction ${ascending ? 'ascending' : 'descending'}`}
          style={[
            styles.dirButton,
            { backgroundColor: palette.subtleSurface, borderColor: palette.hairline },
          ]}
        >
          <Text style={[styles.dirText, { color: palette.text }]}>
            {ascending ? '↑ Asc' : '↓ Desc'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {options.map((opt) => {
          const active = opt.key === selectedKey;
          return (
            <Pressable
              key={opt.key}
              onPress={() => onSortChanged(opt.key, opt.defaultAscending)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.safeContainer : palette.subtleSurface,
                  borderColor: active ? palette.safe : palette.hairline,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? palette.safe : palette.mutedText },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  dirButton: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dirText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chipRow: {
    gap: 8,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  trailing: {
    paddingTop: 2,
  },
});
