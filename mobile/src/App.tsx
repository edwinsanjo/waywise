import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useAppContext } from './context/AppContext';
import { ContactsScreen } from './screens/ContactsScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { EmergencyServicesScreen } from './screens/EmergencyServicesScreen';
import { JourneysScreen } from './screens/JourneysScreen';
import { LiveLocationScreen } from './screens/LiveLocationScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MobilityScreen } from './screens/MobilityScreen';
import { MoreMenuScreen } from './screens/MoreMenuScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { SafeRouteScreen } from './screens/SafeRouteScreen';
import { SosScreen } from './screens/SosScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function PrimaryTabs() {
  const { palette } = useAppContext();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: palette.railBackground },
        headerTintColor: '#ffffff',
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.hairline,
        },
        tabBarActiveTintColor: palette.safe,
        tabBarInactiveTintColor: palette.mutedText,
      }}
    >
      <Tabs.Screen
        name="Home"
        component={DashboardScreen}
        options={{ title: 'SafeRoute' }}
      />
      <Tabs.Screen
        name="Routes"
        component={SafeRouteScreen}
        options={{ title: 'Safe Routes' }}
      />
      <Tabs.Screen
        name="SOS"
        component={SosScreen}
        options={{
          title: 'Emergency SOS',
          tabBarActiveTintColor: palette.sos,
        }}
      />
      <Tabs.Screen
        name="Transit"
        component={MobilityScreen}
        options={{ title: 'Urban Mobility' }}
      />
      <Tabs.Screen
        name="More"
        component={MoreMenuScreen}
        options={{ title: 'Safety Tools' }}
      />
    </Tabs.Navigator>
  );
}

function RootNavigator() {
  const { user, isInitializing, mode, palette } = useAppContext();

  if (isInitializing) {
    return (
      <View
        style={[styles.splash, { backgroundColor: palette.railBackground }]}
      >
        <ActivityIndicator size="large" color={palette.safe} />
        <Text style={styles.splashText}>SafeRoute</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style={mode === 'dark' ? 'light' : 'light'} />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: palette.railBackground },
          headerTintColor: '#ffffff',
        }}
      >
        {!user ? (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={PrimaryTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="LiveLocation"
              component={LiveLocationScreen}
              options={{ title: 'Live Location Sharing' }}
            />
            <Stack.Screen
              name="EmergencyServices"
              component={EmergencyServicesScreen}
              options={{ title: 'Emergency Help Hubs' }}
            />
            <Stack.Screen
              name="Reports"
              component={ReportsScreen}
              options={{ title: 'Community Safety Reports' }}
            />
            <Stack.Screen
              name="Contacts"
              component={ContactsScreen}
              options={{ title: 'Trusted Contacts' }}
            />
            <Stack.Screen
              name="Journeys"
              component={JourneysScreen}
              options={{ title: 'Travel Check-ins' }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ title: 'Safety Alerts' }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: 'Account & Settings' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  splashText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
});
