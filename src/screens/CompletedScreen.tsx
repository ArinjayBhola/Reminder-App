import React, { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEvents } from '../hooks/useEvents';
import { EventCard } from '../components/EventCard';
import { EmptyState } from '../components/EmptyState';
import { ReminderEvent } from '../types/event';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function CompletedScreen() {
  const { events, refresh, deleteEvent } = useEvents();
  const navigation = useNavigation<Nav>();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const doneEvents = events.filter((e) => e.done);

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
    <View style={styles.container}>
      {doneEvents.length === 0 ? (
        <EmptyState
          title="No completed events"
          subtitle="Swipe right on an event or tap Mark Done to see it here"
        />
      ) : (
        <FlatList
          data={doneEvents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <EventCard
              event={item}
              onPress={handlePress}
              onDelete={confirmDelete}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  list: {
    padding: 20,
    paddingBottom: 40,
  },
});
