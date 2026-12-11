import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import {
  DEFAULT_CORRIDOR,
  getPalette,
  SafeRouteApiClient,
  type SafeRouteThemePalette,
  type SafeUser,
  type ThemeMode,
} from '@saferoute/shared';

const TOKEN_KEY = 'saferoute_mobile_token';
const URL_KEY = 'saferoute_mobile_api_url';
const THEME_KEY = 'saferoute_mobile_theme';
const DEFAULT_ANDROID_API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://waywise.crucibles.studio';

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
  label: string;
  isSimulated: boolean;
}

interface AppContextValue {
  user: SafeUser | null;
  isInitializing: boolean;
  apiBaseUrl: string;
  mode: ThemeMode;
  palette: SafeRouteThemePalette;
  api: SafeRouteApiClient;
  currentLocation: GeoCoordinates;
  refreshLocation: () => Promise<GeoCoordinates>;
  updateApiBaseUrl: (url: string) => Promise<void>;
  toggleTheme: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: (payload: {
    idToken?: string;
    accessToken?: string;
    homeArea?: string;
  }) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    homeArea: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<SafeUser | null>>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [apiBaseUrl, setApiBaseUrl] = useState(DEFAULT_ANDROID_API_URL);
  const [isInitializing, setIsInitializing] = useState(true);
  const [mode, setMode] = useState<ThemeMode>('light');
  const [currentLocation, setCurrentLocation] = useState<GeoCoordinates>({
    latitude: DEFAULT_CORRIDOR.latitude,
    longitude: DEFAULT_CORRIDOR.longitude,
    label: DEFAULT_CORRIDOR.label,
    isSimulated: true,
  });

  const tokenRef = React.useRef<string | null>(token);
  tokenRef.current = token;
  const baseUrlRef = React.useRef<string>(apiBaseUrl);
  baseUrlRef.current = apiBaseUrl;

  const api = useMemo(
    () =>
      new SafeRouteApiClient({
        getBaseUrl: () => baseUrlRef.current,
        getToken: () => tokenRef.current,
      }),
    []
  );

  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      try {
        const [savedUrl, savedToken, savedTheme] = await Promise.all([
          AsyncStorage.getItem(URL_KEY),
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(THEME_KEY),
        ]);
        if (savedUrl && mounted) {
          baseUrlRef.current = savedUrl;
          setApiBaseUrl(savedUrl);
        }
        if ((savedTheme === 'dark' || savedTheme === 'light') && mounted) {
          setMode(savedTheme);
        }
        if (savedToken && mounted) {
          tokenRef.current = savedToken;
          setToken(savedToken);
          const profile = await api.fetchProfile(savedToken);
          if (mounted) setUser(profile.user);
        }
      } catch {
        tokenRef.current = null;
        if (mounted) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (mounted) setIsInitializing(false);
      }
    };
    bootstrap();
    return () => {
      mounted = false;
    };
  }, [api]);

  const refreshLocation = useCallback(async (): Promise<GeoCoordinates> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return currentLocation;
      const pos = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('GPS timeout')), 2000)
        ),
      ]);
      const next: GeoCoordinates = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        label: `Live GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
        isSimulated: false,
      };
      setCurrentLocation(next);
      return next;
    } catch {
      return currentLocation;
    }
  }, [currentLocation]);

  const updateApiBaseUrl = useCallback(async (url: string) => {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (!cleaned) return;
    baseUrlRef.current = cleaned;
    setApiBaseUrl(cleaned);
    await AsyncStorage.setItem(URL_KEY, cleaned);
  }, []);

  const toggleTheme = useCallback(async () => {
    const next: ThemeMode = mode === 'light' ? 'dark' : 'light';
    setMode(next);
    await AsyncStorage.setItem(THEME_KEY, next);
  }, [mode]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login(email, password);
      tokenRef.current = res.token;
      setToken(res.token);
      setUser(res.user);
      await AsyncStorage.setItem(TOKEN_KEY, res.token);
    },
    [api]
  );

  const googleLogin = useCallback(
    async (payload: {
      idToken?: string;
      accessToken?: string;
      homeArea?: string;
    }) => {
      const res = await api.googleLogin(payload);
      tokenRef.current = res.token;
      setToken(res.token);
      setUser(res.user);
      await AsyncStorage.setItem(TOKEN_KEY, res.token);
    },
    [api]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      homeArea: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
    }) => {
      const res = await api.register(payload);
      tokenRef.current = res.token;
      setToken(res.token);
      setUser(res.user);
      await AsyncStorage.setItem(TOKEN_KEY, res.token);
    },
    [api]
  );

  const refreshProfile = useCallback(async () => {
    const res = await api.fetchProfile();
    setUser(res.user);
  }, [api]);

  const logout = useCallback(async () => {
    tokenRef.current = null;
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
  }, []);

  const palette = useMemo(() => getPalette(mode), [mode]);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      isInitializing,
      apiBaseUrl,
      mode,
      palette,
      api,
      currentLocation,
      refreshLocation,
      updateApiBaseUrl,
      toggleTheme,
      login,
      googleLogin,
      register,
      refreshProfile,
      setUser,
      logout,
    }),
    [
      user,
      isInitializing,
      apiBaseUrl,
      mode,
      palette,
      api,
      currentLocation,
      refreshLocation,
      updateApiBaseUrl,
      toggleTheme,
      login,
      googleLogin,
      register,
      refreshProfile,
      logout,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
