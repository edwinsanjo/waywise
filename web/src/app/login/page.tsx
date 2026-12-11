'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Radio, Shield } from 'lucide-react';
import { ActionButton, StateBanner, SurfaceCard } from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, mode, palette, login } = useAdminContext();
  const [email, setEmail] = useState('admin@saferoute.app');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace('/');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email.trim(), password);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      {/* Left Cartographic Atlas Panel */}
      <div
        className="lg:w-1/2 p-8 lg:p-14 flex flex-col justify-between"
        style={{ backgroundColor: palette.railBackground, color: '#ffffff' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: 'rgba(13, 148, 136, 0.22)',
              border: `1px solid ${palette.safe}`,
            }}
          >
            <Shield className="w-5 h-5" style={{ color: palette.safe }} />
          </div>
          <div>
            <div className="font-extrabold text-lg">SafeRoute</div>
            <div className="text-xs text-slate-400">
              Personal Safety & Smart Urban Mobility
            </div>
          </div>
        </div>

        <div className="my-10 max-w-lg">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold mb-5"
            style={{
              backgroundColor: 'rgba(13, 148, 136, 0.18)',
              color: '#2dd4bf',
              border: '1px solid rgba(45, 212, 191, 0.35)',
            }}
          >
            Safety Operations Center (Web Portal)
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight mb-4">
            Civic safety telemetry, moderation, and live SOS dispatch.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Administrators verify community hazard reports, resolve active SOS
            incidents, monitor commuter check-ins, and maintain 24/7 emergency
            help hubs. Commuters use the SafeRoute React Native Android app.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs text-slate-400">
          <span>Demo Admin: admin@saferoute.app / AdminSafe@123</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/android"
              className="inline-flex items-center gap-1.5 font-bold text-teal-300 hover:underline"
            >
              Download Android App →
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 font-bold text-teal-300 hover:underline"
            >
              <Radio className="w-3.5 h-3.5" />
              Live Share Tracker →
            </Link>
          </div>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <SurfaceCard mode={mode} padding={28}>
            <h2 className="text-xl font-extrabold mb-1">Admin Sign In</h2>
            <p className="text-sm mb-6" style={{ color: palette.mutedText }}>
              Sign in with an administrator account to access Safety Operations.
            </p>

            {error ? (
              <div className="mb-4">
                <StateBanner kind="error" message={error} mode={mode} />
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-bold mb-1.5"
                >
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 px-3.5 rounded-xl text-sm"
                  style={{
                    backgroundColor: palette.subtleSurface,
                    border: `1px solid ${palette.hairline}`,
                    color: palette.text,
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 px-3.5 rounded-xl text-sm"
                  style={{
                    backgroundColor: palette.subtleSurface,
                    border: `1px solid ${palette.hairline}`,
                    color: palette.text,
                  }}
                />
              </div>

              <div className="pt-2">
                <ActionButton
                  type="submit"
                  label={busy ? 'Signing in…' : 'Sign In to Operations Console'}
                  disabled={busy}
                  fullWidth
                  mode={mode}
                />
              </div>
            </form>

            <div
              className="mt-6 pt-5 flex items-center justify-between text-xs"
              style={{
                borderTop: `1px solid ${palette.hairline}`,
                color: palette.mutedText,
              }}
            >
              <span>Have a live share link from mobile?</span>
              <Link
                href="/track/SR-LIVE-8924"
                className="font-bold hover:underline"
                style={{ color: palette.safe }}
              >
                Track SR-LIVE-8924
              </Link>
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
