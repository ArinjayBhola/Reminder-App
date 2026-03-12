import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useEvents } from '../hooks/useEvents';
import { StorageService } from '../services/storage';
import {
  ReminderEvent,
  REMINDER_OPTIONS,
  EventCategory,
  CATEGORIES,
} from '../types/event';
import { generateId } from '../utils/date';
import { RootStackParamList } from '../navigation/types';

type RouteProps = RouteProp<RootStackParamList, 'AddEvent'>;

export function AddEventScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProps>();
  const { saveEvent } = useEvents();
  const editId = route.params?.eventId;
  const preset = route.params?.preset;

  const presetDefaults: Partial<Record<
    EventCategory,
    { title: string; reminderMinutes: number; category: EventCategory }
  >> = {
    interview: { title: 'Interview - ', reminderMinutes: 30, category: 'interview' },
    meeting: { title: 'Meeting - ', reminderMinutes: 10, category: 'meeting' },
    reminder: { title: '', reminderMinutes: 10, category: 'reminder' },
  };

  const defaults = preset ? presetDefaults[preset as EventCategory] : undefined;

  const [title, setTitle] = useState(defaults?.title ?? '');
  const [company, setCompany] = useState('');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return d;
  });
  const [reminderMinutes, setReminderMinutes] = useState(
    defaults?.reminderMinutes ?? 30
  );
  const [meetingLink, setMeetingLink] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<EventCategory>(
    defaults?.category ?? 'other'
  );
  const [activePicker, setActivePicker] = useState<'none' | 'date' | 'time'>('none');

  useEffect(() => {
    if (editId) {
      StorageService.getEventById(editId).then((event) => {
        if (event) {
          setTitle(event.title);
          setCompany(event.company);
          setDate(new Date(event.dateTime));
          setReminderMinutes(event.reminderMinutes);
          setMeetingLink(event.meetingLink);
          setNotes(event.notes);
          setCategory(event.category ?? 'other');
        }
      });
    }
  }, [editId]);

  const handleDateChange = (_: DateTimePickerEvent, selected?: Date) => {
    const currentPicker = activePicker;
    if (Platform.OS === 'android') {
      setActivePicker('none');
    }
    if (selected) {
      if (currentPicker === 'date') {
        const newDate = new Date(date);
        newDate.setFullYear(
          selected.getFullYear(),
          selected.getMonth(),
          selected.getDate()
        );
        setDate(newDate);
        if (Platform.OS === 'android') {
          setTimeout(() => setActivePicker('time'), 100);
        }
      } else {
        const newDate = new Date(date);
        newDate.setHours(selected.getHours(), selected.getMinutes());
        setDate(newDate);
      }
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title');
      return;
    }

    const event: ReminderEvent = {
      id: editId || generateId(),
      title: title.trim(),
      company: company.trim(),
      dateTime: date.toISOString(),
      reminderMinutes,
      meetingLink: meetingLink.trim(),
      notes: notes.trim(),
      category,
    };

    if (editId) {
      const existing = await StorageService.getEventById(editId);
      if (existing?.notificationId) {
        event.notificationId = existing.notificationId;
      }
    }

    await saveEvent(event);
    navigation.goBack();
  };

  const openDatePicker = () => setActivePicker('date');
  const openTimePicker = () => setActivePicker('time');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryRow}>
        {(Object.entries(CATEGORIES) as [EventCategory, (typeof CATEGORIES)[EventCategory]][]).map(
          ([key, config]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.categoryChip,
                category === key && {
                  backgroundColor: config.bgColor,
                  borderColor: config.color,
                },
              ]}
              onPress={() => setCategory(key)}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  category === key && { color: config.color },
                ]}
              >
                {config.emoji} {config.label}
              </Text>
            </TouchableOpacity>
          )
        )}
      </View>

      <Text style={styles.label}>Title *</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="e.g., Frontend Interview"
        placeholderTextColor="#9CA3AF"
      />

      <Text style={styles.label}>Company</Text>
      <TextInput
        style={styles.input}
        value={company}
        onChangeText={setCompany}
        placeholder="e.g., Google"
        placeholderTextColor="#9CA3AF"
      />

      <Text style={styles.label}>Date & Time</Text>
      <View style={styles.dateRow}>
        <TouchableOpacity style={styles.dateBtn} onPress={openDatePicker}>
          <Text style={styles.dateBtnText}>
            {date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dateBtn} onPress={openTimePicker}>
          <Text style={styles.dateBtnText}>
            {date.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </TouchableOpacity>
      </View>

      {activePicker !== 'none' && (
        <DateTimePicker
          value={date}
          mode={activePicker}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      <Text style={styles.label}>Remind me</Text>
      <View style={styles.optionsRow}>
        {REMINDER_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.minutes}
            style={[
              styles.optionChip,
              reminderMinutes === opt.minutes && styles.optionChipActive,
            ]}
            onPress={() => setReminderMinutes(opt.minutes)}
          >
            <Text
              style={[
                styles.optionText,
                reminderMinutes === opt.minutes && styles.optionTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Meeting Link</Text>
      <TextInput
        style={styles.input}
        value={meetingLink}
        onChangeText={setMeetingLink}
        placeholder="https://meet.google.com/..."
        placeholderTextColor="#9CA3AF"
        autoCapitalize="none"
        keyboardType="url"
      />

      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Any preparation notes..."
        placeholderTextColor="#9CA3AF"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>
          {editId ? 'Update Event' : 'Save Event'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textArea: {
    minHeight: 100,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  dateBtnText: {
    fontSize: 15,
    color: '#4F46E5',
    fontWeight: '500',
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionChipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  optionText: {
    fontSize: 13,
    color: '#6B7280',
  },
  optionTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
