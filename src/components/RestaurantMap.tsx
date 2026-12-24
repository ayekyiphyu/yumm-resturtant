import { forwardRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import type { Region } from 'react-native-maps';

import type { Restaurant } from '../data/types';
import { getOpenState } from '../lib/hours';
import { color, font, space, type } from '../theme';

/**
 * The only place in the app that knows which map provider is in use.
 *
 * iOS uses Apple Maps (MapKit) — no API key, no billing account, no usage
 * limits, and it's already on the device.
 *
 * Android has no Apple Maps, so it must use Google Maps. That needs an API
 * key in app.json and a Google Cloud billing account. When you build the
 * Android version, that setup is the only change — everything below already
 * handles the switch.
 */

interface Props {
  restaurants: Restaurant[];
  initialRegion: Region;
  onSelect: (slug: string) => void;
}

export const RestaurantMap = forwardRef<MapView, Props>(function RestaurantMap(
  { restaurants, initialRegion, onSelect },
  ref,
) {
  // react-native-maps has no web implementation. Pressing "w" in the Expo
  // terminal renders nothing at all, which looks exactly like a broken map.
  // Say so instead of showing an empty box.
  if (Platform.OS === 'web') {
    return (
      <View style={[StyleSheet.absoluteFill, styles.fallback]}>
        <Text style={styles.fallbackText}>
          The map only works on a phone or simulator, not in a web browser.
        </Text>
      </View>
    );
  }

  return (
    <MapView
      ref={ref}
      style={StyleSheet.absoluteFill}
      initialRegion={initialRegion}
      showsUserLocation
      showsMyLocationButton={false}
      // undefined on iOS = Apple Maps. Android has no alternative.
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
    >
      {restaurants.map((r) => (
        <Marker
          key={r.id}
          coordinate={{ latitude: r.coords[1], longitude: r.coords[0] }}
          onPress={() => onSelect(r.slug)}
          pinColor={getOpenState(r.hours).open ? color.laphet : color.inkSoft}
          title={r.name.ja}
        />
      ))}
    </MapView>
  );
});

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    backgroundColor: color.surface,
  },
  fallbackText: {
    ...type.body,
    fontFamily: font.ja,
    color: color.inkSoft,
    textAlign: 'center',
  },
});
