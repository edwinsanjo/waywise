'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Moon, RefreshCw, Shield, Sun } from 'lucide-react';
import {
  formatRelativeTime,
  usePolling,
  type LiveShareSession,
  type LocationBreadcrumb,
} from '@saferoute/shared';
import {
  SafetyBadge,
  SafetyMapCanvas,
  StateBanner,
} from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';

export default function LiveTrackTokenPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? '';
  const { api, mode, palette, toggleTheme } = useAdminContext();

  const [share, setShare] = useState<LiveShareSession | null>(null);
  const [history, setHistory] = useState<LocationBreadcrumb[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShare = useCallback(async () => {
    if (!token) return;
    try {
      setError(null);
      const res = await api.trackLiveShare(token);
      setShare(res.share);
      setHistory(res.history);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to locate live share link'
      );
    } finally {
      setLoading(false);
    }
  }, [api, token]);

  useEffect(() => {
    loadShare();
  }, [loadShare]);

  usePolling(loadShare, 8000, Boolean(share?.isActive));

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      <header
        className="px-5 md:px-10 py-4 flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: '#0b132b',
          borderBottom: '1px solid #3a506b',
          color: '#f1f5f9',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: '#1c2541', border: '1px solid #5bc0be' }}
          >
            <Shield className="w-4 h-4 text-[#5bc0be]" />
          </div>
          <div>
            <div className="font-mono text-xs font-bold text-white tabular-nums">
              {token}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#8da2bd]">
              Live Journey Feed
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadShare}
            className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1] cursor-pointer"
            style={{ backgroundColor: '#1c2541', border: '1px solid #3a506b' }}
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#5bc0be]" />
            <span>Sync</span>
          </button>
          <Link
            href="/track"
            className="h-9 px-3 rounded-lg flex items-center text-xs font-semibold text-[#5bc0be]"
            style={{ border: '1px solid #3a506b' }}
          >
            Switch Token
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-lg flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: '#1c2541', border: '1px solid #3a506b' }}
          >
            {mode === 'dark' ? (
              <Sun className="w-4 h-4 text-[#5bc0be]" />
            ) : (
              <Moon className="w-4 h-4 text-[#5bc0be]" />
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 p-5 md:p-8 max-w-5xl w-full mx-auto flex flex-col gap-5">
        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadShare}
            mode={mode}
          />
        ) : null}

        {loading && !share ? (
          <div
            className="p-4 rounded-xl font-mono text-xs"
            style={{
              backgroundColor: palette.surface,
              border: `1px solid ${palette.hairline}`,
              color: palette.mutedText,
            }}
          >
            CONNECTING TO LIVE TELEMETRY…
          </div>
        ) : null}

        {share ? (
          <>
            <section
              className="rounded-xl p-5 md:p-6"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${share.isActive ? palette.safe : palette.hairline}`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div
                    className="font-mono text-[10px] uppercase tracking-widest mb-1"
                    style={{ color: palette.mutedText }}
                  >
                    ACTIVE ROUTE CORRIDOR
                  </div>
                  <h1 className="font-display text-xl md:text-2xl font-extrabold">
                    {share.ownerName ?? 'SafeRoute Commuter'} →{' '}
                    {share.destination_name}
                  </h1>
                </div>
                <SafetyBadge
                  label={share.isActive ? 'LIVE TRACKING' : 'ENDED'}
                  tone={share.isActive ? 'safe' : 'neutral'}
                  mode={mode}
                />
              </div>

              <div className="mb-4">
                <div className="flex justify-between font-mono text-xs font-bold mb-1.5 tabular-nums">
                  <span style={{ color: palette.mutedText }}>PROGRESS</span>
                  <span style={{ color: palette.safe }}>
                    {share.progress_percent}%
                  </span>
                </div>
                <div
                  className="w-full h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: palette.canvas }}
                >
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${share.progress_percent}%`,
                      backgroundColor: palette.safe,
                    }}
                  />
                </div>
              </div>

              <div
                className="font-mono text-[11px] tabular-nums flex flex-wrap gap-x-5 gap-y-1"
                style={{ color: palette.mutedText }}
              >
                <span>
                  GPS {share.current_lat.toFixed(4)},{' '}
                  {share.current_lng.toFixed(4)}
                </span>
                <span>Started {formatRelativeTime(share.started_at)}</span>
                <span>
                  Shared with: {share.sharedWith.join(', ') || 'Trusted contacts'}
                </span>
              </div>
            </section>

            <SafetyMapCanvas
              breadcrumbs={history}
              userLat={share.current_lat}
              userLng={share.current_lng}
              height={320}
            />

            <section
              className="rounded-xl p-5"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.hairline}`,
              }}
            >
              <h2
                className="font-mono text-[11px] uppercase tracking-widest pb-2.5 mb-2"
                style={{
                  color: palette.mutedText,
                  borderBottom: `1px solid ${palette.hairline}`,
                }}
              >
                GPS Breadcrumb Log
              </h2>
              {history.length === 0 ? (
                <div className="text-xs py-2" style={{ color: palette.mutedText }}>
                  No breadcrumb points recorded yet.
                </div>
              ) : (
                <div className="divide-y" style={{ borderColor: palette.hairline }}>
                  {history
                    .slice()
                    .reverse()
                    .map((pt) => (
                      <div
                        key={pt.id}
                        className="flex items-center justify-between font-mono text-xs tabular-nums py-2.5"
                        style={{ borderColor: palette.hairline }}
                      >
                        <span className="font-semibold">
                          {pt.latitude.toFixed(5)}, {pt.longitude.toFixed(5)}
                        </span>
                        <span style={{ color: palette.mutedText }}>
                          {pt.speed_kmh.toFixed(1)} km/h ·{' '}
                          {formatRelativeTime(pt.recorded_at)}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
