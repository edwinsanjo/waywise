'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Download, Moon, Radio, Sun } from 'lucide-react';
import { SAFETY_DISCLAIMER } from '@saferoute/shared';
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
  if (!bytes || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const HIGHLIGHTS = [
  {
    title: 'Safer routes',
    description: 'Compare well-lit, busier streets before you head out.',
  },
  {
    title: 'One-tap SOS',
    description: 'Alert your emergency contacts and local helplines right away.',
  },
  {
    title: 'Live trip sharing',
    description: 'Let family or friends follow your trip until you arrive safely.',
  },
  {
    title: 'Nearby help',
    description: 'Find 24/7 police stations, hospitals, and safe places along your way.',
  },
];

const INSTALL_STEPS = [
  'Tap Download SafeRoute above to save the app file to your Android phone.',
  'Open the downloaded file and allow your browser to install apps if Android asks.',
  'Open SafeRoute and sign in with Google or your email.',
];

export function AndroidDownloadView({ metadata }: { metadata: ApkMetadata }) {
  const { mode, palette, toggleTheme } = useAdminContext();
  const sizeLabel = formatBytes(metadata.sizeBytes);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      {/* Simple Top Bar */}
      <header
        className="px-5 md:px-10 py-4 flex items-center justify-between gap-4"
        style={{
          backgroundColor: '#0b132b',
          borderBottom: '1px solid #3a506b',
          color: '#f1f5f9',
        }}
      >
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="SafeRoute logo"
            width={32}
            height={32}
            className="w-8 h-8 rounded-lg object-cover"
            style={{ border: '1px solid #3a506b' }}
          />
          <span className="font-display font-extrabold text-base tracking-tight text-white">
            SafeRoute
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/track"
            className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1] hover:text-white"
            style={{ border: '1px solid #3a506b' }}
          >
            <Radio className="w-3.5 h-3.5 text-[#5bc0be]" />
            <span>Track a Trip</span>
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
        </div>
      </header>

      {/* Focused Single-Column Download Flow */}
      <main className="flex-1 px-5 py-10 sm:py-16 max-w-2xl w-full mx-auto flex flex-col gap-10">
        <section className="flex flex-col items-start">
          <div className="flex items-center gap-3.5 mb-4">
            <img
              src="/logo.png"
              alt="SafeRoute Android app icon"
              width={52}
              height={52}
              className="w-13 h-13 rounded-xl object-cover"
              style={{ border: `1px solid ${palette.hairline}` }}
            />
            <span
              className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold"
              style={{
                backgroundColor: palette.safeContainer,
                border: `1px solid ${palette.safe}`,
                color: palette.safe,
              }}
            >
              Android App · v{metadata.version}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.1] mb-4">
            Download SafeRoute for Android
          </h1>

          <p
            className="text-base leading-relaxed mb-7"
            style={{ color: palette.mutedText }}
          >
            Choose well-lit routes, share your live location with people you
            trust, and send an SOS alert with one tap whenever you need help.
          </p>

          <div className="flex flex-wrap items-center gap-3 w-full">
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
                <span>
                  Download SafeRoute{sizeLabel ? ` (${sizeLabel})` : ''}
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
                App download will be ready shortly
              </span>
            )}

            <Link
              href="/track"
              className="inline-flex items-center gap-2 h-12 px-5 rounded-lg text-sm font-semibold"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.hairline}`,
                color: palette.text,
              }}
            >
              <span>Follow a shared trip</span>
              <ArrowRight className="w-4 h-4" style={{ color: palette.safe }} />
            </Link>
          </div>
        </section>

        {/* Simple 3-Step Install Guide */}
        <section
          className="rounded-xl p-5 sm:p-6"
          style={{
            backgroundColor: palette.surface,
            border: `1px solid ${palette.hairline}`,
          }}
        >
          <h2 className="font-display text-base font-bold mb-4">
            How to install on your phone
          </h2>
          <ol className="divide-y" style={{ borderColor: palette.hairline }}>
            {INSTALL_STEPS.map((step, idx) => (
              <li
                key={idx}
                className="py-3 first:pt-0 last:pb-0 flex items-baseline gap-3 text-sm leading-relaxed"
                style={{ borderColor: palette.hairline }}
              >
                <span
                  className="font-mono text-xs font-bold tabular-nums shrink-0"
                  style={{ color: palette.safe }}
                >
                  {idx + 1}.
                </span>
                <span style={{ color: palette.mutedText }}>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Simple Plain-English Highlights */}
        <section>
          <h2
            className="font-display text-sm font-bold pb-2.5"
            style={{ borderBottom: `1px solid ${palette.hairline}` }}
          >
            What you can do with SafeRoute
          </h2>
          <div className="divide-y" style={{ borderColor: palette.hairline }}>
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="py-3.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6"
                style={{ borderColor: palette.hairline }}
              >
                <span className="font-display text-sm font-semibold shrink-0">
                  {item.title}
                </span>
                <span
                  className="text-sm sm:text-right"
                  style={{ color: palette.mutedText }}
                >
                  {item.description}
                </span>
              </div>
            ))}
          </div>
        </section>

        <footer
          className="pt-4 text-xs leading-relaxed"
          style={{
            borderTop: `1px solid ${palette.hairline}`,
            color: palette.mutedText,
          }}
        >
          {SAFETY_DISCLAIMER}
        </footer>
      </main>
    </div>
  );
}
