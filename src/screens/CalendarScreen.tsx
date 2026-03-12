import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEvents } from '../hooks/useEvents';
import { EventCard } from '../components/EventCard';
import { toDateKey } from '../utils/date';
import { ReminderEvent, getCategoryConfig } from '../types/event';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function CalendarScreen() {
  const { events, refresh, deleteEvent, markDone } = useEvents();
  const navigation = useNavigation<Nav>();
  const [selectedDate, setSelectedDate] = useState<string>('');

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};
    events.forEach((e) => {
      const key = toDateKey(e.dateTime);
      const cat = getCategoryConfig(e.category);
      if (!marks[key]) {
        marks[key] = { dots: [] };
      }
      const alreadyHasColor = marks[key].dots.some(
        (d: any) => d.color === cat.color
      );
      if (!alreadyHasColor) {
        marks[key].dots.push({ key: e.category, color: cat.color });
      }
    });
    if (selectedDate) {
      marks[selectedDate] = {
        ...marks[selectedDate],
        dots: marks[selectedDate]?.dots ?? [],
        selected: true,
        selectedColor: '#4F46E5',
      };
    }
    return marks;
  }, [events, selectedDate]);

  const filteredEvents = useMemo(() => {
    if (!selectedDate) return [];
    return events.filter((e) => toDateKey(e.dateTime) === selectedDate);
  }, [events, selectedDate]);

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  const handleEventPress = (event: ReminderEvent) => {
    navigation.navigate('EventDetails', { eventId: event.id });
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Event', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteEvent(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={handleDayPress}
        markedDates={markedDates}
        markingType="multi-dot"
        theme={{
          todayTextColor: '#4F46E5',
          arrowColor: '#4F46E5',
          selectedDayBackgroundColor: '#4F46E5',
          textDayFontSize: 14,
          textMonthFontSize: 16,
          textMonthFontWeight: '600' as const,
        }}
        style={styles.calendar}
      />

      {selectedDate ? (
        filteredEvents.length > 0 ? (
          <FlatList
            data={filteredEvents}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <EventCard
                event={item}
                onPress={handleEventPress}
                onDelete={handleDelete}
                onMarkDone={markDone}
              />
            )}
          />
        ) : (
          <View style={styles.noEvents}>
            <Text style={styles.noEventsText}>No events on this day</Text>
          </View>
        )
      ) : (
        <View style={styles.noEvents}>
          <Text style={styles.noEventsText}>Select a date to see events</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  calendar: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  list: {
    padding: 20,
  },
  noEvents: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noEventsText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
