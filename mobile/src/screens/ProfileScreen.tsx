import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ActionButton, SafetyBadge, SurfaceCard } from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

export function ProfileScreen() {
  const {
    user,
    api,
    setUser,
    apiBaseUrl,
    updateApiBaseUrl,
    mode,
    palette,
    toggleTheme,
    logout,
  } = useAppContext();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [homeArea, setHomeArea] = useState(user?.homeArea ?? '');
  const [note, setNote] = useState(user?.emergencyNote ?? '');
  const [verifyCode, setVerifyCode] = useState('123456');
  const [serverUrl, setServerUrl] = useState(apiBaseUrl);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const saveProfile = async () => {
    setBusy(true);
    try {
      const res = await api.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        homeArea: homeArea.trim(),
        emergencyNote: note.trim(),
      });
      setUser(res.user);
      Alert.alert('Saved', 'Your safety profile has been updated.');
    } finally {
      setBusy(false);
    }
  };

  const verify = async (channel: 'email' | 'phone') => {
    const res = await api.verifyContact(channel, verifyCode.trim());
    setUser(res.user);
    Alert.alert('Verified', `${channel.toUpperCase()} verified.`);
  };

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <SurfaceCard mode={mode}>
        <Text style={[styles.name, { color: palette.text }]}>{user.name}</Text>
        <Text style={[styles.sub, { color: palette.mutedText }]}>
          {user.email} • {user.role.toUpperCase()}
        </Text>
        <View style={styles.badgeRow}>
          <SafetyBadge
            label={user.emailVerified ? 'Email Verified' : 'Email Unverified'}
            tone={user.emailVerified ? 'safe' : 'caution'}
            mode={mode}
            compact
          />
          <SafetyBadge
            label={user.phoneVerified ? 'Phone Verified' : 'Phone Unverified'}
            tone={user.phoneVerified ? 'safe' : 'caution'}
            mode={mode}
            compact
          />
        </View>
        {!user.emailVerified || !user.phoneVerified ? (
          <View style={styles.verifyRow}>
            <TextInput
              value={verifyCode}
              onChangeText={setVerifyCode}
              placeholder="Code (demo: 123456)"
              placeholderTextColor={palette.mutedText}
              style={[
                styles.input,
                {
                  flex: 1,
                  marginBottom: 0,
                  backgroundColor: palette.subtleSurface,
                  borderColor: palette.hairline,
                  color: palette.text,
                },
              ]}
            />
            {!user.emailVerified ? (
              <ActionButton
                label="Verify Email"
                compact
                mode={mode}
                onPress={() => verify('email')}
              />
            ) : null}
            {!user.phoneVerified ? (
              <ActionButton
                label="Verify Phone"
                compact
                mode={mode}
                onPress={() => verify('phone')}
              />
            ) : null}
          </View>
        ) : null}
      </SurfaceCard>

      <SurfaceCard mode={mode}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Emergency Profile & Transit Corridor
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Full Name"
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
          value={phone}
          onChangeText={setPhone}
          placeholder="Phone Number"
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
          value={homeArea}
          onChangeText={setHomeArea}
          placeholder="Primary Transit Area"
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
          value={note}
          onChangeText={setNote}
          placeholder="Emergency Medical / Safety Note"
          placeholderTextColor={palette.mutedText}
          multiline
          style={[
            styles.textArea,
            {
              backgroundColor: palette.subtleSurface,
              borderColor: palette.hairline,
              color: palette.text,
            },
          ]}
        />
        <ActionButton
          label={busy ? 'Saving…' : 'Save Changes'}
          fullWidth
          disabled={busy}
          mode={mode}
          onPress={saveProfile}
        />
      </SurfaceCard>

      <SurfaceCard mode={mode}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Appearance & Backend Endpoint
        </Text>
        <View style={styles.themeRow}>
          <ActionButton
            label={
              mode === 'dark'
                ? 'Switch to Daylight Atlas Theme'
                : 'Switch to Night Commute Theme'
            }
            variant="outline"
            fullWidth
            mode={mode}
            onPress={toggleTheme}
          />
        </View>
        <TextInput
          value={serverUrl}
          onChangeText={setServerUrl}
          autoCapitalize="none"
          placeholder="Backend URL"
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
          label="Update Backend URL"
          variant="outline"
          compact
          mode={mode}
          onPress={async () => {
            await updateApiBaseUrl(serverUrl);
            Alert.alert('Updated', `Backend URL set to ${serverUrl}`);
          }}
        />
      </SurfaceCard>

      <ActionButton
        label="Sign Out"
        variant="sos"
        fullWidth
        mode={mode}
        onPress={logout}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  verifyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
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
  textArea: {
    minHeight: 70,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  themeRow: {
    marginBottom: 12,
  },
});
