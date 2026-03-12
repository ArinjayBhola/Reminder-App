import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { CompletedScreen } from '../screens/CompletedScreen';
import { AddEventScreen } from '../screens/AddEventScreen';
import { EventDetailsScreen } from '../screens/EventDetailsScreen';
import { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Home: '🏠',
    Calendar: '📅',
    Completed: '✅',
  };
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
      {icons[label] || '📋'}
    </Text>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => (
          <TabIcon label={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          borderTopColor: '#E5E7EB',
          paddingBottom: 4,
          height: 56,
        },
        headerStyle: {
          backgroundColor: '#F9FAFB',
        },
        headerShadowVisible: false,
        headerTitleStyle: {
          fontWeight: '600' as const,
          color: '#1F2937',
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ title: 'Calendar' }}
      />
      <Tab.Screen
        name="Completed"
        component={CompletedScreen}
        options={{ title: 'Completed' }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#F9FAFB' },
        headerShadowVisible: false,
        headerTintColor: '#4F46E5',
        headerTitleStyle: {
          fontWeight: '600' as const,
          color: '#1F2937',
        },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddEvent"
        component={AddEventScreen}
        options={({ route }) => ({
          title: route.params?.eventId
            ? 'Edit Event'
            : route.params?.preset
              ? `New ${route.params.preset.charAt(0).toUpperCase() + route.params.preset.slice(1)}`
              : 'New Event',
        })}
      />
      <Stack.Screen
        name="EventDetails"
        component={EventDetailsScreen}
        options={{ title: 'Event Details' }}
      />
    </Stack.Navigator>
  );
}
