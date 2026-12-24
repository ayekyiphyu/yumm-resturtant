import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import {
  ZenKakuGothicNew_400Regular,
  ZenKakuGothicNew_700Bold,
} from '@expo-google-fonts/zen-kaku-gothic-new';
import {
  NotoSansMyanmar_400Regular,
  NotoSansMyanmar_700Bold,
} from '@expo-google-fonts/noto-sans-myanmar';

import { AppProvider } from '../src/AppContext';
import { color } from '../src/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    ZenKakuGothicNew_400Regular,
    ZenKakuGothicNew_700Bold,
    NotoSansMyanmar_400Regular,
    NotoSansMyanmar_700Bold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <AppProvider>
      {/* Light icons: the header behind the status bar is dark red. */}
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="restaurant/[slug]"
          options={{
            presentation: 'modal',
            headerShown: true,
            headerTitle: '',
            headerTransparent: true,
            headerTintColor: color.paper,
          }}
        />
      </Stack>
    </AppProvider>
  );
}
