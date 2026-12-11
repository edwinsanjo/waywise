import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  EMERGENCY_HELPLINES,
  formatRelativeTime,
  getSosStatusTone,
  type SosAlert,
} from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

export function SosScreen() {
  const { api, currentLocation, refreshLocation, user, mode, palette } =
    useAppContext();
  const [alerts, setAlerts] = useState<SosAlert[]>([]);
  const [message, setMessage] = useState(
    'EMERGENCY SOS: Please check on me at my current GPS coordinates.'
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAlerts = useCallback(async () => {
    try {
      setError(null);
      const res = await api.fetchSosAlerts();
      setAlerts(res.alerts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load SOS alerts');
    }
  }, [api]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const activeAlert = alerts.find((a) => a.status === 'active') ?? null;

  const handleTriggerSos = async () => {
    setBusy(true);
    setError(null);
    try {
      const pos = await refreshLocation();
      await api.triggerSos({
        latitude: pos.latitude,
        longitude: pos.longitude,
        address: user?.homeArea || pos.label,
        message: message.trim(),
      });
      await loadAlerts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send SOS');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelFalseAlarm = (alertId: number) => {
    Alert.alert(
      'Confirm False Alarm Cancellation',
      'Confirm that you are safe before cancelling the active SOS alert.',
      [
        { text: 'Keep Active', style: 'cancel' },
        {
          text: 'Confirm Safe & Cancel',
          onPress: async () => {
            await api.cancelSos(alertId, 'False alarm — I am safe');
            await loadAlerts();
          },
        },
      ]
    );
  };

  const dialHelpline = (number: string) => {
    Linking.openURL(`tel:${number}`).catch(() => {
      Alert.alert('Emergency Dial', `Dial ${number} from your phone keypad.`);
    });
  };

  const openSmsFallback = (alert: SosAlert) => {
    const firstPhone = alert.notifiedContacts?.[0]?.phone ?? '';
    const body = encodeURIComponent(
      `${alert.message} GPS: ${alert.latitude.toFixed(4)}, ${alert.longitude.toFixed(4)}`
    );
    Linking.openURL(`sms:${firstPhone}?body=${body}`).catch(() => {
      Alert.alert('SMS Fallback', `Ready to message ${firstPhone}`);
    });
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
          onAction={loadAlerts}
          mode={mode}
        />
      ) : null}

      <SurfaceCard
        mode={mode}
        highlightTone={activeAlert ? 'sos' : undefined}
        padding={18}
      >
        <Text style={[styles.title, { color: palette.sos }]}>
          {activeAlert ? 'SOS Emergency Active' : 'One-Tap Emergency SOS'}
        </Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>
          GPS: {currentLocation.latitude.toFixed(4)},{' '}
          {currentLocation.longitude.toFixed(4)}
        </Text>

        <TextInput
          multiline
          value={message}
          onChangeText={setMessage}
          placeholder="Emergency message for trusted contacts"
          placeholderTextColor={palette.mutedText}
          style={[
            styles.input,
            {
              backgroundColor: palette.surface,
              borderColor: palette.hairline,
              color: palette.text,
            },
          ]}
        />

        {activeAlert ? (
          <View style={styles.actionStack}>
            <ActionButton
              label="Cancel False Alarm (Confirm Safe)"
              variant="outline"
              fullWidth
              mode={mode}
              onPress={() => handleCancelFalseAlarm(activeAlert.id)}
            />
            <ActionButton
              label="Open SMS Fallback"
              variant="primary"
              fullWidth
              mode={mode}
              onPress={() => openSmsFallback(activeAlert)}
            />
          </View>
        ) : (
          <ActionButton
            label={busy ? 'SENDING SOS…' : 'TRIGGER SOS ALERT NOW'}
            variant="sos"
            fullWidth
            disabled={busy}
            mode={mode}
            onPress={handleTriggerSos}
          />
        )}
      </SurfaceCard>

      <SurfaceCard mode={mode}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Emergency Helplines
        </Text>
        <View style={styles.helplineGrid}>
          {EMERGENCY_HELPLINES.map((h) => (
            <View key={h.number} style={styles.helplineItem}>
              <ActionButton
                label={`${h.label} (${h.number})`}
                variant="outline"
                compact
                fullWidth
                mode={mode}
                onPress={() => dialHelpline(h.number)}
              />
            </View>
          ))}
        </View>
      </SurfaceCard>

      <SurfaceCard mode={mode}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          SOS Alert History
        </Text>
        {alerts.length === 0 ? (
          <StateBanner
            kind="empty"
            message="No SOS alerts triggered yet."
            mode={mode}
          />
        ) : (
          <View style={styles.historyList}>
            {alerts.map((a) => (
              <View
                key={a.id}
                style={[styles.historyRow, { borderColor: palette.hairline }]}
              >
                <View style={styles.historyMain}>
                  <Text style={[styles.historyTitle, { color: palette.text }]}>
                    {a.address}
                  </Text>
                  <Text style={[styles.historySub, { color: palette.mutedText }]}>
                    {a.message} • {formatRelativeTime(a.triggered_at)}
                  </Text>
                </View>
                <SafetyBadge
                  label={a.status.toUpperCase()}
                  tone={getSosStatusTone(a.status)}
                  mode={mode}
                  compact
                />
              </View>
            ))}
          </View>
        )}
      </SurfaceCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    marginBottom: 12,
  },
  input: {
    minHeight: 72,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
    textAlignVertical: 'top',
  },
  actionStack: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  helplineGrid: {
    gap: 8,
  },
  helplineItem: {
    width: '100%',
  },
  historyList: {
    gap: 10,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  historyMain: {
    flex: 1,
    gap: 2,
  },
  historyTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  historySub: {
    fontSize: 12,
  },
});
