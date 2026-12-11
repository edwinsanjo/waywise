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
  SurfaceCard,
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
      subtitle="Manage police stations, 24/7 hospitals, night pharmacies, and Safe-Haven kiosks"
      actions={
        <ActionButton
          label={showForm ? 'Close Form' : '+ Add Help Hub'}
          variant={showForm ? 'outline' : 'primary'}
          compact
          mode={mode}
          onPress={() => setShowForm((v) => !v)}
        />
      }
    >
      <div className="flex flex-col gap-4">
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
          <SurfaceCard mode={mode} highlightTone="safe">
            <h2 className="text-base font-bold mb-3">
              Register New Emergency Service Hub
            </h2>
            <form
              onSubmit={handleCreate}
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="Facility Name (e.g. Koramangala Safe-Haven Kiosk)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 px-3 rounded-xl text-sm"
                style={{
                  backgroundColor: palette.subtleSurface,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-11 px-3 rounded-xl text-sm"
                style={{
                  backgroundColor: palette.subtleSurface,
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
                className="h-11 px-3 rounded-xl text-sm"
                style={{
                  backgroundColor: palette.subtleSurface,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              />
              <input
                required
                placeholder="Helpline Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 px-3 rounded-xl text-sm"
                style={{
                  backgroundColor: palette.subtleSurface,
                  border: `1px solid ${palette.hairline}`,
                  color: palette.text,
                }}
              />
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={isOpen24h}
                  onChange={(e) => setIsOpen24h(e.target.checked)}
                />
                Open 24 Hours
              </label>
              <div className="flex justify-end">
                <ActionButton
                  type="submit"
                  label={submitting ? 'Saving…' : 'Create Emergency Hub'}
                  disabled={submitting}
                  mode={mode}
                  compact
                />
              </div>
            </form>
          </SurfaceCard>
        ) : null}

        <SortFilterBar
          label="Sort Hubs"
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
              className="h-10 px-3 rounded-xl text-xs font-bold"
              style={{
                backgroundColor: palette.subtleSurface,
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
            message="No emergency hubs match the selected facility filter."
            actionLabel="Show All"
            onAction={() => setTypeFilter('all')}
            mode={mode}
          />
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((svc) => (
            <SurfaceCard key={svc.id} mode={mode}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-extrabold text-base">{svc.name}</span>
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
                    className="text-xs tabular-nums flex flex-wrap gap-3"
                    style={{ color: palette.mutedText }}
                  >
                    <span>Tel: {svc.phone}</span>
                    <span>{svc.distance_km.toFixed(2)} km</span>
                    <span>{svc.eta_minutes} min reach</span>
                    <span>Rating {svc.rating.toFixed(1)}</span>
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
            </SurfaceCard>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
