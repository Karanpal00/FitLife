import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { type Activity, totalMinutes } from '../activities';
import { activityStore } from '../store';
import { colors, ScreenHeading, ui } from '../ui';

export default function ActivityHistory() {
  const [records, setRecords] = useState<Activity[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setStatus('loading');
    activityStore.list().then(items => {
      if (active) {
        setRecords(items);
        setStatus('ready');
      }
    }).catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [attempt]));

  return (
    <FlatList
      contentContainerStyle={ui.content}
      data={status === 'ready' ? records : []} keyExtractor={item => item.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <ScreenHeading title="Activity History" subtitle="Your recorded activities" />
          {status === 'ready' && (
            <View style={styles.summary}>
              <Text style={ui.label}>Total Exercise Duration</Text>
              <Text style={styles.total}>{totalMinutes(records)} minutes</Text>
            </View>
          )}
        </View>
      }
      ListEmptyComponent={status === 'loading' ? <ActivityIndicator accessibilityLabel="Loading history" color={colors.action} /> : (
        <View style={styles.message}>
          <Text style={ui.subtitle}>
            {status === 'error' ? 'Could not load your activities.' : 'No fitness activities recorded yet.'}
          </Text>
          {status === 'error' && (
            <Pressable accessibilityRole="button" style={styles.retry} onPress={() => setAttempt(n => n + 1)}>
              <Text style={ui.label}>Try again</Text>
            </Pressable>
          )}
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={{ gap: 3 }}>
            <Text style={ui.label}>{item.name}</Text>
            <Text style={styles.date}>{item.date}</Text>
          </View>
          <Text style={ui.label}>{item.duration} mins</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: 16, marginBottom: 10 },
  summary: { backgroundColor: colors.summary, borderRadius: 8, alignItems: 'center', padding: 15, gap: 3 },
  total: { fontSize: 25, fontWeight: '800', color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    backgroundColor: colors.white, borderRadius: 7, borderColor: colors.divider, borderWidth: 1,
    paddingVertical: 10, paddingHorizontal: 13, marginBottom: 7 },
  date: { color: colors.muted, fontSize: 14 },
  message: { alignItems: 'center', backgroundColor: '#e8eef5', borderRadius: 7, padding: 15 },
  retry: { justifyContent: 'center', minHeight: 44 },
});
