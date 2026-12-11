import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
import { useAppContext } from '../context/AppContext';

const TYPES = ['all', 'police', 'hospital', 'pharmacy', 'assistance'] as const;

export function EmergencyServicesScreen() {
  const { api, currentLocation, mode, palette } = useAppContext();
  const [services, setServices] = useState<EmergencyServiceItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [openOnly, setOpenOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'distance_km',
    true
  );

  const loadServices = useCallback(async () => {
    setError(null);
    try {
      const res = await api.fetchEmergencyServices({
        type: typeFilter,
        openOnly,
        lat: currentLocation.latitude,
        lng: currentLocation.longitude,
        sortBy,
        order,
      });
      setServices(res.services);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch emergency hubs'
      );
    }
  }, [api, typeFilter, openOnly, currentLocation, sortBy, order]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const callHub = (phone: string) => {
    const clean = phone.split('/')[0].trim();
    Linking.openURL(`tel:${clean}`).catch(() => {
      Alert.alert('Helpline', `Call ${clean}`);
    });
  };

  const openDirections = (svc: EmergencyServiceItem) => {
    const url = `geo:${svc.latitude},${svc.longitude}?q=${svc.latitude},${svc.longitude}(${encodeURIComponent(svc.name)})`;
    Linking.openURL(url).catch(() => {
      Alert.alert(
        'Coordinates',
        `${svc.name}: ${svc.latitude.toFixed(4)}, ${svc.longitude.toFixed(4)}`
      );
    });
  };

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {TYPES.map((t) => {
          const active = typeFilter === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTypeFilter(t)}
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
                {t.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => setOpenOnly((v) => !v)}
          style={[
            styles.chip,
            {
              backgroundColor: openOnly ? palette.safeContainer : palette.surface,
              borderColor: openOnly ? palette.safe : palette.hairline,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: openOnly ? palette.safe : palette.mutedText,
            }}
          >
            OPEN NOW
          </Text>
        </Pressable>
      </ScrollView>

      <SortFilterBar
        label="Sort Hubs"
        options={SERVICE_SORT_OPTIONS}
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
          onAction={loadServices}
          mode={mode}
        />
      ) : null}

      {services.map((svc) => (
        <SurfaceCard key={svc.id} mode={mode}>
          <View style={styles.header}>
            <Text style={[styles.name, { color: palette.text }]}>{svc.name}</Text>
            <SafetyBadge
              label={svc.isOpen24h ? '24/7' : 'OPEN'}
              tone="safe"
              mode={mode}
              compact
            />
          </View>
          <Text style={[styles.sub, { color: palette.mutedText }]}>
            {svc.address}
          </Text>
          <Text style={[styles.meta, { color: palette.mutedText }]}>
            {svc.distance_km.toFixed(2)} km • {svc.eta_minutes} min reach • ★{' '}
            {svc.rating.toFixed(1)}
          </Text>
          <View style={styles.actions}>
            <View style={styles.flexOne}>
              <ActionButton
                label="Call"
                variant="primary"
                compact
                fullWidth
                mode={mode}
                onPress={() => callHub(svc.phone)}
              />
            </View>
            <View style={styles.flexOne}>
              <ActionButton
                label="Directions"
                variant="outline"
                compact
                fullWidth
                mode={mode}
                onPress={() => openDirections(svc)}
              />
            </View>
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
  filterRow: {
    gap: 8,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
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
  name: {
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
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  flexOne: {
    flex: 1,
  },
});
