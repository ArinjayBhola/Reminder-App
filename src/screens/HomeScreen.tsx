import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEvents } from '../hooks/useEvents';
import { EventCard } from '../components/EventCard';
import { StatsDashboard } from '../components/StatsDashboard';
import { EmptyState } from '../components/EmptyState';
import { isToday, isFutureEvent } from '../utils/date';
import { ReminderEvent } from '../types/event';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const QUICK_ADD = [
  { label: '💼 Interview', preset: 'interview' },
  { label: '🤝 Meeting', preset: 'meeting' },
  { label: '🔔 Reminder', preset: 'reminder' },
] as const;

export function HomeScreen() {
  const { events, loading, refresh, deleteEvent, markDone } = useEvents();
  const navigation = useNavigation<Nav>();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const { todayEvents, upcomingEvents, nextEvent, sections } = useMemo(() => {
    const active = events.filter((e) => !e.done);
    const today = active.filter((e) => isToday(e.dateTime));
    const upcoming = active.filter(
      (e) => isFutureEvent(e.dateTime) && !isToday(e.dateTime)
    );
    const next = today.find((e) => isFutureEvent(e.dateTime)) ?? upcoming[0] ?? null;
    const secs = [
      ...(today.length > 0 ? [{ title: "Today's Events", data: today }] : []),
      ...(upcoming.length > 0
        ? [{ title: 'Upcoming', data: upcoming.slice(0, 5) }]
        : []),
    ];
    return { todayEvents: today, upcomingEvents: upcoming, nextEvent: next, sections: secs };
  }, [events]);

  const handlePress = (event: ReminderEvent) => {
    navigation.navigate('EventDetails', { eventId: event.id });
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete Event', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteEvent(id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Reminders</Text>
            <Text style={styles.subtitle}>
              {todayEvents.length > 0
                ? `${todayEvents.length} event${todayEvents.length > 1 ? 's' : ''} today`
                : 'No events today'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddEvent', {})}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickRow}>
          {QUICK_ADD.map((item) => (
            <TouchableOpacity
              key={item.preset}
              style={styles.quickChip}
              onPress={() =>
                navigation.navigate('AddEvent', { preset: item.preset })
              }
              activeOpacity={0.7}
            >
              <Text style={styles.quickChipText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <StatsDashboard events={events} />
      </View>

      {sections.length === 0 ? (
        <EmptyState
          title="No upcoming events"
          subtitle="Use the quick buttons above or tap + New to get started"
        />
      ) : (
        <FlatList
          data={sections}
          keyExtractor={(item) => item.title}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refresh} />
          }
          contentContainerStyle={styles.list}
          renderItem={({ item: section }) => (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {section.data.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isNext={event.id === nextEvent?.id}
                  onPress={handlePress}
                  onDelete={confirmDelete}
                  onMarkDone={markDone}
                />
              ))}
            </View>
          )}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddEvent', {})}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  addBtn: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  quickChip: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabText: {
    fontSize: 28,
    color: '#fff',
    lineHeight: 30,
  },
});
