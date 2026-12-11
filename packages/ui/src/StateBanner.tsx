import React from 'react';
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
    <div
      role={isError ? 'alert' : 'status'}
      style={{
        display: 'flex',
        flexDirection: isError ? 'row' : 'column',
        alignItems: isError ? 'center' : 'flex-start',
        justifyContent: 'space-between',
        gap: 12,
        padding: 16,
        borderRadius: 14,
        backgroundColor: isError ? palette.sosContainer : palette.surface,
        border: `1px solid ${isError ? palette.sos : palette.hairline}`,
        color: palette.text,
      }}
    >
      <div>
        {title ? (
          <div
            style={{
              fontWeight: 700,
              fontSize: 15,
              marginBottom: 4,
              color: isError ? palette.sos : palette.text,
            }}
          >
            {title}
          </div>
        ) : null}
        <div
          style={{
            fontSize: 14,
            color: isError ? palette.sos : palette.mutedText,
            lineHeight: 1.45,
          }}
        >
          {message}
        </div>
      </div>
      {actionLabel && onAction ? (
        <ActionButton
          label={actionLabel}
          onPress={onAction}
          variant={isError ? 'sos' : 'outline'}
          mode={mode}
          compact
        />
      ) : null}
    </div>
  );
}
