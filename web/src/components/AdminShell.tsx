'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Building2,
  FileWarning,
  LogOut,
  Menu,
  Moon,
  Radio,
  Shield,
  Smartphone,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useAdminContext } from './AdminContext';

const OPS_LINKS = [
  { href: '/', label: 'Operations', icon: Activity },
  { href: '/reports', label: 'Moderation', icon: FileWarning },
  { href: '/hubs', label: 'Help Hubs', icon: Building2 },
  { href: '/users', label: 'Users', icon: Users },
];

const PUBLIC_LINKS = [
  { href: '/track', label: 'Live Tracker', icon: Radio },
  { href: '/android', label: 'Android APK', icon: Smartphone },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isInitializing, mode, palette, toggleTheme, logout } =
    useAdminContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isInitializing && !user) {
      router.replace('/login');
    }
  }, [isInitializing, user, router]);

  if (isInitializing || !user) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: palette.canvas, color: palette.text }}
      >
        <div
          className="px-5 py-3.5 rounded-lg font-mono text-xs tracking-wide"
          style={{
            backgroundColor: palette.surface,
            border: `1px solid ${palette.hairline}`,
            color: palette.mutedText,
          }}
        >
          VERIFYING OPERATIONS SESSION…
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      {/* Left Command Rail */}
      <aside
        className="hidden md:flex md:w-60 md:flex-col shrink-0 justify-between p-4"
        style={{
          backgroundColor: '#0b132b',
          color: '#f1f5f9',
          borderRight: '1px solid #3a506b',
        }}
      >
        <div>
          <div className="flex items-center gap-3 px-2 py-2.5 mb-6">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: '#1c2541',
                border: '1px solid #5bc0be',
              }}
            >
              <Shield className="w-4 h-4" style={{ color: '#5bc0be' }} />
            </div>
            <div>
              <div className="font-display font-extrabold text-sm tracking-tight text-white">
                SafeRoute
              </div>
              <div className="font-mono text-[10px] tracking-wider uppercase text-[#8da2bd]">
                Ops Console
              </div>
            </div>
          </div>

          <div className="font-mono text-[10px] uppercase tracking-widest text-[#8da2bd] px-2.5 mb-2">
            Dispatch
          </div>
          <nav className="flex flex-col gap-0.5 mb-6">
            {OPS_LINKS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 min-h-[42px] rounded-lg text-[13px] transition-colors"
                  style={{
                    backgroundColor: active ? '#1c2541' : 'transparent',
                    color: active ? '#5bc0be' : '#cbd5e1',
                    fontWeight: active ? 700 : 500,
                    borderLeft: active
                      ? '2px solid #5bc0be'
                      : '2px solid transparent',
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="font-mono text-[10px] uppercase tracking-widest text-[#8da2bd] px-2.5 mb-2">
            Public Endpoints
          </div>
          <nav className="flex flex-col gap-0.5">
            {PUBLIC_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 min-h-[40px] rounded-lg text-[13px] text-[#cbd5e1] hover:text-white transition-colors"
                >
                  <Icon className="w-4 h-4 shrink-0 text-[#8da2bd]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div
          className="pt-4 flex flex-col gap-3"
          style={{ borderTop: '1px solid #3a506b' }}
        >
          <div className="flex items-center gap-2.5 px-1">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0"
              style={{ backgroundColor: '#5bc0be', color: '#0b132b' }}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {user.name}
              </div>
              <div className="font-mono text-[10px] truncate text-[#8da2bd]">
                {user.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              router.replace('/login');
            }}
            className="w-full min-h-[38px] rounded-lg flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: '#1c2541',
              color: '#cbd5e1',
              border: '1px solid #3a506b',
            }}
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="sticky top-0 z-20 px-4 md:px-7 py-3.5 flex items-center justify-between gap-4"
          style={{
            backgroundColor: palette.surface,
            borderBottom: `1px solid ${palette.hairline}`,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: palette.canvas,
                border: `1px solid ${palette.hairline}`,
              }}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg md:text-xl font-extrabold tracking-tight truncate">
                {title}
              </h1>
              {subtitle ? (
                <p
                  className="text-xs truncate"
                  style={{ color: palette.mutedText }}
                >
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {actions}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Nocturnal and Daylight theme"
              className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: palette.canvas,
                border: `1px solid ${palette.hairline}`,
                color: palette.text,
              }}
            >
              {mode === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" style={{ color: palette.safe }} />
                  <span className="hidden sm:inline">Daylight</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" style={{ color: palette.safe }} />
                  <span className="hidden sm:inline">Nocturnal</span>
                </>
              )}
            </button>
          </div>
        </header>

        {mobileMenuOpen ? (
          <nav
            className="md:hidden p-3 flex flex-col gap-1"
            style={{
              backgroundColor: '#0b132b',
              borderBottom: '1px solid #3a506b',
            }}
          >
            {[...OPS_LINKS, ...PUBLIC_LINKS].map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 min-h-[42px] rounded-lg text-sm"
                  style={{
                    backgroundColor: active ? '#1c2541' : 'transparent',
                    color: active ? '#5bc0be' : '#cbd5e1',
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                logout();
                router.replace('/login');
              }}
              className="mt-2 min-h-[42px] rounded-lg flex items-center justify-center gap-2 text-xs font-semibold text-slate-200"
              style={{ backgroundColor: '#1c2541', border: '1px solid #3a506b' }}
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </nav>
        ) : null}

        <main className="flex-1 p-4 md:p-7 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
