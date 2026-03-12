import { useState, useEffect, useCallback } from 'react';
import { ReminderEvent } from '../types/event';
import { StorageService } from '../services/storage';
import { NotificationService } from '../services/notifications';

export function useEvents() {
  const [events, setEvents] = useState<ReminderEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    const data = await StorageService.getEvents();
    data.sort(
      (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
    );
    setEvents(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const saveEvent = useCallback(
    async (event: ReminderEvent) => {
      if (event.notificationId) {
        await NotificationService.cancelNotification(event.notificationId);
      }

      const eventDate = new Date(event.dateTime);
      const reminderDate = new Date(
        eventDate.getTime() - event.reminderMinutes * 60 * 1000
      );
      const notificationId = await NotificationService.scheduleNotification(
        event.title,
        event.company
          ? `${event.company} - in ${event.reminderMinutes} min`
          : `Starting in ${event.reminderMinutes} min`,
        reminderDate
      );

      const updatedEvent = {
        ...event,
        notificationId: notificationId ?? undefined,
      };
      await StorageService.saveEvent(updatedEvent);
      await loadEvents();
    },
    [loadEvents]
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      const event = await StorageService.getEventById(id);
      if (event?.notificationId) {
        await NotificationService.cancelNotification(event.notificationId);
      }
      await StorageService.deleteEvent(id);
      await loadEvents();
    },
    [loadEvents]
  );

  const markDone = useCallback(
    async (id: string) => {
      const event = await StorageService.getEventById(id);
      if (!event) return;
      if (event.notificationId) {
        await NotificationService.cancelNotification(event.notificationId);
      }
      await StorageService.saveEvent({ ...event, done: true, notificationId: undefined });
      await loadEvents();
    },
    [loadEvents]
  );

  const snoozeEvent = useCallback(
    async (id: string, snoozeMinutes: number) => {
      const event = await StorageService.getEventById(id);
      if (!event) return;
      if (event.notificationId) {
        await NotificationService.cancelNotification(event.notificationId);
      }
      const snoozeDate = new Date(Date.now() + snoozeMinutes * 60 * 1000);
      const notificationId = await NotificationService.scheduleNotification(
        event.title,
        event.company
          ? `${event.company} - snoozed reminder`
          : 'Snoozed reminder',
        snoozeDate
      );
      await StorageService.saveEvent({
        ...event,
        notificationId: notificationId ?? undefined,
      });
      await loadEvents();
    },
    [loadEvents]
  );

  return { events, loading, saveEvent, deleteEvent, markDone, snoozeEvent, refresh: loadEvents };
}
