import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getPalette, type ThemeMode } from '@saferoute/shared';
import { ActionButton } from './ActionButton';

export interface StateBannerProps {
  kind: 'error' | 'empty';
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  mode?: ThemeMode;
}

export function StateBanner({
  kind,
  title,
  message,
  actionLabel,
  onAction,
  mode = 'light',
}: StateBannerProps) {
  const palette = getPalette(mode);
  const isError = kind === 'error';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isError ? palette.sosContainer : palette.surface,
          borderColor: isError ? palette.sos : palette.hairline,
        },
      ]}
    >
      <View style={styles.textWrap}>
        {title ? (
          <Text
            style={[
              styles.title,
              { color: isError ? palette.sos : palette.text },
            ]}
          >
            {title}
          </Text>
        ) : null}
        <Text
          style={[
            styles.message,
            { color: isError ? palette.sos : palette.mutedText },
          ]}
        >
          {message}
        </Text>
      </View>
      {actionLabel && onAction ? (
        <ActionButton
          label={actionLabel}
          onPress={onAction}
          variant={isError ? 'sos' : 'outline'}
          mode={mode}
          compact
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  textWrap: {
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
});
