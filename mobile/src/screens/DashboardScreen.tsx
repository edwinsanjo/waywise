import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  formatRelativeTime,
  getJourneyStatusTone,
  getSeverityTone,
  type DashboardSnapshot,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  SafetyMapCanvas,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

export function DashboardScreen({ navigation }: { navigation: any }) {
  const { api, currentLocation, refreshLocation, mode, palette } =
    useAppContext();
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [snap] = await Promise.all([api.fetchDashboard(), refreshLocation()]);
      setSnapshot(snap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach SafeRoute API');
    } finally {
      setLoading(false);
    }
  }, [api, refreshLocation]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (error && !snapshot) {
    return (
      <View style={[styles.centerPad, { backgroundColor: palette.canvas }]}>
        <StateBanner
          kind="error"
          title="Connection Error"
          message={error}
          actionLabel="Retry"
          onAction={loadDashboard}
          mode={mode}
        />
      </View>
    );
  }

  const firstName = snapshot?.user.name.split(' ')[0] ?? 'Commuter';

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadDashboard} />
      }
    >
      {/* Safety Command Header */}
      <View style={[styles.commandCard, { backgroundColor: palette.railBackground }]}>
        <Text style={styles.greeting}>Good transit, {firstName}</Text>
        <Text style={styles.locationText}>
          {snapshot?.user.homeArea ?? currentLocation.label} •{' '}
          {currentLocation.label}
        </Text>

        <View style={styles.pillRow}>
          <Pressable
            onPress={() => navigation.navigate('LiveLocation')}
            style={[
              styles.statusPill,
              {
                backgroundColor: snapshot?.activeShare
                  ? '#0d9488'
                  : 'rgba(255,255,255,0.12)',
              },
            ]}
          >
            <Text style={styles.statusPillText}>
              {snapshot?.activeShare
                ? `Live Share ${snapshot.activeShare.progress_percent}%`
                : 'Live Share Off'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Journeys')}
            style={[
              styles.statusPill,
              {
                backgroundColor: snapshot?.activeJourney
                  ? '#d97706'
                  : 'rgba(255,255,255,0.12)',
              },
            ]}
          >
            <Text style={styles.statusPillText}>
              {snapshot?.activeJourney
                ? `Check-in: ${snapshot.activeJourney.destination}`
                : 'No Active Check-in'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Notifications')}
            style={[
              styles.statusPill,
              {
                backgroundColor:
                  (snapshot?.unreadNotifications ?? 0) > 0
                    ? '#1d4ed8'
                    : 'rgba(255,255,255,0.12)',
              },
            ]}
          >
            <Text style={styles.statusPillText}>
              {snapshot?.unreadNotifications ?? 0} Unread Alerts
            </Text>
          </Pressable>
        </View>

        <View style={styles.sosWrap}>
          <ActionButton
            label={
              snapshot?.activeSos
                ? 'SOS ACTIVE — OPEN EMERGENCY CONTROLS'
                : 'ONE-TAP EMERGENCY SOS'
            }
            variant="sos"
            fullWidth
            mode={mode}
            onPress={() => navigation.navigate('SOS')}
          />
        </View>
      </View>

      {/* Quick Modules */}
      <View style={styles.quickGrid}>
        {[
          { label: 'Safe Routes', route: 'Routes' },
          { label: 'Live Share', route: 'LiveLocation' },
          { label: 'Help Hubs', route: 'EmergencyServices' },
          { label: 'Report Hazard', route: 'Reports' },
          { label: 'Contacts', route: 'Contacts' },
          { label: 'Check-ins', route: 'Journeys' },
        ].map((item) => (
          <Pressable
            key={item.route}
            onPress={() => navigation.navigate(item.route)}
            style={[
              styles.quickTile,
              {
                backgroundColor: palette.surface,
                borderColor: palette.hairline,
              },
            ]}
          >
            <Text style={[styles.quickLabel, { color: palette.text }]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Shared Cartographic Map */}
      <SafetyMapCanvas
        reports={snapshot?.verifiedAlerts ?? []}
        services={snapshot?.nearbyServices ?? []}
        userLat={currentLocation.latitude}
        userLng={currentLocation.longitude}
        height={220}
      />

      {/* Nearby Help Hubs */}
      <SurfaceCard mode={mode}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Nearest Help Hubs
          </Text>
          <Pressable onPress={() => navigation.navigate('EmergencyServices')}>
            <Text style={[styles.link, { color: palette.safe }]}>See All →</Text>
          </Pressable>
        </View>
        <View style={styles.listGap}>
          {(snapshot?.nearbyServices ?? []).map((svc) => (
            <View
              key={svc.id}
              style={[styles.rowItem, { borderColor: palette.hairline }]}
            >
              <View style={styles.rowMain}>
                <Text style={[styles.itemTitle, { color: palette.text }]}>
                  {svc.name}
                </Text>
                <Text style={[styles.itemSub, { color: palette.mutedText }]}>
                  {svc.address} • {svc.distance_km.toFixed(2)} km •{' '}
                  {svc.eta_minutes} min
                </Text>
              </View>
              <SafetyBadge
                label={svc.type.toUpperCase()}
                tone="info"
                mode={mode}
                compact
              />
            </View>
          ))}
        </View>
      </SurfaceCard>

      {/* Verified Community Alerts */}
      <SurfaceCard mode={mode}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Verified Safety Alerts
          </Text>
          <Pressable onPress={() => navigation.navigate('Reports')}>
            <Text style={[styles.link, { color: palette.safe }]}>Reports →</Text>
          </Pressable>
        </View>
        <View style={styles.listGap}>
          {(snapshot?.verifiedAlerts ?? []).map((rep) => (
            <View
              key={rep.id}
              style={[styles.rowItem, { borderColor: palette.hairline }]}
            >
              <View style={styles.rowMain}>
                <Text style={[styles.itemTitle, { color: palette.text }]}>
                  {rep.title}
                </Text>
                <Text style={[styles.itemSub, { color: palette.mutedText }]}>
                  {rep.location_name} • {formatRelativeTime(rep.created_at)}
                </Text>
              </View>
              <SafetyBadge
                label={rep.severity.toUpperCase()}
                tone={getSeverityTone(rep.severity)}
                mode={mode}
                compact
              />
            </View>
          ))}
        </View>
      </SurfaceCard>

      {/* Recent Journeys */}
      <SurfaceCard mode={mode}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Recent Journeys
          </Text>
          <Pressable onPress={() => navigation.navigate('Journeys')}>
            <Text style={[styles.link, { color: palette.safe }]}>History →</Text>
          </Pressable>
        </View>
        <View style={styles.listGap}>
          {(snapshot?.recentJourneys ?? []).map((j) => (
            <View
              key={j.id}
              style={[styles.rowItem, { borderColor: palette.hairline }]}
            >
              <View style={styles.rowMain}>
                <Text style={[styles.itemTitle, { color: palette.text }]}>
                  {j.origin} → {j.destination}
                </Text>
                <Text style={[styles.itemSub, { color: palette.mutedText }]}>
                  {j.route_name} • Score {j.safety_score}/100
                </Text>
              </View>
              <SafetyBadge
                label={j.status.replace('_', ' ').toUpperCase()}
                tone={getJourneyStatusTone(j.status)}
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
  centerPad: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    padding: 16,
    gap: 14,
  },
  commandCard: {
    borderRadius: 18,
    padding: 18,
    gap: 10,
  },
  greeting: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  locationText: {
    color: '#c2d2e4',
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusPillText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  sosWrap: {
    marginTop: 6,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickTile: {
    width: '31.5%',
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  link: {
    fontSize: 12,
    fontWeight: '700',
  },
  listGap: {
    gap: 10,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  rowMain: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  itemSub: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
});
