'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  formatRelativeTime,
  getReportStatusTone,
  getSeverityTone,
  REPORT_SORT_OPTIONS,
  useSortState,
  type SafetyReport,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SortFilterBar,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';
import { AdminShell } from '@/components/AdminShell';

export default function AdminReportsPage() {
  const { api, user, mode, palette } = useAdminContext();
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'created_at',
    false
  );

  const loadReports = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.fetchReports({
        status: statusFilter,
        severity: severityFilter,
        sortBy,
        order,
      });
      setReports(res.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, [api, user, statusFilter, severityFilter, sortBy, order]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleModerate = async (
    id: number,
    status: 'verified' | 'dismissed' | 'pending'
  ) => {
    setBusyId(id);
    try {
      await api.updateReportStatus(id, status);
      await loadReports();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      title="Community Safety Report Moderation"
      subtitle="Verify, dismiss, and prioritize commuter-submitted urban hazard reports"
    >
      <div className="flex flex-col gap-4">
        <SortFilterBar
          label="Sort Reports"
          options={REPORT_SORT_OPTIONS}
          selectedKey={sortBy}
          ascending={ascending}
          onSortChanged={onSortChanged}
          mode={mode}
          trailing={
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: palette.subtleSurface,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="dismissed">Dismissed</option>
              </select>

              <select
                aria-label="Filter by severity"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="h-10 px-3 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: palette.subtleSurface,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          }
        />

        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadReports}
            mode={mode}
          />
        ) : null}

        {!loading && reports.length === 0 ? (
          <StateBanner
            kind="empty"
            title="No reports match filters"
            message="Adjust the status or severity filters to view all safety reports."
            actionLabel="Reset Filters"
            onAction={() => {
              setStatusFilter('all');
              setSeverityFilter('all');
            }}
            mode={mode}
          />
        ) : null}

        <div className="flex flex-col gap-3">
          {reports.map((r) => (
            <SurfaceCard key={r.id} mode={mode}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-extrabold text-base">{r.title}</span>
                    <SafetyBadge
                      label={r.severity.toUpperCase()}
                      tone={getSeverityTone(r.severity)}
                      mode={mode}
                      compact
                    />
                    <SafetyBadge
                      label={r.status.toUpperCase()}
                      tone={getReportStatusTone(r.status)}
                      mode={mode}
                      compact
                    />
                    <SafetyBadge
                      label={`${r.upvotes} Confirmations`}
                      tone="info"
                      mode={mode}
                      compact
                    />
                  </div>
                  <p className="text-sm mb-2">{r.description}</p>
                  <div
                    className="text-xs tabular-nums flex flex-wrap gap-x-4 gap-y-1"
                    style={{ color: palette.mutedText }}
                  >
                    <span>Location: {r.location_name}</span>
                    <span>Category: {r.category.replace(/_/g, ' ')}</span>
                    <span>Reporter: {r.reporter_name}</span>
                    <span>{formatRelativeTime(r.created_at)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {r.status !== 'verified' ? (
                    <ActionButton
                      label="Verify"
                      variant="safe"
                      compact
                      mode={mode}
                      disabled={busyId === r.id}
                      onPress={() => handleModerate(r.id, 'verified')}
                    />
                  ) : null}
                  {r.status !== 'dismissed' ? (
                    <ActionButton
                      label="Dismiss"
                      variant="outline"
                      compact
                      mode={mode}
                      disabled={busyId === r.id}
                      onPress={() => handleModerate(r.id, 'dismissed')}
                    />
                  ) : null}
                  {r.status !== 'pending' ? (
                    <ActionButton
                      label="Reopen"
                      variant="ghost"
                      compact
                      mode={mode}
                      disabled={busyId === r.id}
                      onPress={() => handleModerate(r.id, 'pending')}
                    />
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
