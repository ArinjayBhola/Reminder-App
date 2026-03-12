import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { ReminderEvent, getCategoryConfig } from '../types/event';
import { formatDate, formatTime, isFutureEvent } from '../utils/date';

interface Props {
  event: ReminderEvent;
  isNext?: boolean;
  onPress: (event: ReminderEvent) => void;
  onDelete?: (id: string) => void;
  onMarkDone?: (id: string) => void;
}

export function EventCard({ event, isNext, onPress, onDelete, onMarkDone }: Props) {
  const isPast = !isFutureEvent(event.dateTime);
  const cat = getCategoryConfig(event.category);
  const swipeRef = useRef<Swipeable>(null);

  const renderLeftActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [0, 80],
      outputRange: [0.5, 1],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity
        style={styles.swipeActionRight}
        onPress={() => {
          swipeRef.current?.close();
          onMarkDone?.(event.id);
        }}
      >
        <Animated.Text style={[styles.swipeActionText, { transform: [{ scale }] }]}>
          Done
        </Animated.Text>
      </TouchableOpacity>
    );
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.5],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity
        style={styles.swipeActionLeft}
        onPress={() => {
          swipeRef.current?.close();
          onDelete?.(event.id);
        }}
      >
        <Animated.Text style={[styles.swipeActionText, { transform: [{ scale }] }]}>
          Delete
        </Animated.Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable
      ref={swipeRef}
      renderLeftActions={onMarkDone && !event.done ? renderLeftActions : undefined}
      renderRightActions={onDelete ? renderRightActions : undefined}
      overshootLeft={false}
      overshootRight={false}
    >
      <TouchableOpacity
        style={[
          styles.card,
          isNext && styles.nextCard,
          isPast && styles.pastCard,
          event.done && styles.doneCard,
          { borderLeftWidth: 4, borderLeftColor: cat.color },
        ]}
        onPress={() => onPress(event)}
        activeOpacity={0.7}
      >
        <View style={styles.topRow}>
          <View style={[styles.categoryBadge, { backgroundColor: cat.bgColor }]}>
            <Text style={[styles.categoryText, { color: cat.color }]}>
              {cat.emoji} {cat.label}
            </Text>
          </View>
          {isNext && !event.done && (
            <View style={styles.nextBadge}>
              <Text style={styles.nextBadgeText}>NEXT UP</Text>
            </View>
          )}
          {event.done && (
            <View style={styles.doneBadge}>
              <Text style={styles.doneBadgeText}>DONE</Text>
            </View>
          )}
        </View>
        <Text
          style={[
            styles.title,
            isPast && styles.pastText,
            event.done && styles.doneText,
          ]}
        >
          {event.title}
        </Text>
        {event.company ? (
          <Text style={[styles.company, isPast && styles.pastText]}>
            {event.company}
          </Text>
        ) : null}
        <View style={styles.row}>
          <Text style={[styles.date, isPast && styles.pastText]}>
            {formatDate(event.dateTime)}
          </Text>
          <Text style={[styles.time, { color: cat.color }, isPast && styles.pastText]}>
            {formatTime(event.dateTime)}
          </Text>
        </View>
        {event.meetingLink ? (
          <Text style={styles.linkIndicator} numberOfLines={1}>
            Meeting link attached
          </Text>
        ) : null}
      </TouchableOpacity>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  nextCard: {
    backgroundColor: '#EEF2FF',
  },
  pastCard: {
    opacity: 0.6,
  },
  doneCard: {
    opacity: 0.5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  nextBadge: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  nextBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  doneBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  doneBadgeText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  company: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  date: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  time: {
    fontSize: 13,
    fontWeight: '600',
  },
  pastText: {
    color: '#9CA3AF',
  },
  linkIndicator: {
    fontSize: 12,
    color: '#3B82F6',
    marginTop: 8,
  },
  swipeActionRight: {
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 12,
    marginBottom: 12,
  },
  swipeActionLeft: {
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 12,
    marginBottom: 12,
  },
  swipeActionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
