# Yummy

Myanmar restaurants in Japan. iOS + Android, Expo + React Native.
v1.0.0 covers 東京都 and 埼玉県.

See `../yummy-design-doc.md` for the full 設計書.

## Setup

```bash
npm install
cp .env.example .env     # point EXPO_PUBLIC_CDN_BASE at your host
npx expo start           # scan the QR code with Expo Go
```

`react-native-maps` and `expo-location` are both bundled in Expo Go, so you
can develop the whole app on your phone without Xcode. You only need a
build (`npx expo run:ios` / `npx expo run:android`) when you add a native
module that Expo Go doesn't include.

## Android

Same code, one extra setup step: **the map needs a Google Maps key.** iOS
uses Apple Maps (no key); Android only has Google Maps, and without a key
the map is an empty grey box.

1. Google Cloud Console → enable **Maps SDK for Android** (needs a billing
   account; mobile map loads are free).
2. Create an API key, restrict it to Android apps with package
   `app.yummy.guide` and your signing certificate's SHA-1.
3. Put it in `.env` as `GOOGLE_MAPS_ANDROID_API_KEY`, then build:

```bash
npx expo run:android     # emulator or USB device
```

`app.config.js` injects the key into the native manifest at build time.
**The Android map does not work in Expo Go.** Expo Go uses its own
package name (`host.exp.exponent`), so Google rejects your key there
("Authorization failure" in `adb logcat`) and the map stays blank. Use a
development build instead — `npx expo run:android` — which installs the app
as `app.yummy.guide` with your key. The rest of the app works in Expo Go.

Background location is explicitly blocked; the app only asks for location
while it's open.

## Structure

```
app/                  screens (expo-router, file-based)
  (tabs)/index.tsx      S-02 map — the home screen
  (tabs)/areas.tsx      S-05 browse by station
  (tabs)/settings.tsx   S-08 language
  restaurant/[slug].tsx S-06 detail
src/
  theme.ts            design tokens
  AppContext.tsx      data + locale + location
  data/store.ts       offline cache, manifest hash check
  data/types.ts       shapes matching export-data.mjs
  lib/hours.ts        open-now logic (JST, past-midnight)
  lib/geo.ts          distance, directions handoff
  i18n/index.ts       UI strings + content fallback
  components/
    NameStack.tsx     the trilingual name — the app's signature
    RestaurantCard.tsx
```

## No accounts

There is no login, no user table, and no per-user state. Every person who
opens the app sees the same data. The app sends nothing to a server — it
only downloads a static JSON file. Location stays on the device and is used
solely to sort by distance.

This is why App Store privacy answers are simple: no data collected.

## Data flow

The app never talks to a database. `export-data.mjs` dumps Postgres to a
JSON bundle on a CDN; the app downloads it once and caches it. On launch
it reads the cache first and checks for updates in the background, so it
works fully offline and never blocks on the network.

To publish new data:

```bash
DATABASE_URL=postgres://localhost/yummy node export-data.mjs
firebase deploy --only hosting
```

## Known gaps

These are deliberate, not oversights — but don't ship without deciding on them.

- **Irregular closures aren't exported.** The `closures` table exists in the
  schema but `export-data.mjs` doesn't read it, so `getOpenState` will show a
  restaurant as open during お盆 or 年末年始. Add before the holiday season.
- **No map clustering.** Fine at 60 restaurants, cramped at 200. Add
  `react-native-map-clustering` when Tokyo fills in.
- **The bottom sheet is a fixed-height panel.** The design doc specifies three
  drag positions. Swap in `@gorhom/bottom-sheet` for that.
- **Filters (S-04) not built.** Tag, halal, price, open-now. Tag filtering
  matters more now that tags carry the dish information.
- **Photo viewer (S-07) not built.**
- **Onboarding (S-01) not built.** Location is requested on first map render
  instead, which works but is less polished.

## Test first

Before building more screens, put one restaurant with a Burmese name and a
past-midnight closing time into the database and look at it on a real device.
Burmese diacritics clip at Japanese line-heights, and that's the failure most
likely to force a rework later.

Package versions in `package.json` are from around Expo SDK 52 and may be
behind. Run `npx expo install --check` after `npm install` to align them.

### Demo Image 

<img width="1918" height="988" alt="Screenshot 2026-12-24 at 20 41 28" src="https://github.com/user-attachments/assets/d6a421a5-6076-4430-aa0d-13add853a358" />
<img width="1918" height="988" alt="Screenshot 2026-12-24 at 20 41 38" src="https://github.com/user-attachments/assets/c9f1b503-29a3-48ed-96ce-58cc25c0d37a" />
<img width="1918" height="988" alt="Screenshot 2026-12-24 at 20 41 50" src="https://github.com/user-attachments/assets/d47b37c7-9fbe-457c-b9c0-e2da153ed3d1" />
<img width="1918" height="988" alt="Screenshot 2026-12-24 at 20 41 56" src="https://github.com/user-attachments/assets/5eef1c11-af7b-4282-beec-5d24a5c78413" />

