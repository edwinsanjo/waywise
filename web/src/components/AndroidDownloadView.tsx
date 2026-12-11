'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Moon,
  Radio,
  Shield,
  Sun,
} from 'lucide-react';
import { SAFETY_DISCLAIMER } from '@saferoute/shared';
import { SafetyBadge } from '@saferoute/ui';
import { useAdminContext } from './AdminContext';

export interface ApkMetadata {
  available: boolean;
  version: string;
  packageName: string;
  apiUrl: string;
  sizeBytes: number;
  sha256: string | null;
  builtAt: string | null;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Pending';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const CAPABILITY_LEDGER = [
  {
    index: '01',
    name: 'One-Tap Emergency SOS & Helplines',
    detail:
      'Dispatches live GPS coordinates to primary trusted contacts with 112, 1091, 100, 108 quick-dial and SMS fallback.',
  },
  {
    index: '02',
    name: 'Safety-Scored Corridor Navigation',
    detail:
      'Compares urban routes sorted by street lighting, crowd activity, distance, duration, and verified incident counts.',
  },
  {
    index: '03',
    name: 'Live GPS Location Sharing',
    detail:
      'Issues SR-LIVE tracking tokens viewable in real time by trusted contacts at waywise.crucibles.studio/track.',
  },
  {
    index: '04',
    name: 'Multi-Modal Transit & Help Hubs',
    detail:
      'Surfaces Metro, Bus, Auto, and Cab ETAs alongside nearest 24/7 police stations, hospitals, and safe-haven kiosks.',
  },
  {
    index: '05',
    name: 'Community Hazard Reporting',
    detail:
      'Submits dark-stretch or hazard reports with severity tagging and community confirmation upvotes.',
  },
  {
    index: '06',
    name: 'Timed Arrival Check-Ins',
    detail:
      'Monitors active trip timers and escalates missed check-ins to trusted emergency contacts.',
  },
];

