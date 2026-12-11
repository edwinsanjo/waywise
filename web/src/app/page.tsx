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
  SurfaceCard,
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
      title="Safety Operations Console"
      subtitle="Live city telemetry, active SOS incidents, and community hazard moderation"
      actions={
        <button
          type="button"
          onClick={loadData}
          className="h-10 px-3 rounded-xl flex items-center gap-2 text-xs font-bold cursor-pointer"
          style={{
            backgroundColor: palette.subtleSurface,
            border: `1px solid ${palette.hairline}`,
            color: palette.text,
          }}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      }
    >
      <div className="flex flex-col gap-5">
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
          <SurfaceCard mode={mode}>
            <div className="text-sm" style={{ color: palette.mutedText }}>
              Loading Safety Operations metrics…
            </div>
          </SurfaceCard>
        ) : null}

        {m ? (
          <StatStrip
            mode={mode}
            items={[
              { label: 'Registered Users', value: m.totalUsers },
              {
                label: 'Active SOS Alerts',
                value: m.activeSos,
                tone: m.activeSos > 0 ? 'sos' : 'safe',
              },
              {
                label: 'Pending Reports',
                value: m.pendingReports,
                tone: m.pendingReports > 0 ? 'caution' : 'safe',
              },
              {
                label: 'Verified Hazards',
                value: m.verifiedReports,
                tone: 'safe',
              },
              { label: 'Active Journeys', value: m.activeJourneys, tone: 'info' },
              {
                label: 'Missed Check-ins',
                value: m.missedJourneys,
                tone: m.missedJourneys > 0 ? 'sos' : 'neutral',
              },
              { label: 'Emergency Hubs', value: m.emergencyServicesCount },
              { label: 'Total SOS Logged', value: m.totalSos },
            ]}
          />
        ) : null}

        {/* Urban Safety Map + Active SOS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SurfaceCard mode={mode}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-bold">Urban Corridor Telemetry</h2>
                <p className="text-xs" style={{ color: palette.mutedText }}>
                  Verified & pending hazard reports overlaid with emergency help hubs
                </p>
              </div>
              <Link
                href="/hubs"
                className="text-xs font-bold hover:underline"
                style={{ color: palette.safe }}
              >
                Manage Hubs →
              </Link>
            </div>
            <SafetyMapCanvas
              reports={overview?.reports ?? []}
              services={services}
              height={265}
            />
          </SurfaceCard>

          <SurfaceCard mode={mode}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-bold">Emergency SOS Dispatch Feed</h2>
                <p className="text-xs" style={{ color: palette.mutedText }}>
                  Real-time SOS triggers from mobile commuters
                </p>
              </div>
              <SafetyBadge
                label={`${m?.activeSos ?? 0} Active`}
                tone={(m?.activeSos ?? 0) > 0 ? 'sos' : 'safe'}
                mode={mode}
                compact
              />
            </div>

            {overview && overview.sosAlerts.length === 0 ? (
              <StateBanner
                kind="empty"
                title="No SOS alerts recorded"
                message="Emergency SOS triggers from SafeRoute mobile users will appear here immediately."
                mode={mode}
              />
            ) : (
              <div className="flex flex-col gap-3 max-h-[265px] overflow-y-auto pr-1">
                {overview?.sosAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3.5 rounded-xl flex flex-col gap-2"
                    style={{
                      backgroundColor:
                        alert.status === 'active'
                          ? palette.sosContainer
                          : palette.subtleSurface,
                      border: `1px solid ${
                        alert.status === 'active' ? palette.sos : palette.hairline
                      }`,
                    }}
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
                    <p className="text-xs">{alert.message}</p>
                    <div
                      className="text-xs tabular-nums flex flex-wrap gap-x-3 gap-y-1"
                      style={{ color: palette.mutedText }}
                    >
                      <span>{alert.address}</span>
                      <span>
                        GPS {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                      </span>
                      {alert.user_phone ? <span>{alert.user_phone}</span> : null}
                      <span>{formatRelativeTime(alert.triggered_at)}</span>
                    </div>

                    {alert.status === 'active' ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <ActionButton
                          label={
                            busyId === `sos-${alert.id}`
                              ? 'Updating…'
                              : 'Mark Resolved'
                          }
                          variant="safe"
                          compact
                          mode={mode}
                          disabled={busyId === `sos-${alert.id}`}
                          onPress={() => handleResolveSos(alert.id, 'resolved')}
                        />
                        <ActionButton
                          label="Close False Alarm"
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
          </SurfaceCard>
        </div>

        {/* Pending Moderation Queue */}
        <SurfaceCard mode={mode}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold">Pending Moderation Queue</h2>
              <p className="text-xs" style={{ color: palette.mutedText }}>
                Review commuter-submitted hazard reports before publishing to route safety scores
              </p>
            </div>
            <Link
              href="/reports"
              className="text-xs font-bold hover:underline"
              style={{ color: palette.safe }}
            >
              View All Reports ({overview?.reports.length ?? 0}) →
            </Link>
          </div>

          {pendingReports.length === 0 ? (
            <StateBanner
              kind="empty"
              title="All reports reviewed"
              message="There are currently no pending community hazard reports awaiting verification."
              mode={mode}
            />
          ) : (
            <div className="flex flex-col divide-y" style={{ borderColor: palette.hairline }}>
              {pendingReports.map((rep) => (
                <div
                  key={rep.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
                      className="text-xs tabular-nums"
                      style={{ color: palette.mutedText }}
                    >
                      {rep.location_name} • Reported by {rep.reporter_name} •{' '}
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
        </SurfaceCard>
      </div>
    </AdminShell>
  );
}
