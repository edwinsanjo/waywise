'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { SafeUser } from '@saferoute/shared';
import { SafetyBadge, StateBanner } from '@saferoute/ui';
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
      title="Users & Activity Directory"
      subtitle="Commuter verification status and primary transit corridors"
    >
      <div className="flex flex-col gap-5">
        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadUsers}
            mode={mode}
          />
        ) : null}

        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: palette.surface,
            border: `1px solid ${palette.hairline}`,
          }}
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, email, or transit corridor…"
            className="w-full h-10 px-3.5 rounded-lg text-sm"
            style={{
              backgroundColor: palette.canvas,
              border: `1px solid ${palette.hairline}`,
              color: palette.text,
            }}
          />
        </div>

        {filtered.length === 0 ? (
          <StateBanner
            kind="empty"
            title="No matching accounts"
            message="No registered accounts match your current search filter."
            actionLabel="Clear"
            onAction={() => setQuery('')}
            mode={mode}
          />
        ) : (
          <div
            className="rounded-xl divide-y"
            style={{
              backgroundColor: palette.surface,
              border: `1px solid ${palette.hairline}`,
              borderColor: palette.hairline,
            }}
          >
            {filtered.map((u) => (
              <div
                key={u.id}
                className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ borderColor: palette.hairline }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-display font-bold text-base">
                      {u.name}
                    </span>
                    <SafetyBadge
                      label={u.role.toUpperCase()}
                      tone={u.role === 'admin' ? 'info' : 'neutral'}
                      mode={mode}
                      compact
                    />
                    <SafetyBadge
                      label={u.phoneVerified ? 'PHONE OK' : 'PHONE UNVERIFIED'}
                      tone={u.phoneVerified ? 'safe' : 'caution'}
                      mode={mode}
                      compact
                    />
                    <SafetyBadge
                      label={u.emailVerified ? 'EMAIL OK' : 'EMAIL UNVERIFIED'}
                      tone={u.emailVerified ? 'safe' : 'caution'}
                      mode={mode}
                      compact
                    />
                  </div>
                  <div
                    className="font-mono text-[11px] tabular-nums flex flex-wrap gap-x-4 gap-y-1"
                    style={{ color: palette.mutedText }}
                  >
                    <span>{u.email}</span>
                    <span>{u.phone}</span>
                    <span>{u.homeArea}</span>
                  </div>
                  {u.emergencyNote ? (
                    <p
                      className="text-xs mt-1.5"
                      style={{ color: palette.mutedText }}
                    >
                      Note: {u.emergencyNote}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
