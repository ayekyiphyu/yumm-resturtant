import { Linking, Platform } from 'react-native';

/** Metres between two points. Good enough at city scale. */
export function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(m: number): string {
  if (m < 1000) return `${Math.round(m / 10) * 10}m`;
  return `${(m / 1000).toFixed(1)}km`;
}

/**
 * Open directions in whichever map app the user has.
 *
 * Japanese users overwhelmingly navigate with Google Maps regardless of
 * phone, so try it first and fall back to Apple Maps. Transit mode is the
 * right default here — almost nobody drives to these restaurants.
 *
 * Don't gate on canOpenURL beyond the Google Maps check: it always returns
 * true on web, and on Android 11+ it returns false for geo: unless the
 * manifest declares it. The https links below open the native app when it's
 * installed and a browser otherwise, so they always work.
 */
export async function openDirections(
  lat: number,
  lng: number,
  label?: string,
): Promise<void> {
  const googleWeb = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=transit`;

  try {
    if (Platform.OS === 'android') {
      // Android's geo: intent lets the user pick their own map app.
      const geo = `geo:${lat},${lng}?q=${lat},${lng}${
        label ? `(${encodeURIComponent(label)})` : ''
      }`;
      return await Linking.openURL(geo);
    }

    if (Platform.OS === 'ios') {
      const google = `comgooglemaps://?daddr=${lat},${lng}&directionsmode=transit`;
      if (await Linking.canOpenURL(google)) return await Linking.openURL(google);

      // maps.apple.com opens the Maps app directly, and unlike maps:// it
      // doesn't depend on LSApplicationQueriesSchemes (ignored in Expo Go).
      const apple = `https://maps.apple.com/?daddr=${lat},${lng}&dirflg=r${
        label ? `&q=${encodeURIComponent(label)}` : ''
      }`;
      return await Linking.openURL(apple);
    }
  } catch {
    // Fall through to the web link.
  }

  await Linking.openURL(googleWeb);
}
