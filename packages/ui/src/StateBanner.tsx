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
  mode = 'dark',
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
        padding: '14px 16px',
        borderRadius: 10,
        backgroundColor: isError ? palette.sosContainer : palette.subtleSurface,
        border: `1px solid ${isError ? palette.sos : palette.hairline}`,
        color: palette.text,
      }}
    >
      <div>
        {title ? (
          <div
            style={{
              fontWeight: 700,
              fontSize: 14,
              marginBottom: 2,
              color: isError ? palette.sos : palette.text,
            }}
          >
            {title}
          </div>
        ) : null}
        <div
          style={{
            fontSize: 13,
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
