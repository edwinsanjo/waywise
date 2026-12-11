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
  TRANSPORT_SORT_OPTIONS,
  useSortState,
  type TransportOption,
} from '@saferoute/shared';
import {
  SafetyBadge,
  SortFilterBar,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

const MODES = ['all', 'metro', 'bus', 'auto', 'taxi'] as const;

export function MobilityScreen() {
  const { api, mode, palette } = useAppContext();
  const [options, setOptions] = useState<TransportOption[]>([]);
  const [modeFilter, setModeFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'eta_minutes',
    true
  );

  const loadTransport = useCallback(async () => {
    setError(null);
    try {
      const res = await api.fetchTransportOptions({
        mode: modeFilter,
        search: search.trim(),
        sortBy,
        order,
      });
      setOptions(res.options);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load transit options'
      );
    }
  }, [api, modeFilter, search, sortBy, order]);

  useEffect(() => {
    loadTransport();
  }, [loadTransport]);

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <SurfaceCard mode={mode} padding={12}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search metro, bus route, or stop…"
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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {MODES.map((m) => {
            const active = modeFilter === m;
            return (
              <Pressable
                key={m}
                onPress={() => setModeFilter(m)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? palette.safeContainer
                      : palette.subtleSurface,
                    borderColor: active ? palette.safe : palette.hairline,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? palette.safe : palette.mutedText },
                  ]}
                >
                  {m.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </SurfaceCard>

      <SortFilterBar
        label="Sort Transit"
        options={TRANSPORT_SORT_OPTIONS}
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
          onAction={loadTransport}
          mode={mode}
        />
      ) : null}

      {options.length === 0 && !error ? (
        <StateBanner
          kind="empty"
          title="No transit matches"
          message="Try clearing your search or selecting All modes."
          actionLabel="Reset"
          onAction={() => {
            setModeFilter('all');
            setSearch('');
          }}
          mode={mode}
        />
      ) : null}

      {options.map((opt) => (
        <SurfaceCard key={opt.id} mode={mode}>
          <View style={styles.headerRow}>
            <View style={styles.mainCol}>
              <Text style={[styles.title, { color: palette.text }]}>
                {opt.name}
              </Text>
              <Text style={[styles.sub, { color: palette.mutedText }]}>
                {opt.line_or_route} • {opt.stop_name}
              </Text>
            </View>
            <SafetyBadge
              label={`${opt.eta_minutes} min`}
              tone="safe"
              mode={mode}
              compact
            />
          </View>

          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: palette.text }]}>
              ₹{opt.fare_estimate.toFixed(0)} est.
            </Text>
            <Text style={[styles.meta, { color: palette.mutedText }]}>
              {opt.distance_km.toFixed(2)} km away • Safety{' '}
              {opt.safety_rating.toFixed(1)}/5 • {opt.operating_hours}
            </Text>
          </View>

          <View style={styles.arrivalRow}>
            {opt.nextArrivals.map((arr) => (
              <SafetyBadge
                key={arr}
                label={arr}
                tone="info"
                mode={mode}
                compact
              />
            ))}
          </View>
        </SurfaceCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 10,
    fontSize: 14,
  },
  filterRow: {
    gap: 8,
  },
  filterChip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  mainCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
  },
  metaRow: {
    gap: 3,
    marginBottom: 10,
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  arrivalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
