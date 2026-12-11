import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafetyBadge, SurfaceCard } from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

const MORE_MODULES = [
  {
    route: 'LiveLocation',
    title: 'Live Location Sharing',
    desc: 'Share timed live GPS links & breadcrumbs with trusted contacts',
  },
  {
    route: 'EmergencyServices',
    title: 'Nearby Emergency Services',
    desc: 'Police, 24/7 hospitals, pharmacies & Safe-Haven kiosks',
  },
  {
    route: 'Reports',
    title: 'Community Safety Reports',
    desc: 'Report poor lighting or hazards and confirm nearby reports',
  },
  {
    route: 'Contacts',
    title: 'Trusted Contacts',
    desc: 'Manage Primary SOS & live-location permissions',
  },
  {
    route: 'Journeys',
    title: 'Travel History & Check-ins',
    desc: 'Start arrival timers, confirm safe arrival, or review alerts',
  },
  {
    route: 'Notifications',
    title: 'Notifications & Alerts',
    desc: 'Safety alerts, check-in reminders, and transit updates',
  },
  {
    route: 'Profile',
    title: 'Account, Verification & Theme',
    desc: 'Verify phone/email, edit emergency notes, switch Daylight/Night',
  },
];

export function MoreMenuScreen({ navigation }: { navigation: any }) {
  const { user, mode, palette } = useAppContext();

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <SurfaceCard mode={mode}>
        <View style={styles.profileRow}>
          <View>
            <Text style={[styles.name, { color: palette.text }]}>
              {user?.name ?? 'SafeRoute Commuter'}
            </Text>
            <Text style={[styles.email, { color: palette.mutedText }]}>
              {user?.email} • {user?.homeArea}
            </Text>
          </View>
          <SafetyBadge label="MOBILE COMMUTER" tone="safe" mode={mode} compact />
        </View>
      </SurfaceCard>

      {MORE_MODULES.map((m) => (
        <Pressable key={m.route} onPress={() => navigation.navigate(m.route)}>
          <SurfaceCard mode={mode}>
            <View style={styles.menuRow}>
              <View style={styles.menuMain}>
                <Text style={[styles.menuTitle, { color: palette.text }]}>
                  {m.title}
                </Text>
                <Text style={[styles.menuDesc, { color: palette.mutedText }]}>
                  {m.desc}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: palette.safe }]}>→</Text>
            </View>
          </SurfaceCard>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 10,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
  },
  email: {
    fontSize: 12,
    marginTop: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuMain: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  menuDesc: {
    fontSize: 12,
  },
  chevron: {
    fontSize: 18,
    fontWeight: '800',
  },
});
