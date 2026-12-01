import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AddActivity from './src/screens/AddActivity';
import ActivityHistory from './src/screens/ActivityHistory';
import { colors } from './src/ui';

const Tabs = createBottomTabNavigator();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.background } };

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <View style={styles.canvas}>
        <View style={styles.app}>
          <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
            <Text style={styles.brand}>FitLife</Text>
            <Text style={styles.tagline}>Daily Fitness Tracker</Text>
          </SafeAreaView>
          <SafeAreaView edges={['left', 'right']} style={{ flex: 1 }}>
            <NavigationContainer theme={theme}>
              <Tabs.Navigator screenOptions={({ route }) => ({
                headerShown: false,
                tabBarHideOnKeyboard: true,
                tabBarStyle: styles.tabs,
                tabBarIconStyle: { display: 'none' },
                tabBarLabelPosition: 'below-icon',
                tabBarItemStyle: { justifyContent: 'center' },
                tabBarLabel: ({ focused }) => (
                  <View style={[styles.tab, focused && styles.activeTab]}>
                    <Text style={styles.tabText}>{route.name}</Text>
                  </View>
                ),
              })}>
                <Tabs.Screen name="Add Activity" component={AddActivity} />
                <Tabs.Screen name="Activity History" component={ActivityHistory} />
              </Tabs.Navigator>
            </NavigationContainer>
          </SafeAreaView>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, alignItems: 'center', backgroundColor: '#edf1f6' },
  app: { flex: 1, width: '100%', maxWidth: 520, backgroundColor: colors.background },
  header: { alignItems: 'center', backgroundColor: colors.brand, paddingTop: 10, paddingBottom: 12, gap: 1 },
  brand: { fontSize: 34, fontWeight: '800', color: colors.ink, letterSpacing: -1 },
  tagline: { fontSize: 15, fontWeight: '600', color: colors.ink },
  tabs: { backgroundColor: colors.background, borderTopColor: colors.divider, elevation: 0 },
  tab: { paddingHorizontal: 7, paddingVertical: 5, borderBottomWidth: 3, borderColor: 'transparent' },
  activeTab: { borderColor: colors.action },
  tabText: { color: colors.ink, fontSize: 15, fontWeight: '700' },
});
