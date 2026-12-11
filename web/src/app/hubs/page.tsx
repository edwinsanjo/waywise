'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  SERVICE_SORT_OPTIONS,
  useSortState,
  type EmergencyServiceItem,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SortFilterBar,
  StateBanner,
} from '@saferoute/ui';
import { useAdminContext } from '@/components/AdminContext';
import { AdminShell } from '@/components/AdminShell';

export default function AdminHubsPage() {
  const { api, user, mode, palette } = useAdminContext();
  const [services, setServices] = useState<EmergencyServiceItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [type, setType] = useState('assistance');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [isOpen24h, setIsOpen24h] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'distance_km',
    true
  );

  const loadServices = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.fetchEmergencyServices({
        type: typeFilter,
        sortBy,
        order,
      });
      setServices(res.services);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load emergency hubs'
      );
    } finally {
      setLoading(false);
    }
  }, [api, user, typeFilter, sortBy, order]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      await api.addEmergencyService({
        name: name.trim(),
        type,
        address: address.trim(),
        phone: phone.trim(),
        isOpen24h,
      });
      setName('');
      setAddress('');
      setPhone('');
      setShowForm(false);
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create hub');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteEmergencyService(id);
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete hub');
    }
  };

  return (
    <AdminShell
      title="Emergency Help Hubs"
      subtitle="Police stations, 24/7 trauma hospitals, night pharmacies, and safe-haven kiosks"
      actions={
        <ActionButton
          label={showForm ? 'Close' : '+ Register Hub'}
          variant={showForm ? 'outline' : 'primary'}
          compact
          mode={mode}
          onPress={() => setShowForm((v) => !v)}
        />
      }
    >
      <div className="flex flex-col gap-5">
        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadServices}
            mode={mode}
          />
        ) : null}

        {showForm ? (
          <section
            className="rounded-xl p-5"
            style={{
              backgroundColor: palette.surface,
              border: `1.5px solid ${palette.safe}`,
            }}
          >
            <h2 className="font-display text-base font-bold mb-3">
              Register New Emergency Hub
            </h2>
            <form
              onSubmit={handleCreate}
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="Facility Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 px-3 rounded-lg text-sm"
                style={{
                  backgroundColor: palette.canvas,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-11 px-3 rounded-lg text-sm"
                style={{
                  backgroundColor: palette.canvas,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              >
                <option value="police">Police Station</option>
                <option value="hospital">Hospital</option>
                <option value="pharmacy">Pharmacy</option>
                <option value="assistance">Safe-Haven Assistance Centre</option>
              </select>
              <input
                required
                placeholder="Street Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-11 px-3 rounded-lg text-sm"
                style={{
                  backgroundColor: palette.canvas,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              />
              <input
                required
                placeholder="Helpline Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 px-3 rounded-lg text-sm"
                style={{
                  backgroundColor: palette.canvas,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              />
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={isOpen24h}
                  onChange={(e) => setIsOpen24h(e.target.checked)}
                />
                Operates 24 Hours
              </label>
              <div className="flex justify-end">
                <ActionButton
                  type="submit"
                  label={submitting ? 'Saving…' : 'Create Hub'}
                  disabled={submitting}
                  mode={mode}
                  compact
                />
              </div>
            </form>
          </section>
        ) : null}

        <SortFilterBar
          label="Sort"
          options={SERVICE_SORT_OPTIONS}
          selectedKey={sortBy}
          ascending={ascending}
          onSortChanged={onSortChanged}
          mode={mode}
          trailing={
            <select
              aria-label="Filter by facility type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 px-2.5 rounded-lg text-xs font-semibold"
              style={{
                backgroundColor: palette.canvas,
                border: `1px solid ${palette.hairline}`,
                color: palette.text,
              }}
            >
              <option value="all">All Types</option>
              <option value="police">Police</option>
              <option value="hospital">Hospitals</option>
              <option value="pharmacy">Pharmacies</option>
              <option value="assistance">Assistance Centres</option>
            </select>
          }
        />

        {!loading && services.length === 0 ? (
          <StateBanner
            kind="empty"
            title="No hubs found"
            message="No emergency hubs match the selected filter."
            actionLabel="Show All"
            onAction={() => setTypeFilter('all')}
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
            {services.map((svc) => (
              <div
                key={svc.id}
                className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ borderColor: palette.hairline }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-display font-bold text-base">
                      {svc.name}
                    </span>
                    <SafetyBadge
                      label={svc.type.toUpperCase()}
                      tone="info"
                      mode={mode}
                      compact
                    />
                    {svc.isOpen24h ? (
                      <SafetyBadge label="24/7" tone="safe" mode={mode} compact />
                    ) : null}
                  </div>
                  <p className="text-xs mb-1" style={{ color: palette.mutedText }}>
                    {svc.address}
                  </p>
                  <div
                    className="font-mono text-[11px] tabular-nums flex flex-wrap gap-x-4 gap-y-1"
                    style={{ color: palette.mutedText }}
                  >
                    <span>{svc.phone}</span>
                    <span>{svc.distance_km.toFixed(2)} km</span>
                    <span>{svc.eta_minutes} min ETA</span>
                    <span>★ {svc.rating.toFixed(1)}</span>
                  </div>
                </div>
                <ActionButton
                  label="Remove"
                  variant="outline"
                  compact
                  mode={mode}
                  onPress={() => handleDelete(svc.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
