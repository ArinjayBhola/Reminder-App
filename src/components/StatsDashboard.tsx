import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ReminderEvent, EventCategory, getCategoryConfig } from '../types/event';
import { isThisWeek, isFutureEvent } from '../utils/date';

interface Props {
  events: ReminderEvent[];
}

export function StatsDashboard({ events }: Props) {
  const { thisWeekEvents, upcoming, done, categoryCounts } = useMemo(() => {
    const week = events.filter((e) => isThisWeek(e.dateTime));
    const up = events.filter((e) => isFutureEvent(e.dateTime) && !e.done);
    const d = events.filter((e) => e.done).length;

    const counts: Partial<Record<EventCategory, number>> = {};
    week.forEach((e) => {
      counts[e.category] = (counts[e.category] || 0) + 1;
    });

    return { thisWeekEvents: week, upcoming: up, done: d, categoryCounts: counts };
  }, [events]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>This Week</Text>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{upcoming.length}</Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{thisWeekEvents.length}</Text>
          <Text style={styles.statLabel}>This Week</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#059669' }]}>{done}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {Object.keys(categoryCounts).length > 0 && (
        <View style={styles.breakdownRow}>
          {(Object.entries(categoryCounts) as [EventCategory, number][]).map(
            ([cat, count]) => {
              const config = getCategoryConfig(cat);
              return (
                <View
                  key={cat}
                  style={[styles.breakdownChip, { backgroundColor: config.bgColor }]}
                >
                  <Text style={[styles.breakdownText, { color: config.color }]}>
                    {config.emoji} {count} {config.label}
                    {count > 1 ? 's' : ''}
                  </Text>
                </View>
              );
            }
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  heading: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  breakdownRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  breakdownChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  breakdownText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
