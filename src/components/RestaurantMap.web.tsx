import { forwardRef, useImperativeHandle, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';

import type { Restaurant } from '../data/types';
import { getOpenState } from '../lib/hours';
import { color } from '../theme';

/**
 * Web version of RestaurantMap, for local development in the browser.
 * react-native-maps has no web support, so this uses Google Maps instead.
 *
 * With EXPO_PUBLIC_GOOGLE_MAPS_KEY set: an interactive map with a pin per
 * restaurant. Without it: a keyless Google Maps embed of the area, no pins.
 */

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

interface Props {
  restaurants: Restaurant[];
  initialRegion: Region;
  onSelect: (slug: string) => void;
}

/** Rough zoom level for a latitude span, so the web view matches iOS. */
function zoomFor(delta: number): number {
  return Math.round(Math.log2(360 / delta));
}

export const RestaurantMap = forwardRef<unknown, Props>(function RestaurantMap(
  { restaurants, initialRegion, onSelect },
  ref,
) {
  const [center, setCenter] = useState({
    lat: initialRegion.latitude,
    lng: initialRegion.longitude,
  });
  const [zoom, setZoom] = useState(zoomFor(initialRegion.latitudeDelta));

  // Same call the map screen makes on iOS when the user's location arrives.
  useImperativeHandle(ref, () => ({
    animateToRegion: (r: Region) => {
      setCenter({ lat: r.latitude, lng: r.longitude });
      setZoom(zoomFor(r.latitudeDelta));
    },
  }));

  if (!API_KEY) {
    const src = `https://maps.google.com/maps?q=${center.lat},${center.lng}&z=${zoom}&output=embed`;
    return (
      <View style={styles.root}>
        <iframe src={src} style={{ border: 0, width: '100%', height: '100%' }} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <APIProvider apiKey={API_KEY}>
        <Map
          center={center}
          zoom={zoom}
          onCameraChanged={(e) => {
            setCenter(e.detail.center);
            setZoom(e.detail.zoom);
          }}
          disableDefaultUI
          gestureHandling="greedy"
          style={{ width: '100%', height: '100%' }}
        >
          {restaurants.map((r) => (
            <Marker
              key={r.id}
              position={{ lat: r.coords[1], lng: r.coords[0] }}
              title={r.name.ja}
              onClick={() => onSelect(r.slug)}
              opacity={getOpenState(r.hours).open ? 1 : 0.5}
            />
          ))}
        </Map>
      </APIProvider>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: color.surface },
});
