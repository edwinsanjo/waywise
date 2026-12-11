'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import {
  formatRelativeTime,
  getReportStatusTone,
  getSeverityTone,
  getSosStatusTone,
  usePolling,
  type AdminOverview,
  type EmergencyServiceItem,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SafetyMapCanvas,
  StateBanner,
  StatStrip,
} from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';
import { AdminShell } from '@/components/AdminShell';

export default function AdminOverviewPage() {
  const { api, user, mode, palette } = useAdminContext();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [services, setServices] = useState<EmergencyServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      setError(null);
      const [ov, svcRes] = await Promise.all([
        api.fetchAdminOverview(),
        api.fetchEmergencyServices(),
      ]);
      setOverview(ov);
      setServices(svcRes.services);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load console');
    } finally {
      setLoading(false);
    }
  }, [api, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  usePolling(loadData, 15000, Boolean(user));

  const handleResolveSos = async (
    id: number,
    status: 'resolved' | 'cancelled'
  ) => {
    setBusyId(`sos-${id}`);
    try {
      await api.updateAdminSosStatus(
        id,
        status,
        status === 'resolved'
          ? 'Confirmed safe by Safety Operations'
          : 'Closed as false alarm by Operations'
      );
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleModerate = async (
    id: number,
    status: 'verified' | 'dismissed'
  ) => {
    setBusyId(`rep-${id}`);
    try {
      await api.updateReportStatus(id, status);
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const m = overview?.metrics;
  const pendingReports =
    overview?.reports.filter((r) => r.status === 'pending') ?? [];

  return (
    <AdminShell
      title="Operations Overview"
      subtitle="Live city corridor telemetry, SOS dispatch, and hazard verification"
      actions={
        <button
          type="button"
          onClick={loadData}
          className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          style={{
            backgroundColor: palette.canvas,
            border: `1px solid ${palette.hairline}`,
            color: palette.text,
          }}
        >
          <RefreshCw className="w-3.5 h-3.5" style={{ color: palette.safe }} />
          <span className="hidden sm:inline">Sync</span>
        </button>
      }
    >
      <div className="flex flex-col gap-6">
        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadData}
            mode={mode}
          />
        ) : null}

        {loading && !overview ? (
          <div
            className="p-4 rounded-xl font-mono text-xs"
            style={{
              backgroundColor: palette.surface,
              border: `1px solid ${palette.hairline}`,
              color: palette.mutedText,
            }}
          >
            LOADING TELEMETRY…
          </div>
        ) : null}

        {m ? (
          <StatStrip
            mode={mode}
            items={[
              { label: 'Users', value: m.totalUsers },
              {
                label: 'Active SOS',
                value: m.activeSos,
                tone: m.activeSos > 0 ? 'sos' : 'safe',
              },
              {
                label: 'Pending Reports',
                value: m.pendingReports,
                tone: m.pendingReports > 0 ? 'caution' : 'safe',
              },
              { label: 'Verified Hazards', value: m.verifiedReports, tone: 'safe' },
              { label: 'Active Trips', value: m.activeJourneys, tone: 'info' },
              {
                label: 'Missed Check-ins',
                value: m.missedJourneys,
                tone: m.missedJourneys > 0 ? 'sos' : 'neutral',
              },
              { label: 'Help Hubs', value: m.emergencyServicesCount },
            ]}
          />
        ) : null}

        {/* Asymmetric Split: 7-col Map + 5-col Live SOS Dispatch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section
            className="lg:col-span-7 rounded-xl p-5 flex flex-col gap-3"
            style={{
              backgroundColor: palette.surface,
              border: `1px solid ${palette.hairline}`,
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold">
                  Corridor Telemetry Map
                </h2>
                <p className="text-xs" style={{ color: palette.mutedText }}>
                  Hazard reports and 24/7 emergency hubs across monitored corridors
                </p>
              </div>
              <Link
                href="/hubs"
                className="font-mono text-xs font-semibold hover:underline"
                style={{ color: palette.safe }}
              >
                HUBS →
              </Link>
            </div>
            <SafetyMapCanvas
              reports={overview?.reports ?? []}
              services={services}
              height={280}
            />
          </section>

          <section
            className="lg:col-span-5 rounded-xl p-5 flex flex-col gap-3"
            style={{
              backgroundColor: palette.surface,
              border: `1px solid ${palette.hairline}`,
            }}
          >
            <div
              className="pb-2.5 flex items-center justify-between"
              style={{ borderBottom: `1px solid ${palette.hairline}` }}
            >
              <h2 className="font-display text-base font-bold">
                SOS Dispatch Feed
              </h2>
              <SafetyBadge
                label={`${m?.activeSos ?? 0} ACTIVE`}
                tone={(m?.activeSos ?? 0) > 0 ? 'sos' : 'safe'}
                mode={mode}
                compact
              />
            </div>

            {overview && overview.sosAlerts.length === 0 ? (
              <StateBanner
                kind="empty"
                title="No active SOS alerts"
                message="Emergency SOS triggers from mobile commuters appear here in real time."
                mode={mode}
              />
            ) : (
              <div
                className="flex flex-col divide-y max-h-[280px] overflow-y-auto pr-1"
                style={{ borderColor: palette.hairline }}
              >
                {overview?.sosAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="py-3 first:pt-0 last:pb-0 flex flex-col gap-2"
                    style={{ borderColor: palette.hairline }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm">
                        {alert.user_name ?? `User #${alert.user_id}`}
                      </span>
                      <SafetyBadge
                        label={alert.status.toUpperCase()}
                        tone={getSosStatusTone(alert.status)}
                        mode={mode}
                        compact
                      />
                    </div>
                    <p className="text-xs leading-relaxed">{alert.message}</p>
                    <div
                      className="font-mono text-[11px] tabular-nums flex flex-wrap gap-x-3 gap-y-1"
                      style={{ color: palette.mutedText }}
                    >
                      <span>{alert.address}</span>
                      <span>
                        {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                      </span>
                      <span>{formatRelativeTime(alert.triggered_at)}</span>
                    </div>
                    {alert.status === 'active' ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <ActionButton
                          label={
                            busyId === `sos-${alert.id}` ? 'Updating…' : 'Resolve'
                          }
                          variant="safe"
                          compact
                          mode={mode}
                          disabled={busyId === `sos-${alert.id}`}
                          onPress={() => handleResolveSos(alert.id, 'resolved')}
                        />
                        <ActionButton
                          label="False Alarm"
                          variant="outline"
                          compact
                          mode={mode}
                          disabled={busyId === `sos-${alert.id}`}
                          onPress={() => handleResolveSos(alert.id, 'cancelled')}
                        />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Ruled Moderation Ledger */}
        <section
          className="rounded-xl p-5"
          style={{
            backgroundColor: palette.surface,
            border: `1px solid ${palette.hairline}`,
          }}
        >
          <div
            className="pb-3 mb-2 flex items-center justify-between"
            style={{ borderBottom: `1px solid ${palette.hairline}` }}
          >
            <div>
              <h2 className="font-display text-base font-bold">
                Pending Moderation Queue
              </h2>
              <p className="text-xs" style={{ color: palette.mutedText }}>
                Verify hazard reports before they impact route safety scoring
              </p>
            </div>
            <Link
              href="/reports"
              className="font-mono text-xs font-semibold hover:underline"
              style={{ color: palette.safe }}
            >
              ALL REPORTS ({overview?.reports.length ?? 0}) →
            </Link>
          </div>

          {pendingReports.length === 0 ? (
            <div className="pt-2">
              <StateBanner
                kind="empty"
                title="Queue clear"
                message="All submitted community hazard reports have been reviewed."
                mode={mode}
              />
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: palette.hairline }}>
              {pendingReports.map((rep) => (
                <div
                  key={rep.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderColor: palette.hairline }}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-bold text-sm">{rep.title}</span>
                      <SafetyBadge
                        label={rep.severity.toUpperCase()}
                        tone={getSeverityTone(rep.severity)}
                        mode={mode}
                        compact
                      />
                      <SafetyBadge
                        label={rep.status.toUpperCase()}
                        tone={getReportStatusTone(rep.status)}
                        mode={mode}
                        compact
                      />
                    </div>
                    <p
                      className="text-xs mb-1"
                      style={{ color: palette.mutedText }}
                    >
                      {rep.description}
                    </p>
                    <div
                      className="font-mono text-[11px] tabular-nums"
                      style={{ color: palette.mutedText }}
                    >
                      {rep.location_name} · {rep.reporter_name} ·{' '}
                      {formatRelativeTime(rep.created_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ActionButton
                      label="Verify"
                      variant="safe"
                      compact
                      mode={mode}
                      disabled={busyId === `rep-${rep.id}`}
                      onPress={() => handleModerate(rep.id, 'verified')}
                    />
                    <ActionButton
                      label="Dismiss"
                      variant="outline"
                      compact
                      mode={mode}
                      disabled={busyId === `rep-${rep.id}`}
                      onPress={() => handleModerate(rep.id, 'dismissed')}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
