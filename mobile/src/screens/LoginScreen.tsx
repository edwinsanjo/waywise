import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { DEFAULT_CORRIDOR } from '@saferoute/shared';
import { ActionButton, SafetyBadge, StateBanner, SurfaceCard } from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

export function LoginScreen() {
  const {
    login,
    register,
    api,
    apiBaseUrl,
    updateApiBaseUrl,
    mode,
    palette,
  } = useAppContext();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('ananya@saferoute.app');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('SafeRoute@123');
  const [homeArea, setHomeArea] = useState<string>(DEFAULT_CORRIDOR.label);
  const [ecName, setEcName] = useState('');
  const [ecPhone, setEcPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [serverModal, setServerModal] = useState(false);
  const [serverInput, setServerInput] = useState(apiBaseUrl);

  const [resetModal, setResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setBusy(true);
    try {
      if (isRegister) {
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          homeArea: homeArea.trim(),
          emergencyContactName: ecName.trim() || undefined,
          emergencyContactPhone: ecPhone.trim() || undefined,
        });
      } else {
        await login(email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: palette.canvas }]}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.hero, { backgroundColor: palette.railBackground }]}>
          <SafetyBadge label="Android Mobile App" tone="safe" mode="dark" compact />
          <Text style={styles.heroTitle}>SafeRoute</Text>
          <Text style={styles.heroSubtitle}>
            Personal Safety & Smart Urban Mobility. Illuminated routes, one-tap
            SOS, and live check-ins.
          </Text>
        </View>

        <SurfaceCard mode={mode} padding={18}>
          <View style={styles.modeSwitch}>
            <Pressable
              onPress={() => setIsRegister(false)}
              style={[
                styles.tabBtn,
                !isRegister && {
                  backgroundColor: palette.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: !isRegister ? palette.onPrimary : palette.mutedText },
                ]}
              >
                Sign In
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setIsRegister(true)}
              style={[
                styles.tabBtn,
                isRegister && {
                  backgroundColor: palette.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: isRegister ? palette.onPrimary : palette.mutedText },
                ]}
              >
                Create Account
              </Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.spacer}>
              <StateBanner kind="error" message={error} mode={mode} />
            </View>
          ) : null}

          {isRegister ? (
            <>
              <TextInput
                placeholder="Full Name"
                placeholderTextColor={palette.mutedText}
                value={name}
                onChangeText={setName}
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
                placeholder="Phone (+91 ...)"
                placeholderTextColor={palette.mutedText}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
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
                placeholder="Home / Primary Transit Area"
                placeholderTextColor={palette.mutedText}
                value={homeArea}
                onChangeText={setHomeArea}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.subtleSurface,
                    borderColor: palette.hairline,
                    color: palette.text,
                  },
                ]}
              />
            </>
          ) : null}

          <TextInput
            placeholder="Email or Phone"
            placeholderTextColor={palette.mutedText}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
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
            placeholder="Password"
            placeholderTextColor={palette.mutedText}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={[
              styles.input,
              {
                backgroundColor: palette.subtleSurface,
                borderColor: palette.hairline,
                color: palette.text,
              },
            ]}
          />

          {isRegister ? (
            <>
              <TextInput
                placeholder="Emergency Contact Name (optional)"
                placeholderTextColor={palette.mutedText}
                value={ecName}
                onChangeText={setEcName}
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
                placeholder="Emergency Contact Phone (optional)"
                placeholderTextColor={palette.mutedText}
                value={ecPhone}
                onChangeText={setEcPhone}
                keyboardType="phone-pad"
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.subtleSurface,
                    borderColor: palette.hairline,
                    color: palette.text,
                  },
                ]}
              />
            </>
          ) : null}

          <ActionButton
            label={
              busy
                ? 'Please wait…'
                : isRegister
                  ? 'Create SafeRoute Account'
                  : 'Sign In'
            }
            onPress={handleSubmit}
            disabled={busy}
            fullWidth
            mode={mode}
          />

          <View style={styles.footerLinks}>
            <Pressable onPress={() => setResetModal(true)}>
              <Text style={[styles.linkText, { color: palette.safe }]}>
                Forgot Password?
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setServerInput(apiBaseUrl);
                setServerModal(true);
              }}
            >
              <Text style={[styles.linkText, { color: palette.mutedText }]}>
                API: {apiBaseUrl}
              </Text>
            </Pressable>
          </View>
        </SurfaceCard>
      </ScrollView>

      {/* Server Config Modal */}
      <Modal visible={serverModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <SurfaceCard mode={mode} padding={20}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>
              Backend API Server URL
            </Text>
            <Text style={[styles.modalSub, { color: palette.mutedText }]}>
              Production uses https://waywise.crucibles.studio. Android Emulator
              local dev uses http://10.0.2.2:3000.
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <ActionButton
                label="Prod Domain"
                variant="outline"
                compact
                mode={mode}
                onPress={() => setServerInput('https://waywise.crucibles.studio')}
              />
              <ActionButton
                label="Local Emulator"
                variant="outline"
                compact
                mode={mode}
                onPress={() => setServerInput('http://10.0.2.2:3000')}
              />
            </View>
            <TextInput
              value={serverInput}
              onChangeText={setServerInput}
              autoCapitalize="none"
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
                onPress={() => setServerModal(false)}
              />
              <ActionButton
                label="Save URL"
                compact
                mode={mode}
                onPress={async () => {
                  await updateApiBaseUrl(serverInput);
                  setServerModal(false);
                }}
              />
            </View>
          </SurfaceCard>
        </View>
      </Modal>

      {/* Password Reset Modal */}
      <Modal visible={resetModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <SurfaceCard mode={mode} padding={20}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>
              Reset Password
            </Text>
            <TextInput
              placeholder="Account Email"
              placeholderTextColor={palette.mutedText}
              value={resetEmail}
              onChangeText={setResetEmail}
              autoCapitalize="none"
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
              label="Send Reset Code"
              variant="outline"
              compact
              mode={mode}
              onPress={async () => {
                try {
                  const res = await api.requestPasswordReset(resetEmail.trim());
                  setResetMsg(`Reset code issued (demo: ${res.demoResetCode})`);
                } catch (e) {
                  setResetMsg(e instanceof Error ? e.message : 'Failed');
                }
              }}
            />
            {resetMsg ? (
              <Text style={[styles.modalSub, { color: palette.safe }]}>
                {resetMsg}
              </Text>
            ) : null}
            <TextInput
              placeholder="6-digit Code"
              placeholderTextColor={palette.mutedText}
              value={resetCode}
              onChangeText={setResetCode}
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
              placeholder="New Password"
              placeholderTextColor={palette.mutedText}
              value={resetPass}
              onChangeText={setResetPass}
              secureTextEntry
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
                label="Close"
                variant="outline"
                compact
                mode={mode}
                onPress={() => setResetModal(false)}
              />
              <ActionButton
                label="Update Password"
                compact
                mode={mode}
                onPress={async () => {
                  try {
                    await api.resetPassword(
                      resetEmail.trim(),
                      resetCode.trim(),
                      resetPass
                    );
                    setResetModal(false);
                  } catch (e) {
                    setResetMsg(e instanceof Error ? e.message : 'Reset failed');
                  }
                }}
              />
            </View>
          </SurfaceCard>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  hero: {
    borderRadius: 18,
    padding: 20,
    gap: 8,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: '#cbd5e1',
    fontSize: 13,
    lineHeight: 19,
  },
  modeSwitch: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontWeight: '700',
    fontSize: 13,
  },
  spacer: {
    marginBottom: 12,
  },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 12,
    fontSize: 14,
  },
  footerLinks: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 17, 28, 0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
  },
  modalSub: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
});
