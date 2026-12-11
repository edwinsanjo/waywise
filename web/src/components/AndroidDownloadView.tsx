'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Compass,
  Copy,
  Download,
  MapPin,
  Moon,
  Radio,
  Shield,
  ShieldAlert,
  Smartphone,
  Sun,
  Users,
} from 'lucide-react';
import { SAFETY_DISCLAIMER } from '@saferoute/shared';
import { SafetyBadge, SurfaceCard } from '@saferoute/ui';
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
  if (!bytes || bytes <= 0) return 'Pending build';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

const MOBILE_CAPABILITIES = [
  {
    icon: ShieldAlert,
    title: 'One-Tap Emergency SOS',
    desc: 'Dispatches live GPS coordinates to primary trusted contacts with helpline quick-dial (112, 1091, 100, 108) and SMS fallback.',
  },
  {
    icon: Compass,
    title: 'Safety-Scored Routing',
    desc: 'Compare corridors sorted by street lighting, crowd activity, and verified incident counts on the vector safety map.',
  },
  {
    icon: Radio,
    title: 'Live Location Sharing',
    desc: 'Generate timed tracking tokens (SR-LIVE) viewable in real time by trusted contacts on any browser.',
  },
  {
    icon: MapPin,
    title: 'Urban Transit & Help Hubs',
    desc: 'Filter nearby Metro, Bus, Auto, and Cab options alongside 24/7 police stations, hospitals, and safe-haven kiosks.',
  },
  {
    icon: Users,
    title: 'Community Hazard Reports',
    desc: 'Report dim lighting or street hazards and confirm community reports with severity & distance sorting.',
  },
  {
    icon: Smartphone,
    title: 'Timed Arrival Check-ins',
    desc: 'Start journey timers with automatic missed check-in escalation when expected arrival passes.',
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
      {/* Top Civic Atlas Header */}
      <header
        className="px-4 md:px-8 py-3.5 flex items-center justify-between gap-4"
        style={{
          backgroundColor: palette.railBackground,
          color: palette.railForeground,
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: 'rgba(13, 148, 136, 0.22)',
              border: `1px solid ${palette.safe}`,
            }}
          >
            <Shield className="w-5 h-5" style={{ color: palette.safe }} />
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight text-white">
              SafeRoute
            </div>
            <div className="text-[11px]" style={{ color: palette.railMuted }}>
              Personal Safety & Smart Urban Mobility
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/track"
            className="h-10 px-3 rounded-xl flex items-center text-xs font-bold text-slate-200 hover:text-white"
            style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
          >
            Live Tracker
          </Link>
          <Link
            href="/login"
            className="h-10 px-3 rounded-xl flex items-center text-xs font-bold text-slate-200 hover:text-white"
            style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
          >
            Admin Ops
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Daylight and Night theme"
            className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-xs font-bold cursor-pointer text-white"
            style={{
              backgroundColor: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.14)',
            }}
          >
            {mode === 'dark' ? (
              <>
                <Sun className="w-4 h-4" />
                <span className="hidden sm:inline">Daylight</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                <span className="hidden sm:inline">Night</span>
              </>
            )}
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 md:px-8 py-8 max-w-5xl w-full mx-auto flex flex-col gap-6">
        {/* Hero Atlas Banner + Primary Download Card */}
        <section
          className="rounded-2xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          style={{
            backgroundColor: palette.railBackground,
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <SafetyBadge
                label={metadata.available ? 'APK READY' : 'BUILD IN PROGRESS'}
                tone={metadata.available ? 'safe' : 'caution'}
                mode="dark"
                compact
              />
              <SafetyBadge
                label="PRODUCTION API CONNECTED"
                tone="info"
                mode="dark"
                compact
              />
              <SafetyBadge
                label={`v${metadata.version}`}
                tone="neutral"
                mode="dark"
                compact
              />
            </div>

            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight leading-tight">
              SafeRoute for Android
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Carry illuminated route scoring, one-tap Emergency SOS, live GPS
              sharing, nearby 24/7 help hubs, and timed arrival check-ins on
              your Android phone—pre-configured for{' '}
              <span className="font-semibold text-teal-300">
                {metadata.apiUrl}
              </span>
              .
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {metadata.available ? (
                <a
                  href="/android/download"
                  download="SafeRoute-v1.0.0.apk"
                  className="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-6 rounded-xl font-extrabold text-sm text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#0d9488' }}
                >
                  <Download className="w-5 h-5" />
                  <span>
                    Download Android APK ({formatBytes(metadata.sizeBytes)})
                  </span>
                </a>
              ) : (
                <span
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-6 rounded-xl font-bold text-sm text-amber-200"
                  style={{
                    backgroundColor: 'rgba(217, 119, 6, 0.2)',
                    border: '1px solid rgba(251, 191, 36, 0.4)',
                  }}
                >
                  APK Build Initializing — Check Back Shortly
                </span>
              )}

              <Link
                href="/track/SR-LIVE-8924"
                className="inline-flex items-center justify-center min-h-[54px] px-5 rounded-xl font-bold text-sm text-slate-200 hover:text-white"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.16)',
                }}
              >
                Preview Live Share Tracker
              </Link>
            </div>
          </div>

          {/* Right Telemetry Spec Panel */}
          <div
            className="lg:col-span-5 rounded-xl p-5 flex flex-col gap-3.5"
            style={{
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Release Package Telemetry
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <div className="text-[11px] text-slate-400">Version</div>
                <div className="text-sm font-extrabold text-white">
                  {metadata.version}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Package Size</div>
                <div className="text-sm font-extrabold text-white">
                  {formatBytes(metadata.sizeBytes)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Application ID</div>
                <div className="text-xs font-bold text-slate-200 truncate">
                  {metadata.packageName}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Requirement</div>
                <div className="text-xs font-bold text-slate-200">
                  Android 7.0+ (ARM64/x86)
                </div>
              </div>
            </div>

            <div
              className="pt-3 flex flex-col gap-1"
              style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="text-[11px] text-slate-400">
                Production API Endpoint
              </div>
              <div className="text-xs font-bold text-teal-300 tabular-nums break-all">
                {metadata.apiUrl}
              </div>
            </div>

            {metadata.sha256 ? (
              <div
                className="pt-3 flex items-center justify-between gap-2"
                style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400">SHA-256</div>
                  <div className="text-[11px] font-mono text-slate-300 truncate tabular-nums">
                    {metadata.sha256}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopySha}
                  aria-label="Copy SHA-256 checksum"
                  className="h-9 px-2.5 rounded-lg flex items-center gap-1 text-[11px] font-bold text-slate-200 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                  }}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-300" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* 3-Step Installation & Demo Access */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SurfaceCard mode={mode}>
            <div
              className="text-xs font-extrabold tabular-nums mb-1.5"
              style={{ color: palette.safe }}
            >
              STEP 01
            </div>
            <h2 className="text-base font-bold mb-1">Download the APK</h2>
            <p className="text-xs leading-relaxed" style={{ color: palette.mutedText }}>
              Tap <strong>Download Android APK</strong> above on your Android
              device to save <code>SafeRoute-v{metadata.version}.apk</code>.
            </p>
          </SurfaceCard>

          <SurfaceCard mode={mode}>
            <div
              className="text-xs font-extrabold tabular-nums mb-1.5"
              style={{ color: palette.safe }}
            >
              STEP 02
            </div>
            <h2 className="text-base font-bold mb-1">Install on Android</h2>
            <p className="text-xs leading-relaxed" style={{ color: palette.mutedText }}>
              Open the downloaded file and enable{' '}
              <em>Install unknown apps</em> for your browser when Android
              prompts for permission.
            </p>
          </SurfaceCard>

          <SurfaceCard mode={mode}>
            <div
              className="text-xs font-extrabold tabular-nums mb-1.5"
              style={{ color: palette.safe }}
            >
              STEP 03
            </div>
            <h2 className="text-base font-bold mb-1">Sign In & Commute</h2>
            <p className="text-xs leading-relaxed" style={{ color: palette.mutedText }}>
              Connects automatically to{' '}
              <strong>waywise.crucibles.studio</strong>. Try demo commuter:{' '}
              <code>ananya@saferoute.app</code> / <code>SafeRoute@123</code>.
            </p>
          </SurfaceCard>
        </section>

        {/* Mobile Capabilities Grid */}
        <section>
          <h2 className="text-lg font-extrabold mb-3">
            Included Mobile Safety & Mobility Modules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MOBILE_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <SurfaceCard key={cap.title} mode={mode}>
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: palette.safeContainer,
                        color: palette.safe,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold mb-1">{cap.title}</h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: palette.mutedText }}
                      >
                        {cap.desc}
                      </p>
                    </div>
                  </div>
                </SurfaceCard>
              );
            })}
          </div>
        </section>

        {/* Advisory Safety Disclaimer */}
        <div
          className="rounded-xl p-4 text-xs font-semibold leading-relaxed"
          style={{
            backgroundColor: palette.cautionContainer,
            border: `1px solid ${palette.caution}`,
            color: palette.caution,
          }}
        >
          {SAFETY_DISCLAIMER}
        </div>
      </main>
    </div>
  );
}
