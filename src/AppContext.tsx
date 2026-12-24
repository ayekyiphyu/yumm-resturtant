import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

import type { DataBundle, Locale } from './data/types';
import { init, subscribe } from './data/store';
import { detectLocale, stringsFor } from './i18n';
import type { Strings } from './i18n';

interface AppState {
  bundle: DataBundle | null;
  ready: boolean;
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Strings;
  position: { lat: number; lng: number } | null;
  requestLocation: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

const KEY_LOCALE = 'yummy:locale';

export function AppProvider({ children }: { children: ReactNode }) {
  const [bundle, setBundle] = useState<DataBundle | null>(null);
  const [ready, setReady] = useState(false);
  const [locale, setLocaleState] = useState<Locale>('ja');
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      const saved = (await AsyncStorage.getItem(KEY_LOCALE)) as Locale | null;
      if (alive) setLocaleState(saved ?? detectLocale());

      const cached = await init();
      if (!alive) return;
      if (cached) setBundle(cached);
      setReady(true);
    })();

    // Background refresh may finish after first paint — swap data in silently.
    const unsub = subscribe((next) => alive && setBundle(next));

    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    AsyncStorage.setItem(KEY_LOCALE, l);
  };

  const requestLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return; // browsing by area still works
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
  };

  const value = useMemo<AppState>(
    () => ({
      bundle,
      ready,
      locale,
      setLocale,
      t: stringsFor(locale),
      position,
      requestLocation,
    }),
    [bundle, ready, locale, position],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
