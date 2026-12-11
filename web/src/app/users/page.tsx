'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { SafeUser } from '@saferoute/shared';
import { SafetyBadge, StateBanner, SurfaceCard } from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';
import { AdminShell } from '@/components/AdminShell';

export default function AdminUsersPage() {
  const { api, user, mode, palette } = useAdminContext();
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.fetchAdminOverview();
      setUsers(res.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch users');
    }
  }, [api, user]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.homeArea.toLowerCase().includes(q)
    );
  });

  return (
    <AdminShell
      title="Registered Users & Activity Monitor"
      subtitle="Verify commuter identity status and primary transit corridors"
    >
      <div className="flex flex-col gap-4">
        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadUsers}
            mode={mode}
          />
        ) : null}

        <SurfaceCard mode={mode} padding={12}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users by name, email, or corridor…"
            className="w-full h-11 px-3.5 rounded-xl text-sm"
            style={{
              backgroundColor: palette.subtleSurface,
              border: `1px solid ${palette.hairline}`,
              color: palette.text,
            }}
          />
        </SurfaceCard>

        {filtered.length === 0 ? (
          <StateBanner
            kind="empty"
            title="No matching users"
            message="No registered users match your current search filter."
            actionLabel="Clear Search"
            onAction={() => setQuery('')}
            mode={mode}
          />
        ) : null}

        <div className="flex flex-col gap-3">
          {filtered.map((u) => (
            <SurfaceCard key={u.id} mode={mode}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-extrabold text-base">{u.name}</span>
                    <SafetyBadge
                      label={u.role.toUpperCase()}
                      tone={u.role === 'admin' ? 'info' : 'neutral'}
                      mode={mode}
                      compact
                    />
                    <SafetyBadge
                      label={u.phoneVerified ? 'Phone Verified' : 'Phone Unverified'}
                      tone={u.phoneVerified ? 'safe' : 'caution'}
                      mode={mode}
                      compact
                    />
                    <SafetyBadge
                      label={u.emailVerified ? 'Email Verified' : 'Email Unverified'}
                      tone={u.emailVerified ? 'safe' : 'caution'}
                      mode={mode}
                      compact
                    />
                  </div>
                  <div
                    className="text-xs tabular-nums flex flex-wrap gap-x-4 gap-y-1"
                    style={{ color: palette.mutedText }}
                  >
                    <span>{u.email}</span>
                    <span>{u.phone}</span>
                    <span>Corridor: {u.homeArea}</span>
                  </div>
                  {u.emergencyNote ? (
                    <p
                      className="text-xs mt-1.5"
                      style={{ color: palette.mutedText }}
                    >
                      Safety Note: {u.emergencyNote}
                    </p>
                  ) : null}
                </div>
              </div>
            </SurfaceCard>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
