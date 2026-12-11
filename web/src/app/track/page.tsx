'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Radio, Shield } from 'lucide-react';
import { ActionButton, SurfaceCard } from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';

export default function TrackLandingPage() {
  const router = useRouter();
  const { mode, palette } = useAdminContext();
  const [token, setToken] = useState('SR-LIVE-8924');

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = token.trim();
    if (cleaned) {
      router.push(`/track/${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      <div className="w-full max-w-lg flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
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
              <div className="font-extrabold text-base">SafeRoute Live Tracker</div>
              <div className="text-xs" style={{ color: palette.mutedText }}>
                Trusted Contact Journey View
              </div>
            </div>
          </div>
          <Link
            href="/login"
            className="text-xs font-bold hover:underline"
            style={{ color: palette.safe }}
          >
            Admin Console →
          </Link>
        </div>

        <SurfaceCard mode={mode} padding={24}>
          <div className="flex items-center gap-2 mb-2">
            <Radio className="w-5 h-5" style={{ color: palette.safe }} />
            <h1 className="text-lg font-extrabold">Track a Shared Journey</h1>
          </div>
          <p className="text-sm mb-5" style={{ color: palette.mutedText }}>
            Enter the live share token sent from the SafeRoute mobile app to view
            real-time GPS progress and route breadcrumbs.
          </p>

          <form onSubmit={handleTrack} className="flex flex-col gap-3">
            <input
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="e.g. SR-LIVE-8924"
              className="h-12 px-3.5 rounded-xl text-sm font-bold tabular-nums"
              style={{
                backgroundColor: palette.subtleSurface,
                border: `1px solid ${palette.hairline}`,
                color: palette.text,
              }}
            />
            <ActionButton
              type="submit"
              label="Open Live Location Feed"
              fullWidth
              mode={mode}
            />
          </form>
        </SurfaceCard>
      </div>
    </div>
  );
}
