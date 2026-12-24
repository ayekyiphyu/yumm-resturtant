import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type MapView from 'react-native-maps';
import { useRouter } from 'expo-router';

import { useApp } from '../../src/AppContext';
import { RestaurantMap } from '../../src/components/RestaurantMap';
import { color, font, type } from '../../src/theme';

/** Takadanobaba — the densest cluster, and a sensible default view. */
const FALLBACK_REGION = {
  latitude: 35.7127,
  longitude: 139.7039,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export default function MapScreen() {
  const { bundle, ready, t, position, requestLocation } = useApp();
  const router = useRouter();
  const mapRef = useRef<MapView>(null);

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

  if (!ready) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t.loading}</Text>
      </View>
    );
  }

  // The map fills the screen. Tapping a pin opens that restaurant's page.
  return (
    <View style={styles.root}>
      <RestaurantMap
        ref={mapRef}
        restaurants={bundle?.restaurants ?? []}
        initialRegion={FALLBACK_REGION}
        onSelect={(slug) => router.push(`/restaurant/${slug}`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { ...type.body, fontFamily: font.ja, color: color.inkSoft },
});
