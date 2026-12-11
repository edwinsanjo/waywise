import React from 'react';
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
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 10,
        padding: '10px 12px',
        borderRadius: 14,
        backgroundColor: palette.surface,
        border: `1px solid ${palette.hairline}`,
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: palette.text,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span style={{ color: palette.safe }}>⇅</span>
        {label}
      </span>

      <select
        aria-label={label}
        value={selectedKey}
        onChange={(e) => {
          const nextKey = e.target.value;
          const match = options.find((o) => o.key === nextKey);
          onSortChanged(nextKey, match?.defaultAscending ?? true);
        }}
        style={{
          height: 40,
          padding: '0 12px',
          borderRadius: 10,
          border: `1px solid ${palette.hairline}`,
          backgroundColor: palette.subtleSurface,
          color: palette.text,
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {options.map((opt) => (
          <option key={opt.key} value={opt.key}>
            {opt.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => onSortChanged(selectedKey, !ascending)}
        style={{
          height: 40,
          minWidth: 74,
          padding: '0 12px',
          borderRadius: 10,
          border: `1px solid ${palette.hairline}`,
          backgroundColor: palette.subtleSurface,
          color: palette.text,
          fontSize: 12,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        {ascending ? '↑ Asc' : '↓ Desc'}
      </button>

      {trailing ? <div style={{ marginLeft: 'auto' }}>{trailing}</div> : null}
    </div>
  );
}
