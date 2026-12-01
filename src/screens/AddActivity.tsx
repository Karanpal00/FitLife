import { useFocusEffect } from '@react-navigation/native';
import { randomUUID } from 'expo-crypto';
import { useCallback, useRef, useState } from 'react';
import {
  Alert, AppState, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { activityNames, type ActivityName, localDate, parseMinutes } from '../activities';
import { activityStore } from '../store';
import { colors, ScreenHeading, ui } from '../ui';

function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
}

export default function AddActivity() {
  const [name, setName] = useState<ActivityName | null>(null);
  const [input, setInput] = useState('');
  const [date, setDate] = useState(() => localDate());
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);
  const minutes = parseMinutes(input);
  const disabled = !name || minutes === null || saving;

  useFocusEffect(useCallback(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refreshDate() {
      clearTimeout(timer);
      const now = new Date();
      setDate(localDate(now));
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(refreshDate, midnight.getTime() - now.getTime());
    }
    refreshDate();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refreshDate();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
      setExpanded(false);
    };
  }, []));

  async function save() {
    if (!name || minutes === null || locked.current) return;
    locked.current = true;
    setSaving(true);
    Keyboard.dismiss();
    const today = localDate();
    setDate(today);
    try {
      await activityStore.save({ id: randomUUID(), name, duration: minutes, date: today });
      setName(null);
      setInput('');
      setExpanded(false);
      notify('Activity saved', 'Your fitness activity has been saved.');
    } catch {
      notify('Could not save activity', 'Your entries are still here. Please try again.');
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
        <ScreenHeading title="Add Activity" subtitle="Record your fitness activity" />
        <View style={styles.form}>
          <View style={styles.group}>
            <Text style={ui.label}>Activity Name *</Text>
            <Pressable
              accessibilityRole="combobox" accessibilityLabel="Activity Name"
              accessibilityState={{ expanded, disabled: saving }}
              accessibilityValue={{ text: name ?? 'Select an activity' }}
              disabled={saving} style={[ui.field, styles.selector]}
              onPress={() => { Keyboard.dismiss(); setExpanded(!expanded); }}
            >
              <Text style={[ui.fieldText, !name && styles.placeholder]}>{name ?? 'e.g. Walking, Running, Yoga'}</Text>
              <View style={[styles.chevron, expanded && styles.chevronUp]} />
            </Pressable>
            {expanded && (
              <View style={styles.menu}>
                {activityNames.map(option => (
                  <Pressable key={option} accessibilityRole="button"
                    accessibilityState={{ selected: name === option }}
                    style={({ pressed }) => [styles.option, (pressed || name === option) && styles.highlight]}
                    onPress={() => { setName(option); setExpanded(false); }}
                  >
                    <Text style={ui.fieldText}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
          <View style={styles.group}>
            <Text style={ui.label}>Duration (in minutes) *</Text>
            <TextInput accessibilityLabel="Duration (in minutes)" value={input} onChangeText={setInput}
              onFocus={() => setExpanded(false)} keyboardType="decimal-pad" returnKeyType="done"
              editable={!saving} placeholder="e.g. 30" placeholderTextColor={colors.muted}
              style={[ui.field, ui.fieldText]} />
          </View>
          <View style={styles.group}>
            <Text style={ui.label}>Date (YYYY-MM-DD) *</Text>
            <View style={ui.field}><Text style={ui.fieldText}>{date}</Text></View>
          </View>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
            onPress={save} style={({ pressed }) => [styles.save, disabled && styles.disabled, pressed && { opacity: 0.85 }]}>
            <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save Activity'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  form: { marginTop: 28, gap: 24 },
  group: { gap: 8 },
  selector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  placeholder: { color: colors.muted, flexShrink: 1 },
  chevron: { height: 8, width: 8, marginRight: 3, borderRightWidth: 1.5, borderBottomWidth: 1.5,
    borderColor: colors.muted, transform: [{ rotate: '45deg' }] },
  chevronUp: { transform: [{ rotate: '225deg' }] },
  menu: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 7, overflow: 'hidden' },
  option: { paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' },
  highlight: { backgroundColor: colors.brand },
  save: { marginTop: 8, backgroundColor: colors.action, minHeight: 50, borderRadius: 7,
    justifyContent: 'center', alignItems: 'center' },
  disabled: { backgroundColor: '#646e7b' },
  saveText: { fontSize: 17, fontWeight: '700', color: colors.white },
});
