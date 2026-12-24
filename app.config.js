/**
 * Adds the Android Google Maps key on top of app.json.
 *
 * iOS uses Apple Maps and needs no key. Android has no Apple Maps, so
 * react-native-maps renders Google Maps there, and without a key the map is
 * a blank grey box. The key is baked into AndroidManifest.xml at build time,
 * so it's read from .env here rather than shipped as EXPO_PUBLIC_*.
 */
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    config: {
      ...config.android?.config,
      googleMaps: { apiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY },
    },
  },
});
