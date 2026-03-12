import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReminderEvent } from '../types/event';

const EVENTS_KEY = 'reminder_events';

export const StorageService = {
  async getEvents(): Promise<ReminderEvent[]> {
    const data = await AsyncStorage.getItem(EVENTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveEvent(event: ReminderEvent): Promise<void> {
    const events = await this.getEvents();
    const index = events.findIndex((e) => e.id === event.id);
    if (index >= 0) {
      events[index] = event;
    } else {
      events.push(event);
    }
    await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  },

  async deleteEvent(id: string): Promise<void> {
    const events = await this.getEvents();
    const filtered = events.filter((e) => e.id !== id);
    await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(filtered));
  },

  async getEventById(id: string): Promise<ReminderEvent | undefined> {
    const events = await this.getEvents();
    return events.find((e) => e.id === id);
  },
};
