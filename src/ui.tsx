import { StyleSheet, Text, View } from 'react-native';

export const colors = {
  ink: '#172333',
  muted: '#475569',
  line: '#8a939f',
  divider: '#ccd5df',
  background: '#f8fafc',
  brand: '#dce5f1',
  summary: '#bfd3ee',
  action: '#26384c',
  white: '#ffffff',
};

export function ScreenHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={{ gap: 3 }}>
      <Text accessibilityRole="header" style={ui.heading}>{title}</Text>
      <Text style={ui.subtitle}>{subtitle}</Text>
    </View>
  );
}

export const ui = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 },
  heading: { fontSize: 28, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: 16, color: colors.muted },
  label: { fontSize: 16, fontWeight: '700', color: colors.ink },
  field: {
    minHeight: 52, paddingHorizontal: 13, paddingVertical: 12, justifyContent: 'center',
    borderRadius: 7, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white,
  },
  fieldText: { fontSize: 16, color: colors.ink },
});
