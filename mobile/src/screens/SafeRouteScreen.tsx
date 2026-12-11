import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  DEFAULT_CORRIDOR,
  getSafetyScoreTone,
  ROUTE_SORT_OPTIONS,
  SAFETY_DISCLAIMER,
  useSortState,
  type EmergencyServiceItem,
  type SafeRouteOption,
  type SafetyReport,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SafetyMapCanvas,
  SortFilterBar,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

export function SafeRouteScreen({ navigation }: { navigation: any }) {
  const { api, currentLocation, mode, palette } = useAppContext();
  const [origin, setOrigin] = useState<string>(DEFAULT_CORRIDOR.origin);
  const [destination, setDestination] = useState<string>(
    DEFAULT_CORRIDOR.destination
  );
  const [routes, setRoutes] = useState<SafeRouteOption[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [services, setServices] = useState<EmergencyServiceItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [disclaimer, setDisclaimer] = useState<string>(SAFETY_DISCLAIMER);
  const [error, setError] = useState<string | null>(null);

  const { sortBy, ascending, order, onSortChanged } = useSortState(
    'safety_score',
    false
  );

  const loadRoutes = useCallback(
    async (planMode = false) => {
      setError(null);
      try {
        const [routeRes, repRes, svcRes] = await Promise.all([
          planMode
            ? api.planSafeRoutes({
                origin: origin.trim(),
                destination: destination.trim(),
                sortBy,
                order,
              })
            : api.fetchSafeRoutes({
                origin: origin.trim(),
                destination: destination.trim(),
                sortBy,
                order,
              }),
          api.fetchReports({ status: 'verified' }),
          api.fetchEmergencyServices(),
        ]);
        setRoutes(routeRes.routes);
        setDisclaimer(routeRes.disclaimer || SAFETY_DISCLAIMER);
        setReports(repRes.reports);
        setServices(svcRes.services);
        if (routeRes.routes.length > 0 && selectedId == null) {
          setSelectedId(routeRes.routes[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load routes');
      }
    },
    [api, origin, destination, sortBy, order, selectedId]
  );

  useEffect(() => {
    loadRoutes(false);
  }, [loadRoutes]);

  const startJourneyForRoute = async (route: SafeRouteOption) => {
    try {
      await api.startJourney({
        origin: route.origin,
        destination: route.destination,
        routeName: route.route_name,
        transportMode: 'Walk + Transit',
        expectedMinutes: route.duration_minutes + 5,
        distanceKm: route.distance_km,
        safetyScore: route.safety_score,
      });
      Alert.alert(
        'Safe Journey Started',
        `Arrival check-in timer active for ${route.destination}.`,
        [
          {
            text: 'View Check-ins',
            onPress: () => navigation.navigate('Journeys'),
          },
          { text: 'OK' },
        ]
      );
    } catch (err) {
      Alert.alert(
        'Unable to Start Journey',
        err instanceof Error ? err.message : 'Error'
      );
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <SurfaceCard mode={mode}>
        <Text style={[styles.heading, { color: palette.text }]}>
          Plan Safer Urban Route
        </Text>
        <TextInput
          value={origin}
          onChangeText={setOrigin}
          placeholder="Starting Point"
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
        <TextInput
          value={destination}
          onChangeText={setDestination}
          placeholder="Destination"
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
        <ActionButton
          label="Compare Routes"
          fullWidth
          mode={mode}
          onPress={() => loadRoutes(true)}
        />
      </SurfaceCard>

      <SafetyMapCanvas
        routes={routes}
        reports={reports}
        services={services}
        selectedRouteId={selectedId}
        userLat={currentLocation.latitude}
        userLng={currentLocation.longitude}
        height={230}
      />

      <SortFilterBar
        label="Sort Routes"
        options={ROUTE_SORT_OPTIONS}
        selectedKey={sortBy}
        ascending={ascending}
        onSortChanged={onSortChanged}
        mode={mode}
      />

      <View
        style={[
          styles.disclaimerBox,
          {
            backgroundColor: palette.cautionContainer,
            borderColor: palette.caution,
          },
        ]}
      >
        <Text style={[styles.disclaimerText, { color: palette.caution }]}>
          {disclaimer}
        </Text>
      </View>

      {error ? (
        <StateBanner
          kind="error"
          message={error}
          actionLabel="Retry"
          onAction={() => loadRoutes(false)}
          mode={mode}
        />
      ) : null}

      {routes.map((route) => {
        const selected = route.id === selectedId;
        const tone = getSafetyScoreTone(route.safety_score);
        return (
          <Pressable key={route.id} onPress={() => setSelectedId(route.id)}>
            <SurfaceCard
              mode={mode}
              highlightTone={selected ? tone : undefined}
            >
              <View style={styles.routeHeader}>
                <Text style={[styles.routeName, { color: palette.text }]}>
                  {route.route_name}
                </Text>
                <SafetyBadge
                  label={`Safety ${route.safety_score}/100`}
                  tone={tone}
                  mode={mode}
                  compact
                />
              </View>

              <View style={styles.metricsRow}>
                <Text style={[styles.metricText, { color: palette.mutedText }]}>
                  {route.duration_minutes} min • {route.distance_km.toFixed(1)} km
                </Text>
                <Text style={[styles.metricText, { color: palette.mutedText }]}>
                  Lighting {route.lighting_score}% • {route.crowd_activity} activity •{' '}
                  {route.incident_count} incidents
                </Text>
              </View>

              <Text style={[styles.cautionNote, { color: palette.mutedText }]}>
                {route.caution_notes}
              </Text>

              <ActionButton
                label="Start Safe Navigation"
                variant={route.isRecommended ? 'safe' : 'outline'}
                compact
                fullWidth
                mode={mode}
                onPress={() => startJourneyForRoute(route)}
              />
            </SurfaceCard>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 10,
    fontSize: 14,
  },
  disclaimerBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  disclaimerText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  routeName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
  },
  metricsRow: {
    gap: 3,
    marginBottom: 8,
  },
  metricText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  cautionNote: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
});
