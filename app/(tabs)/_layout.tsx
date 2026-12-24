import { Tabs } from 'expo-router';
import { List, Map, Settings } from 'lucide-react-native';

import { useApp } from '../../src/AppContext';
import { color, font } from '../../src/theme';

export default function TabsLayout() {
  const { t, locale } = useApp();
  // Burmese labels need their own font and room for marks below the line.
  const label =
    locale === 'my'
      ? { fontFamily: font.myBold, fontSize: 11, lineHeight: 18 }
      : { fontFamily: font.jaBold, fontSize: 11 };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Dark red bar: gold for the active tab, pale pink for the rest.
        tabBarActiveTintColor: color.onChromeAccent,
        tabBarInactiveTintColor: color.onChromeSoft,
        tabBarLabelStyle: label,
        tabBarStyle: {
          backgroundColor: color.chrome,
          borderTopWidth: 0, // no line above the tab bar
          elevation: 0, // Android draws its own shadow line otherwise
          shadowOpacity: 0,
        },
        sceneStyle: { backgroundColor: color.canvas },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabList,
          tabBarIcon: ({ color: c, size }) => <List color={c} size={size} />,
        }}
      />
      {/* Kept as a screen but hidden from the tab bar. */}
      <Tabs.Screen name="map" options={{ href: null }} />
      <Tabs.Screen
        name="areas"
        options={{
          title: t.tabAreas,
          tabBarIcon: ({ color: c, size }) => <Map color={c} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t.tabSettings,
          tabBarIcon: ({ color: c, size }) => <Settings color={c} size={size} />,
        }}
      />
    </Tabs>
  );
}
