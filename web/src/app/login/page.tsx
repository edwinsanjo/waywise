'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Radio, Shield, Smartphone } from 'lucide-react';
import { ActionButton, StateBanner } from '@saferoute/ui';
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
      style={{ backgroundColor: '#0b132b', color: '#f1f5f9' }}
    >
      {/* Left Cartographic Atlas Field */}
      <div
        className="relative lg:w-[54%] p-8 lg:p-14 flex flex-col justify-between overflow-hidden"
        style={{
          backgroundColor: '#0b132b',
          borderRight: '1px solid #3a506b',
        }}
      >
        {/* Subtle vector coordinate backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 600"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-40 pointer-events-none"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <line
              key={`v-${i}`}
              x1={(i + 1) * 72}
              y1={0}
              x2={(i + 1) * 72}
              y2={600}
              stroke="#1c2541"
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1={0}
              y1={(i + 1) * 68}
              x2={800}
              y2={(i + 1) * 68}
              stroke="#1c2541"
              strokeWidth={1}
            />
          ))}
          <polyline
            points="70,460 220,390 360,310 540,220 710,140"
            fill="none"
            stroke="#3a506b"
            strokeWidth={2}
          />
          <polyline
            points="70,460 220,390 360,310 540,220"
            fill="none"
            stroke="#5bc0be"
            strokeWidth={3}
            strokeDasharray="6 5"
          />
          <circle cx={540} cy={220} r={6} fill="#5bc0be" />
          <circle cx={540} cy={220} r={16} fill="#5bc0be" fillOpacity={0.18} />
        </svg>

        <div className="relative z-10 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: '#1c2541',
              border: '1px solid #5bc0be',
            }}
          >
            <Shield className="w-4 h-4" style={{ color: '#5bc0be' }} />
          </div>
          <div>
            <div className="font-display font-extrabold text-base text-white tracking-tight">
              SafeRoute
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#8da2bd]">
              Civic Safety Infrastructure
            </div>
          </div>
        </div>

        <div className="relative z-10 my-12 max-w-xl">
          <div className="font-mono text-[11px] uppercase tracking-widest text-[#5bc0be] mb-4">
            WAYWISE.CRUCIBLES.STUDIO · OPERATIONS GATEWAY
          </div>
          <h1 className="font-display text-3xl lg:text-5xl font-extrabold tracking-tight leading-[1.08] text-white mb-5">
            Calm command over city corridors and SOS dispatch.
          </h1>
          <p className="text-sm lg:text-[15px] text-[#cbd5e1] leading-relaxed max-w-md">
            Moderate community hazard reports, verify active SOS coordinates,
            and maintain 24/7 emergency help hubs across the SafeRoute network.
          </p>
        </div>

        {/* Ruled bottom links */}
        <div
          className="relative z-10 pt-5 flex flex-wrap items-center justify-between gap-4 text-xs"
          style={{ borderTop: '1px solid #3a506b' }}
        >
          <span className="font-mono text-[#8da2bd] tabular-nums">
            DEMO ADMIN · admin@saferoute.app
          </span>
          <div className="flex items-center gap-5">
            <Link
              href="/android"
              className="inline-flex items-center gap-1.5 font-semibold text-[#5bc0be] hover:underline"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android App
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 font-semibold text-[#cbd5e1] hover:text-white"
            >
              <Radio className="w-3.5 h-3.5 text-[#5bc0be]" />
              Live Tracker
            </Link>
          </div>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div
        className="flex-1 flex items-center justify-center p-6 lg:p-14"
        style={{ backgroundColor: '#1c2541' }}
      >
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#8da2bd] mb-2">
              ADMINISTRATOR ACCESS
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white tracking-tight">
              Sign in to Console
            </h2>
          </div>

          {error ? (
            <div className="mb-5">
              <StateBanner kind="error" message={error} mode="dark" />
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#cbd5e1] mb-1.5"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg text-sm text-white"
                style={{
                  backgroundColor: '#0b132b',
                  border: '1px solid #3a506b',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#cbd5e1] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg text-sm text-white placeholder-[#8da2bd]"
                style={{
                  backgroundColor: '#0b132b',
                  border: '1px solid #3a506b',
                }}
              />
            </div>

            <div className="pt-2">
              <ActionButton
                type="submit"
                label={busy ? 'Authenticating…' : 'Enter Operations Console'}
                disabled={busy}
                fullWidth
                mode={mode === 'light' ? 'dark' : mode}
              />
            </div>
          </form>

          <div
            className="mt-8 pt-5 flex items-center justify-between text-xs"
            style={{ borderTop: '1px solid #3a506b', color: '#8da2bd' }}
          >
            <span>Trusted contact link?</span>
            <Link
              href="/track/SR-LIVE-8924"
              className="font-mono font-semibold text-[#5bc0be] hover:underline"
            >
              SR-LIVE-8924 →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
