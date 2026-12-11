import React, { useEffect, useRef, useState } from 'react';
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
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { DEFAULT_CORRIDOR } from '@saferoute/shared';
import { ActionButton, SafetyBadge, StateBanner, SurfaceCard } from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
  '967776029583-1rpefavt9leh1v8iurvrtfmr4m2tth6r.apps.googleusercontent.com';

export function LoginScreen() {
  const {
    login,
    googleLogin,
    register,
    api,
    apiBaseUrl,
    updateApiBaseUrl,
    mode,
    palette,
  } = useAppContext();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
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
  const [googleBusy, setGoogleBusy] = useState(false);
  const handledGoogleTokenRef = useRef<string | null>(null);

  const [googleRequest, googleResponse, promptGoogleAsync] = Google.useAuthRequest({
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    selectAccount: true,
  });

  useEffect(() => {
    if (!googleResponse) return;

    if (googleResponse.type === 'cancel' || googleResponse.type === 'dismiss') {
      setGoogleBusy(false);
      return;
    }

    if (googleResponse.type === 'error') {
      setGoogleBusy(false);
      setError(googleResponse.error?.message || 'Google authentication failed.');
      return;
    }

    if (googleResponse.type === 'success') {
      const idToken =
        googleResponse.authentication?.idToken || googleResponse.params?.id_token || '';
      const accessToken =
        googleResponse.authentication?.accessToken ||
        googleResponse.params?.access_token ||
        '';
      const tokenKey = idToken || accessToken;
      if (!tokenKey || handledGoogleTokenRef.current === tokenKey) {
        return;
      }

      handledGoogleTokenRef.current = tokenKey;
      setGoogleBusy(true);
      setError(null);
      googleLogin({
        idToken: idToken || undefined,
        accessToken: accessToken || undefined,
        homeArea: homeArea.trim() || DEFAULT_CORRIDOR.label,
      })
        .catch((err) => {
          handledGoogleTokenRef.current = null;
          setError(err instanceof Error ? err.message : 'Google authentication failed.');
        })
        .finally(() => {
          setGoogleBusy(false);
        });
    }
  }, [googleResponse, googleLogin, homeArea]);

  const handleGooglePress = async () => {
    setError(null);
    setGoogleBusy(true);
    try {
      const result = await promptGoogleAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') {
        setGoogleBusy(false);
      }
    } catch (err) {
      setGoogleBusy(false);
      setError(err instanceof Error ? err.message : 'Could not start Google sign-in.');
    }
  };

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
            disabled={busy || googleBusy}
            fullWidth
            mode={mode}
          />

          <View style={styles.oauthDivider}>
            <View style={[styles.dividerLine, { backgroundColor: palette.hairline }]} />
            <Text style={[styles.dividerLabel, { color: palette.mutedText }]}>OR</Text>
            <View style={[styles.dividerLine, { backgroundColor: palette.hairline }]} />
          </View>

          <ActionButton
            label={googleBusy ? 'Connecting to Google…' : 'Continue with Google'}
            onPress={handleGooglePress}
            variant="outline"
            disabled={!googleRequest || busy || googleBusy}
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
  oauthDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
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
