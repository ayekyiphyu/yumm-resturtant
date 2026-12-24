/**
 * Offline-first data loading.
 *
 * Launch flow:
 *   1. Read cached bundle from AsyncStorage and return it immediately.
 *      The UI never waits on the network.
 *   2. In the background, fetch manifest.json (a few hundred bytes).
 *   3. If the hash differs from what's cached, download the new bundle
 *      and notify subscribers.
 *
 * First ever launch has no cache, so step 1 returns null and the UI
 * shows a loading state — the only time that happens.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { FALLBACK_BUNDLE } from './fallback';
import type { DataBundle, Manifest } from './types';

const CDN_BASE = process.env.EXPO_PUBLIC_CDN_BASE ?? 'https://yummy-app.web.app';

const KEY_BUNDLE = 'yummy:bundle';
const KEY_HASH = 'yummy:hash';

type Listener = (bundle: DataBundle) => void;

let memoryBundle: DataBundle | null = null;
const listeners = new Set<Listener>();

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function publish(bundle: DataBundle) {
  memoryBundle = bundle;
  listeners.forEach((fn) => fn(bundle));
}

/** Cached data, or null on first launch. Fast — no network. */
export async function loadCached(): Promise<DataBundle | null> {
  if (memoryBundle) return memoryBundle;
  try {
    const raw = await AsyncStorage.getItem(KEY_BUNDLE);
    if (!raw) return null;
    const bundle = JSON.parse(raw) as DataBundle;
    memoryBundle = bundle;
    return bundle;
  } catch {
    // Corrupt cache — treat as empty rather than crashing on launch.
    return null;
  }
}

/**
 * Check for new data and download it if the hash changed.
 * Safe to call when offline; it resolves to false and does nothing.
 */
export async function refresh(): Promise<boolean> {
  try {
    const res = await fetch(`${CDN_BASE}/manifest.json`, {
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) return false;

    const manifest = (await res.json()) as Manifest;
    const cachedHash = await AsyncStorage.getItem(KEY_HASH);
    if (cachedHash === manifest.hash && memoryBundle) return false;

    const dataRes = await fetch(`${CDN_BASE}/${manifest.dataFile}`);
    if (!dataRes.ok) return false;

    const text = await dataRes.text();
    const bundle = JSON.parse(text) as DataBundle;

    // Write data before hash. If the app dies between the two writes we
    // re-download next launch, which is harmless. The reverse order would
    // leave a hash pointing at missing data.
    await AsyncStorage.setItem(KEY_BUNDLE, text);
    await AsyncStorage.setItem(KEY_HASH, manifest.hash);

    publish(bundle);
    return true;
  } catch {
    return false; // offline, DNS failure, bad JSON — all non-fatal
  }
}

/**
 * Cache first, then refresh in the background. Call once on launch.
 *
 * With no cache (first launch, or the CDN isn't deployed yet) fall back to
 * the list built into the app, so the map is never empty. A successful
 * refresh replaces it.
 */
export async function init(): Promise<DataBundle | null> {
  const cached = await loadCached();
  refresh(); // deliberately not awaited
  return cached ?? FALLBACK_BUNDLE;
}

export function findBySlug(bundle: DataBundle, slug: string) {
  return bundle.restaurants.find((r) => r.slug === slug) ?? null;
}
