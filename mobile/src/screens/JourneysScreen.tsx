import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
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
  getJourneyStatusTone,
  JOURNEY_SORT_OPTIONS,
  useSortState,
  type JourneyRecord,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SortFilterBar,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

const STATUSES = ['all', 'active', 'checked_in', 'missed'] as const;

export function JourneysScreen() {
  const { api, user, mode, palette } = useAppContext();
  const [journeys, setJourneys] = useState<JourneyRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [origin, setOrigin] = useState(user?.homeArea || DEFAULT_CORRIDOR.origin);
  const [destination, setDestination] = useState<string>(
    DEFAULT_CORRIDOR.destination
  );
  const [minutes, setMinutes] = useState('25');
  const [error, setError] = useState<string | null>(null);
  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'started_at',
    false
  );

  const loadJourneys = useCallback(async () => {
    setError(null);
    try {
      const res = await api.fetchJourneys({
        status: statusFilter,
        sortBy,
        order,
      });
      setJourneys(res.journeys);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load journeys');
    }
  }, [api, statusFilter, sortBy, order]);

  useEffect(() => {
    loadJourneys();
  }, [loadJourneys]);

  const handleStart = async () => {
    if (!destination.trim()) return;
    await api.startJourney({
      origin: origin.trim(),
      destination: destination.trim(),
      routeName: '100 Feet Road Main Illuminated Corridor',
      transportMode: 'Walk + Metro Feeder',
      expectedMinutes: Number(minutes) || 25,
      distanceKm: 4.6,
      safetyScore: 92,
    });
    setModalOpen(false);
    await loadJourneys();
  };

  return (
    <View style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.container}
      >
        <ActionButton
          label="+ Start Timed Check-in Journey"
          fullWidth
          mode={mode}
          onPress={() => setModalOpen(true)}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {STATUSES.map((s) => {
            const active = statusFilter === s;
            return (
              <Pressable
                key={s}
                onPress={() => setStatusFilter(s)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? palette.safeContainer
                      : palette.surface,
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
                  {s.replace('_', ' ').toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <SortFilterBar
          label="Sort Journeys"
          options={JOURNEY_SORT_OPTIONS}
          selectedKey={sortBy}
          ascending={ascending}
          onSortChanged={onSortChanged}
          mode={mode}
        />

        {error ? (
          <StateBanner
            kind="error"
            message={error}
            actionLabel="Retry"
            onAction={loadJourneys}
            mode={mode}
          />
        ) : null}

        {journeys.map((j) => (
          <SurfaceCard
            key={j.id}
            mode={mode}
            highlightTone={j.status === 'missed' ? 'sos' : undefined}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: palette.text }]}>
                {j.origin} → {j.destination}
              </Text>
              <SafetyBadge
                label={j.status.replace('_', ' ').toUpperCase()}
                tone={getJourneyStatusTone(j.status)}
                mode={mode}
                compact
              />
            </View>
            <Text style={[styles.sub, { color: palette.mutedText }]}>
              {j.route_name} • {j.transport_mode}
            </Text>
            <Text style={[styles.meta, { color: palette.mutedText }]}>
              {j.distance_km.toFixed(1)} km • Safety {j.safety_score}/100 •
              Started {formatRelativeTime(j.started_at)}
            </Text>

            {j.status === 'active' ? (
              <View style={styles.btnRow}>
                <View style={styles.flexOne}>
                  <ActionButton
                    label="Confirm Safe Arrival"
                    variant="safe"
                    compact
                    fullWidth
                    mode={mode}
                    onPress={async () => {
                      await api.checkInJourney(j.id);
                      await loadJourneys();
                    }}
                  />
                </View>
                <View style={styles.flexOne}>
                  <ActionButton
                    label="Simulate Missed"
                    variant="outline"
                    compact
                    fullWidth
                    mode={mode}
                    onPress={async () => {
                      await api.simulateMissedCheckin(j.id);
                      await loadJourneys();
                    }}
                  />
                </View>
              </View>
            ) : null}
          </SurfaceCard>
        ))}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <SurfaceCard mode={mode} padding={18}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>
              Start Safety Check-in Timer
            </Text>
            <TextInput
              placeholder="Origin"
              placeholderTextColor={palette.mutedText}
              value={origin}
              onChangeText={setOrigin}
              style={[
                styles.input,
                {
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />
            <TextInput
              placeholder="Destination"
              placeholderTextColor={palette.mutedText}
              value={destination}
              onChangeText={setDestination}
              style={[
                styles.input,
                {
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />
            <TextInput
              placeholder="Expected Arrival (minutes)"
              placeholderTextColor={palette.mutedText}
              value={minutes}
              onChangeText={setMinutes}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />
            <View style={styles.modalActions}>
              <ActionButton
                label="Cancel"
                variant="outline"
                compact
                mode={mode}
                onPress={() => setModalOpen(false)}
              />
              <ActionButton
                label="Start Timer"
                compact
                mode={mode}
                onPress={handleStart}
              />
            </View>
          </SurfaceCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    padding: 16,
    gap: 12,
  },
  filterRow: {
    gap: 8,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
    marginBottom: 4,
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    marginBottom: 10,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  flexOne: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10,17,28,0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 10,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
});
