export type EventCategory = 'interview' | 'meeting' | 'reminder' | 'other';

export interface CategoryConfig {
  label: string;
  color: string;
  bgColor: string;
  emoji: string;
}

export const CATEGORIES: Record<EventCategory, CategoryConfig> = {
  interview: { label: 'Interview', color: '#2563EB', bgColor: '#DBEAFE', emoji: '💼' },
  meeting: { label: 'Meeting', color: '#059669', bgColor: '#D1FAE5', emoji: '🤝' },
  reminder: { label: 'Reminder', color: '#D97706', bgColor: '#FEF3C7', emoji: '🔔' },
  other: { label: 'Other', color: '#7C3AED', bgColor: '#EDE9FE', emoji: '📌' },
};

export interface ReminderEvent {
  id: string;
  title: string;
  company: string;
  dateTime: string; // ISO string
  reminderMinutes: number;
  meetingLink: string;
  notes: string;
  notificationId?: string;
  category: EventCategory;
  done?: boolean;
}

export type ReminderOption = {
  label: string;
  minutes: number;
};

export const REMINDER_OPTIONS: ReminderOption[] = [
  { label: '10 minutes before', minutes: 10 },
  { label: '30 minutes before', minutes: 30 },
  { label: '1 hour before', minutes: 60 },
  { label: '2 hours before', minutes: 120 },
  { label: '1 day before', minutes: 1440 },
];

export const SNOOZE_OPTIONS: ReminderOption[] = [
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
];

export function getCategoryConfig(category: EventCategory): CategoryConfig {
  return CATEGORIES[category] ?? CATEGORIES.other;
}

export function getReminderLabel(minutes: number): string {
  return (
    REMINDER_OPTIONS.find((o) => o.minutes === minutes)?.label ??
    `${minutes} min before`
  );
}
