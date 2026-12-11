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
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useAdminContext } from './AdminContext';

const NAV_ITEMS = [
  { href: '/', label: 'Operations Overview', icon: Activity },
  { href: '/reports', label: 'Report Moderation', icon: FileWarning },
  { href: '/hubs', label: 'Emergency Hubs', icon: Building2 },
  { href: '/users', label: 'Users & Activity', icon: Users },
  { href: '/track', label: 'Live Share Tracker', icon: Radio },
  { href: '/android', label: 'Android App APK', icon: Shield },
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
          className="px-6 py-4 rounded-xl text-sm font-semibold"
          style={{
            backgroundColor: palette.surface,
            border: `1px solid ${palette.hairline}`,
          }}
        >
          Verifying Safety Operations session…
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row"
      style={{ backgroundColor: palette.canvas, color: palette.text }}
    >
      {/* Desktop Rail */}
      <aside
        className="hidden md:flex md:w-64 md:flex-col shrink-0 justify-between p-4"
        style={{
          backgroundColor: palette.railBackground,
          color: palette.railForeground,
        }}
      >
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-4">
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
                SafeRoute Ops
              </div>
              <div className="text-[11px]" style={{ color: palette.railMuted }}>
                Admin Web Console
              </div>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-[13px] transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'rgba(13, 148, 136, 0.24)'
                      : 'transparent',
                    color: active ? '#ffffff' : '#cbd5e1',
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div
          className="p-3 rounded-xl flex flex-col gap-3"
          style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-white shrink-0"
              style={{ backgroundColor: palette.safe }}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {user.name}
              </div>
              <div
                className="text-[11px] truncate"
                style={{ color: palette.railMuted }}
              >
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
            className="w-full min-h-[40px] rounded-lg flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'rgba(220, 38, 38, 0.16)',
              color: '#fca5a5',
              border: '1px solid rgba(248, 113, 113, 0.25)',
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
          className="sticky top-0 z-20 px-4 md:px-6 py-3.5 flex items-center justify-between gap-4"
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
                backgroundColor: palette.subtleSurface,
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
              <h1 className="text-lg md:text-xl font-extrabold tracking-tight truncate">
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
              aria-label="Toggle Daylight and Night theme"
              className="h-10 px-3 rounded-xl flex items-center gap-2 text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: palette.subtleSurface,
                border: `1px solid ${palette.hairline}`,
                color: palette.text,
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
          </div>
        </header>

        {mobileMenuOpen ? (
          <nav
            className="md:hidden p-3 flex flex-col gap-1"
            style={{
              backgroundColor: palette.railBackground,
              color: palette.railForeground,
            }}
          >
            {NAV_ITEMS.map((item) => {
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
                  className="flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-sm"
                  style={{
                    backgroundColor: active
                      ? 'rgba(13, 148, 136, 0.24)'
                      : 'transparent',
                    color: active ? '#ffffff' : '#cbd5e1',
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
              className="mt-2 min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-xs font-bold"
              style={{
                backgroundColor: 'rgba(220, 38, 38, 0.2)',
                color: '#fca5a5',
              }}
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </nav>
        ) : null}

        <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
