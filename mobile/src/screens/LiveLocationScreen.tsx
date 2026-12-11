import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  DEFAULT_CORRIDOR,
  formatRelativeTime,
  type LiveShareSession,
  type LocationBreadcrumb,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SafetyMapCanvas,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

const DURATION_PRESETS = [15, 30, 45, 60, 120] as const;

export function LiveLocationScreen() {
  const { api, currentLocation, refreshLocation, mode, palette } =
    useAppContext();
  const [shares, setShares] = useState<LiveShareSession[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<LocationBreadcrumb[]>([]);
  const [duration, setDuration] = useState<number>(30);
  const [destination, setDestination] = useState<string>(
    DEFAULT_CORRIDOR.destination
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadShares = useCallback(async () => {
    try {
      setError(null);
      const res = await api.fetchLiveShares();
      setShares(res.shares);
      setBreadcrumbs(res.breadcrumbs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load live shares'
      );
    }
  }, [api]);

  useEffect(() => {
    loadShares();
  }, [loadShares]);

  const activeShare = shares.find((s) => s.isActive) ?? null;

  const handleStart = async () => {
    setBusy(true);
    setError(null);
    try {
      const pos = await refreshLocation();
      await api.startLiveShare({
        durationMinutes: duration,
        destinationName: destination.trim() || DEFAULT_CORRIDOR.destination,
        latitude: pos.latitude,
        longitude: pos.longitude,
      });
      await loadShares();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to start live sharing'
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePing = async () => {
    if (!activeShare) return;
    setBusy(true);
    try {
      const pos = await refreshLocation();
      const nextProgress = Math.min(100, activeShare.progress_percent + 15);
      await api.updateLiveShareLocation(activeShare.id, {
        latitude: pos.latitude,
        longitude: pos.longitude,
        progressPercent: nextProgress,
      });
      await loadShares();
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    if (!activeShare) return;
    setBusy(true);
    try {
      await api.stopLiveShare(activeShare.id);
      await loadShares();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      {error ? (
        <StateBanner
          kind="error"
          message={error}
          actionLabel="Retry"
          onAction={loadShares}
          mode={mode}
        />
      ) : null}

      <SafetyMapCanvas
        breadcrumbs={breadcrumbs}
        userLat={activeShare?.current_lat ?? currentLocation.latitude}
        userLng={activeShare?.current_lng ?? currentLocation.longitude}
        height={220}
      />

      {activeShare ? (
        <SurfaceCard mode={mode} highlightTone="safe">
          <View style={styles.rowBetween}>
            <Text style={[styles.title, { color: palette.text }]}>
              Active Token: {activeShare.share_token}
            </Text>
            <SafetyBadge
              label={`${activeShare.progress_percent}%`}
              tone="safe"
              mode={mode}
              compact
            />
          </View>
          <Text style={[styles.sub, { color: palette.mutedText }]}>
            Destination: {activeShare.destination_name}
          </Text>
          <Text style={[styles.sub, { color: palette.mutedText }]}>
            Shared with: {activeShare.sharedWith.join(', ') || 'Trusted contacts'}
          </Text>
          <Text style={[styles.sub, { color: palette.mutedText }]}>
            Track in Next.js web: /track/{activeShare.share_token}
          </Text>
          <View style={styles.btnStack}>
            <ActionButton
              label={busy ? 'Updating…' : 'Send GPS Ping (+15%)'}
              variant="safe"
              fullWidth
              disabled={busy}
              mode={mode}
              onPress={handlePing}
            />
            <ActionButton
              label="Stop Live Sharing"
              variant="outline"
              fullWidth
              disabled={busy}
              mode={mode}
              onPress={handleStop}
            />
          </View>
        </SurfaceCard>
      ) : (
        <SurfaceCard mode={mode}>
          <Text style={[styles.title, { color: palette.text }]}>
            Start Live Location Share
          </Text>
          <TextInput
            value={destination}
            onChangeText={setDestination}
            placeholder="Destination Name"
            placeholderTextColor={palette.mutedText}
            style={[
              styles.input,
              {
                backgroundColor: palette.subtleSurface,
                borderColor: palette.hairline,
                color: palette.text,
              },
            ]}
          />
          <View style={styles.presetRow}>
            {DURATION_PRESETS.map((d) => {
              const active = duration === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => setDuration(d)}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: active
                        ? palette.safeContainer
                        : palette.subtleSurface,
                      borderColor: active ? palette.safe : palette.hairline,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? palette.safe : palette.mutedText,
                    }}
                  >
                    {d} min
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <ActionButton
            label={busy ? 'Starting…' : 'Start Sharing Live GPS'}
            fullWidth
            disabled={busy}
            mode={mode}
            onPress={handleStart}
          />
        </SurfaceCard>
      )}

      <SurfaceCard mode={mode}>
        <Text style={[styles.title, { color: palette.text }]}>
          Recent Share Sessions
        </Text>
        <View style={styles.listGap}>
          {shares.map((s) => (
            <View
              key={s.id}
              style={[styles.histRow, { borderColor: palette.hairline }]}
            >
              <View style={styles.histMain}>
                <Text style={[styles.histTitle, { color: palette.text }]}>
                  {s.share_token} → {s.destination_name}
                </Text>
                <Text style={[styles.sub, { color: palette.mutedText }]}>
                  {s.duration_minutes}m • Started {formatRelativeTime(s.started_at)}
                </Text>
              </View>
              <SafetyBadge
                label={s.isActive ? 'ACTIVE' : 'ENDED'}
                tone={s.isActive ? 'safe' : 'neutral'}
                mode={mode}
                compact
              />
            </View>
          ))}
        </View>
      </SurfaceCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 6,
  },
  sub: {
    fontSize: 12,
    marginBottom: 4,
    fontVariant: ['tabular-nums'],
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 10,
    fontSize: 14,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
  btnStack: {
    gap: 8,
    marginTop: 8,
  },
  listGap: {
    gap: 8,
  },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  histMain: {
    flex: 1,
  },
  histTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
});
