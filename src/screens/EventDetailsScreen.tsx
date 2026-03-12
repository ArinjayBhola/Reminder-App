import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  RouteProp,
  useFocusEffect,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StorageService } from '../services/storage';
import { useEvents } from '../hooks/useEvents';
import {
  ReminderEvent,
  SNOOZE_OPTIONS,
  getCategoryConfig,
  getReminderLabel,
} from '../types/event';
import { formatDate, formatTime, isFutureEvent } from '../utils/date';
import { RootStackParamList } from '../navigation/types';

type RouteProps = RouteProp<RootStackParamList, 'EventDetails'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

export function EventDetailsScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<Nav>();
  const { deleteEvent, snoozeEvent, markDone } = useEvents();
  const [event, setEvent] = useState<ReminderEvent | null>(null);
  const [showSnooze, setShowSnooze] = useState(false);

  useFocusEffect(
    useCallback(() => {
      StorageService.getEventById(route.params.eventId).then((e) => {
        setEvent(e ?? null);
      });
    }, [route.params.eventId])
  );

  if (!event) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Event not found</Text>
      </View>
    );
  }

  const isPast = !isFutureEvent(event.dateTime);
  const cat = getCategoryConfig(event.category);
  const reminderLabel = getReminderLabel(event.reminderMinutes);

  const handleDelete = () => {
    Alert.alert('Delete Event', 'Are you sure you want to delete this event?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEvent(event.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const handleSnooze = async (minutes: number) => {
    await snoozeEvent(event.id, minutes);
    setShowSnooze(false);
    Alert.alert('Snoozed', `You'll be reminded in ${minutes} minutes`);
  };

  const handleMarkDone = async () => {
    await markDone(event.id);
    navigation.goBack();
  };

  const openLink = () => {
    if (event.meetingLink) {
      Linking.openURL(event.meetingLink).catch(() =>
        Alert.alert('Error', 'Could not open the meeting link')
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {isPast && !event.done && (
        <View style={styles.pastBanner}>
          <Text style={styles.pastBannerText}>This event has passed</Text>
        </View>
      )}

      {event.done && (
        <View style={styles.doneBanner}>
          <Text style={styles.doneBannerText}>Completed</Text>
        </View>
      )}

      <View style={[styles.categoryTag, { backgroundColor: cat.bgColor }]}>
        <Text style={[styles.categoryTagText, { color: cat.color }]}>
          {cat.emoji} {cat.label}
        </Text>
      </View>

      <Text style={[styles.title, event.done && styles.doneTitle]}>
        {event.title}
      </Text>
      {event.company ? (
        <Text style={styles.company}>{event.company}</Text>
      ) : null}

      <View style={styles.infoCard}>
        <InfoRow label="Date" value={formatDate(event.dateTime)} />
        <InfoRow label="Time" value={formatTime(event.dateTime)} />
        <InfoRow label="Reminder" value={reminderLabel} />
        <InfoRow label="Category" value={cat.label} />
      </View>

      {event.meetingLink ? (
        <TouchableOpacity style={styles.linkBtn} onPress={openLink}>
          <Text style={styles.linkBtnText}>Open Meeting Link</Text>
        </TouchableOpacity>
      ) : null}

      {event.notes ? (
        <View style={styles.notesCard}>
          <Text style={styles.notesLabel}>Notes</Text>
          <Text style={styles.notesText}>{event.notes}</Text>
        </View>
      ) : null}

      {/* Snooze Section */}
      {!event.done && (
        <View style={styles.snoozeSection}>
          <TouchableOpacity
            style={styles.snoozeToggle}
            onPress={() => setShowSnooze(!showSnooze)}
          >
            <Text style={styles.snoozeToggleText}>
              {showSnooze ? 'Hide Snooze Options' : 'Snooze Reminder'}
            </Text>
          </TouchableOpacity>
          {showSnooze && (
            <View style={styles.snoozeRow}>
              {SNOOZE_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.minutes}
                  style={styles.snoozeChip}
                  onPress={() => handleSnooze(opt.minutes)}
                >
                  <Text style={styles.snoozeChipText}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}

      <View style={styles.actions}>
        {!event.done && (
          <TouchableOpacity style={styles.doneBtn} onPress={handleMarkDone}>
            <Text style={styles.doneBtnText}>Mark Done</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() =>
            navigation.navigate('AddEvent', { eventId: event.id })
          }
        >
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFound: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  pastBanner: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  pastBannerText: {
    color: '#92400E',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  doneBanner: {
    backgroundColor: '#D1FAE5',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  doneBannerText: {
    color: '#059669',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  categoryTagText: {
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  doneTitle: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  company: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  linkBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  linkBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  notesCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  notesLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  snoozeSection: {
    marginTop: 20,
  },
  snoozeToggle: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  snoozeToggleText: {
    color: '#D97706',
    fontSize: 15,
    fontWeight: '600',
  },
  snoozeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  snoozeChip: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D97706',
  },
  snoozeChipText: {
    color: '#D97706',
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 28,
  },
  doneBtn: {
    flex: 1,
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneBtnText: {
    color: '#059669',
    fontSize: 15,
    fontWeight: '600',
  },
  editBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4F46E5',
  },
  editBtnText: {
    color: '#4F46E5',
    fontSize: 15,
    fontWeight: '600',
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteBtnText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '600',
  },
});
