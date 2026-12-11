'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { RefreshCw, Shield } from 'lucide-react';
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
  SurfaceCard,
} from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';

export default function LiveTrackTokenPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? '';
  const { api, mode, palette } = useAdminContext();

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
      className="min-h-screen p-4 md:p-8"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      <div className="max-w-4xl mx-auto flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: palette.safeContainer,
                border: `1px solid ${palette.safe}`,
              }}
            >
              <Shield className="w-5 h-5" style={{ color: palette.safe }} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tabular-nums">
                Live Share • {token}
              </h1>
              <p className="text-xs" style={{ color: palette.mutedText }}>
                Trusted Contact Live Location Feed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadShare}
              className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.hairline}`,
                color: palette.text,
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <Link
              href="/track"
              className="h-10 px-3 rounded-xl flex items-center text-xs font-bold"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.hairline}`,
                color: palette.safe,
              }}
            >
              Other Token
            </Link>
          </div>
        </div>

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
          <SurfaceCard mode={mode}>
            <div className="text-sm" style={{ color: palette.mutedText }}>
              Connecting to SafeRoute live GPS feed…
            </div>
          </SurfaceCard>
        ) : null}

        {share ? (
          <>
            <SurfaceCard
              mode={mode}
              highlightTone={share.isActive ? 'safe' : undefined}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide mb-0.5" style={{ color: palette.mutedText }}>
                    Commuter
                  </div>
                  <div className="text-xl font-extrabold">
                    {share.ownerName ?? 'SafeRoute Commuter'} →{' '}
                    {share.destination_name}
                  </div>
                </div>
                <SafetyBadge
                  label={share.isActive ? 'LIVE TRACKING ACTIVE' : 'SESSION ENDED'}
                  tone={share.isActive ? 'safe' : 'neutral'}
                  mode={mode}
                />
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs font-bold mb-1 tabular-nums">
                  <span>Journey Progress</span>
                  <span>{share.progress_percent}%</span>
                </div>
                <div
                  className="w-full h-2.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: palette.subtleSurface }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${share.progress_percent}%`,
                      backgroundColor: palette.safe,
                    }}
                  />
                </div>
              </div>

              <div
                className="text-xs tabular-nums flex flex-wrap gap-x-5 gap-y-1"
                style={{ color: palette.mutedText }}
              >
                <span>
                  Current GPS: {share.current_lat.toFixed(4)},{' '}
                  {share.current_lng.toFixed(4)}
                </span>
                <span>Started {formatRelativeTime(share.started_at)}</span>
                <span>
                  Shared with: {share.sharedWith.join(', ') || 'Trusted contacts'}
                </span>
              </div>
            </SurfaceCard>

            <SafetyMapCanvas
              breadcrumbs={history}
              userLat={share.current_lat}
              userLng={share.current_lng}
              height={300}
            />

            <SurfaceCard mode={mode}>
              <h2 className="text-sm font-bold mb-3">GPS Breadcrumb Log</h2>
              {history.length === 0 ? (
                <div className="text-xs" style={{ color: palette.mutedText }}>
                  No breadcrumb points recorded yet.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {history
                    .slice()
                    .reverse()
                    .map((pt) => (
                      <div
                        key={pt.id}
                        className="flex items-center justify-between text-xs tabular-nums py-1.5 border-b last:border-b-0"
                        style={{ borderColor: palette.hairline }}
                      >
                        <span className="font-semibold">
                          {pt.latitude.toFixed(5)}, {pt.longitude.toFixed(5)}
                        </span>
                        <span style={{ color: palette.mutedText }}>
                          {pt.speed_kmh.toFixed(1)} km/h •{' '}
                          {formatRelativeTime(pt.recorded_at)}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </SurfaceCard>
          </>
        ) : null}
      </div>
    </div>
  );
}
