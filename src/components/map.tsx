import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type MapView from 'react-native-maps';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { X } from 'lucide-react-native';

import { useApp } from '../AppContext';
import { RestaurantCard } from './RestaurantCard';
import { RestaurantMap } from './RestaurantMap';
import { distanceMeters } from '../lib/geo';
import { color, font, radius, space, type } from '../theme';

/** Takadanobaba — the densest cluster, and a sensible default view. */
const FALLBACK_REGION = {
  latitude: 35.7127,
  longitude: 139.7039,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export default function MapScreen() {
  const { bundle, ready, t, locale, position, requestLocation } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    requestLocation();
  }, []);

  useEffect(() => {
    if (!position) return;
    mapRef.current?.animateToRegion({
      latitude: position.lat,
      longitude: position.lng,
      latitudeDelta: 0.04,
      longitudeDelta: 0.04,
    });
  }, [position]);

  // Sort by distance when we have a position, otherwise keep name order.
  const list = useMemo(() => {
    const items = bundle?.restaurants ?? [];
    if (!position) return items.map((r) => ({ r, d: undefined as number | undefined }));

    return items
      .map((r) => ({
        r,
        d: distanceMeters(position, { lat: r.coords[1], lng: r.coords[0] }),
      }))
      .sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
  }, [bundle, position]);

  // Tapping a pin shows that one restaurant instead of the whole list.
  const picked = selected
    ? (bundle?.restaurants.find((r) => r.slug === selected) ?? null)
    : null;

  if (!ready) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t.loading}</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <RestaurantMap
        ref={mapRef}
        restaurants={bundle?.restaurants ?? []}
        initialRegion={FALLBACK_REGION}
        onSelect={setSelected}
      />

      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.sm }]}>
        <View style={styles.handle} />

        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>
            {picked ? '' : `${t.nearby} ${t.count(list.length)}`}
          </Text>
        </View>

        {!position ? (
          <Text style={styles.notice}>{t.noLocation}</Text>
        ) : null}

        {picked ? (
          <View>
            <RestaurantCard
              restaurant={picked}
              locale={locale}
              onPress={() => router.push(`/restaurant/${picked.slug}`)}
            />
            <Pressable
              onPress={() => setSelected(null)}
              accessibilityRole="button"
              accessibilityLabel={t.clear}
              style={styles.close}
              hitSlop={8}
            >
              <X color={color.inkSoft} size={18} />
            </Pressable>
          </View>
        ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.r.id}
          renderItem={({ item }) => (
            <RestaurantCard
              restaurant={item.r}
              locale={locale}
              distance={item.d}
              onPress={() => router.push(`/restaurant/${item.r.slug}`)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          showsVerticalScrollIndicator={false}
        />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { ...type.body, fontFamily: font.ja, color: color.inkSoft },

  // A fixed-height panel for now. Swap for @gorhom/bottom-sheet to get the
  // three drag positions described in the design doc (peek / half / full).
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '46%',
    backgroundColor: color.paper,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: space.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: color.border,
    marginTop: space.sm,
    marginBottom: space.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  sheetTitle: {
    ...type.label,
    fontFamily: font.jaBold,
    color: color.ink,
  },
  notice: {
    ...type.caption,
    fontFamily: font.ja,
    color: color.inkSoft,
    paddingVertical: space.sm,
  },
  sep: { height: 1, backgroundColor: color.border, marginVertical: space.xs },
  close: { position: 'absolute', right: space.sm, top: space.sm },
});
