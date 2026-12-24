import type { Restaurant } from '../data/types';

/**
 * Where a shop is filed on the エリア tab: its nearest station, or its city
 * when no station is on record. Prefecture + this key identify one tile.
 */
export function placeKey(r: Restaurant): string {
  return r.address.station ?? r.address.city;
}

export interface PlaceGroup {
  key: string;
  count: number;
}

export interface PrefectureGroup {
  prefecture: string;
  count: number;
  places: PlaceGroup[];
}

/** Prefectures with the most shops first, and the same for places inside each. */
export function groupByPrefecture(restaurants: Restaurant[]): PrefectureGroup[] {
  const byPref = new Map<string, Map<string, number>>();
  for (const r of restaurants) {
    const places = byPref.get(r.address.prefecture) ?? new Map<string, number>();
    places.set(placeKey(r), (places.get(placeKey(r)) ?? 0) + 1);
    byPref.set(r.address.prefecture, places);
  }
  return [...byPref.entries()]
    .map(([prefecture, places]) => {
      const list = [...places.entries()]
        .map(([key, count]) => ({ key, count }))
        .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key, 'ja'));
      return { prefecture, count: list.reduce((n, p) => n + p.count, 0), places: list };
    })
    .sort((a, b) => b.count - a.count);
}