export function AndroidDownloadView({ metadata }: { metadata: ApkMetadata }) {
  const { mode, palette, toggleTheme } = useAdminContext();
  const [copied, setCopied] = useState(false);

  const handleCopySha = async () => {
    if (!metadata.sha256 || typeof navigator === 'undefined') return;
    try {
      await navigator.clipboard.writeText(metadata.sha256);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      {/* Top Navigation Bar */}
      <header
        className="px-5 md:px-10 py-4 flex items-center justify-between gap-4"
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
            <Shield className="w-4 h-4" style={{ color: '#5bc0be' }} />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display font-extrabold text-base tracking-tight text-white">
              SafeRoute
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-widest text-[#8da2bd]">
              Android Release
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/track"
            className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1] hover:text-white"
            style={{ border: '1px solid #3a506b' }}
          >
            <Radio className="w-3.5 h-3.5 text-[#5bc0be]" />
            <span>Live Tracker</span>
          </Link>
          <Link
            href="/login"
            className="h-9 px-3 rounded-lg flex items-center text-xs font-semibold text-[#cbd5e1] hover:text-white"
            style={{ border: '1px solid #3a506b' }}
          >
            Admin Ops
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-lg flex items-center justify-center cursor-pointer text-[#cbd5e1] hover:text-white"
            style={{ backgroundColor: '#1c2541', border: '1px solid #3a506b' }}
          >
            {mode === 'dark' ? (
              <Sun className="w-4 h-4 text-[#5bc0be]" />
            ) : (
              <Moon className="w-4 h-4 text-[#5bc0be]" />
            )}
          </button>
        </nav>
      </header>

      {/* Main Editorial Workspace */}
      <main className="flex-1 px-5 md:px-10 py-10 md:py-14 max-w-6xl w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Thesis, Download Action & Ruled Capability Ledger */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <SafetyBadge
                label={metadata.available ? 'RELEASE READY' : 'BUILD PENDING'}
                tone={metadata.available ? 'safe' : 'caution'}
                mode={mode}
                compact
              />
              <span
                className="font-mono text-[11px] tabular-nums"
                style={{ color: palette.mutedText }}
              >
                v{metadata.version} · {metadata.packageName} · ANDROID 7.0+
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] mb-5">
              SafeRoute Mobile for Android.
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed max-w-xl mb-8"
              style={{ color: palette.mutedText }}
            >
              Built in React Native for urban commuters. Pre-configured to sync
              live routes, SOS alerts, hazard reports, and check-ins directly
              with{' '}
              <span className="font-mono text-xs sm:text-sm" style={{ color: palette.safe }}>
                {metadata.apiUrl}
              </span>
              .
            </p>

            {/* Primary Download Bar */}
            <div className="flex flex-wrap items-center gap-3 mb-10">
              {metadata.available ? (
                <a
                  href="/android/download"
                  download={`SafeRoute-v${metadata.version}.apk`}
                  className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-lg font-bold text-sm transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: palette.primary,
                    color: palette.onPrimary,
                  }}
                >
                  <Download className="w-4 h-4" />
                  <span className="tabular-nums">
                    Download APK ({formatBytes(metadata.sizeBytes)})
                  </span>
                </a>
              ) : (
                <span
                  className="inline-flex items-center h-12 px-5 rounded-lg text-sm font-semibold"
                  style={{
                    backgroundColor: palette.cautionContainer,
                    border: `1px solid ${palette.caution}`,
                    color: palette.caution,
                  }}
                >
                  Release APK Build In Progress
                </span>
              )}

              <Link
                href="/track/SR-LIVE-8924"
                className="inline-flex items-center gap-2 h-12 px-5 rounded-lg text-sm font-semibold"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              >
                <span>Inspect Live Share</span>
                <ArrowRight className="w-4 h-4" style={{ color: palette.safe }} />
              </Link>
            </div>

            {/* Ruled Capability Ledger (No icon boxes, no card soup) */}
            <div>
              <div
                className="pb-2.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest"
                style={{
                  color: palette.mutedText,
                  borderBottom: `1px solid ${palette.hairline}`,
                }}
              >
                <span>Included Commuter Modules</span>
                <span>11 / 11 Active</span>
              </div>

              <div className="divide-y" style={{ borderColor: palette.hairline }}>
                {CAPABILITY_LEDGER.map((item) => (
                  <div
                    key={item.index}
                    className="py-4 grid grid-cols-12 gap-3 items-baseline"
                    style={{ borderColor: palette.hairline }}
                  >
                    <span
                      className="col-span-2 sm:col-span-1 font-mono text-xs font-bold tabular-nums"
                      style={{ color: palette.safe }}
                    >
                      {item.index}
                    </span>
                    <div className="col-span-10 sm:col-span-11">
                      <h2 className="font-display text-sm font-bold mb-1">
                        {item.name}
                      </h2>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: palette.mutedText }}
                      >
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Android Telemetry Preview Frame + Verification Ledger */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Miniature Android Device Frame */}
            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: '#1c2541',
                border: '1px solid #3a506b',
                color: '#f1f5f9',
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#8da2bd]">
                  MOBILE CLIENT PREVIEW
                </span>
                <span className="font-mono text-[10px] text-[#5bc0be] tabular-nums">
                  ARM64 · API LIVE
                </span>
              </div>

              <div
                className="rounded-lg p-4 flex flex-col gap-3"
                style={{
                  backgroundColor: '#0b132b',
                  border: '1px solid #3a506b',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-sm font-extrabold text-white">
                      Indiranagar Corridor
                    </div>
                    <div className="font-mono text-[11px] text-[#8da2bd] tabular-nums">
                      12.9742° N, 77.6412° E
                    </div>
                  </div>
                  <span
                    className="font-mono text-xs font-bold px-2 py-1 rounded tabular-nums"
                    style={{
                      backgroundColor: 'rgba(91, 192, 190, 0.14)',
                      color: '#5bc0be',
                      border: '1px solid rgba(91, 192, 190, 0.45)',
                    }}
                  >
                    92 / 100
                  </span>
                </div>

                {/* Mini vector route preview */}
                <svg
                  viewBox="0 0 320 96"
                  className="w-full h-24 rounded-md"
                  style={{ backgroundColor: '#1c2541', border: '1px solid #3a506b' }}
                  aria-hidden="true"
                >
                  <line x1={0} y1={48} x2={320} y2={48} stroke="#3a506b" strokeWidth={1} />
                  <line x1={160} y1={0} x2={160} y2={96} stroke="#3a506b" strokeWidth={1} />
                  <polyline
                    points="26,74 104,54 198,42 292,22"
                    fill="none"
                    stroke="#5bc0be"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <circle cx={26} cy={74} r={4} fill="#f1f5f9" />
                  <circle cx={198} cy={42} r={5} fill="#5bc0be" />
                  <circle cx={292} cy={22} r={4} fill="#f1f5f9" />
                </svg>

                <div
                  className="pt-2.5 flex items-center justify-between text-[11px] font-mono tabular-nums"
                  style={{ borderTop: '1px solid #3a506b', color: '#cbd5e1' }}
                >
                  <span>100ft Rd Illuminated</span>
                  <span className="text-[#5bc0be]">16 MIN · 4.6 KM</span>
                </div>
              </div>
            </div>

            {/* Package Checksum & Sideload Ledger */}
            <div
              className="rounded-xl p-5 flex flex-col gap-3"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.hairline}`,
              }}
            >
              <div
                className="font-mono text-[11px] uppercase tracking-widest pb-2"
                style={{
                  color: palette.mutedText,
                  borderBottom: `1px solid ${palette.hairline}`,
                }}
              >
                Package Verification & Install
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <div>
                  <div className="font-mono text-[10px]" style={{ color: palette.mutedText }}>
                    SIZE
                  </div>
                  <div className="font-mono font-bold">
                    {formatBytes(metadata.sizeBytes)}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px]" style={{ color: palette.mutedText }}>
                    DEMO COMMUTER
                  </div>
                  <div className="font-mono font-semibold truncate">
                    ananya@saferoute.app
                  </div>
                </div>
              </div>

              {metadata.sha256 ? (
                <div
                  className="pt-3 flex items-center justify-between gap-2"
                  style={{ borderTop: `1px solid ${palette.hairline}` }}
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px]" style={{ color: palette.mutedText }}>
                      SHA-256 CHECKSUM
                    </div>
                    <div className="font-mono text-[11px] truncate tabular-nums">
                      {metadata.sha256}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySha}
                    className="h-8 px-2.5 rounded-md flex items-center gap-1 font-mono text-[11px] font-semibold cursor-pointer shrink-0"
                    style={{
                      backgroundColor: palette.canvas,
                      border: `1px solid ${palette.hairline}`,
                      color: palette.text,
                    }}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3" style={{ color: palette.safe }} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ) : null}

              <ol
                className="pt-3 flex flex-col gap-2 text-xs leading-relaxed"
                style={{
                  borderTop: `1px solid ${palette.hairline}`,
                  color: palette.mutedText,
                }}
              >
                <li>
                  <span className="font-mono font-bold" style={{ color: palette.safe }}>
                    1.
                  </span>{' '}
                  Download <code>SafeRoute-v{metadata.version}.apk</code> on your Android phone.
                </li>
                <li>
                  <span className="font-mono font-bold" style={{ color: palette.safe }}>
                    2.
                  </span>{' '}
                  Open the APK and allow <em>Install unknown apps</em> if prompted.
                </li>
                <li>
                  <span className="font-mono font-bold" style={{ color: palette.safe }}>
                    3.
                  </span>{' '}
                  Sign in with <code>ananya@saferoute.app</code> / <code>SafeRoute@123</code> or register.
                </li>
              </ol>
            </div>

            <div
              className="rounded-lg px-4 py-3 text-xs leading-relaxed"
              style={{
                backgroundColor: palette.cautionContainer,
                border: `1px solid ${palette.caution}`,
                color: palette.caution,
              }}
            >
              {SAFETY_DISCLAIMER}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
