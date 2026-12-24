/** Shapes produced by export-data.mjs. Keep in sync with that script. */

export type Locale = 'ja' | 'en' | 'my';

/** A value that may exist in some languages but not others. */
export type I18nText = Partial<Record<Locale, string>>;

export type PriceRange = 'under_1000' | '1000_2000' | '2000_3000' | 'over_3000';
export type HalalStatus = 'unknown' | 'none' | 'some_options' | 'fully_halal';

export interface OpeningBlock {
  day: number; // 0 = Sunday
  open: string; // '11:00:00'
  close: string; // '22:00:00'
  nextDay: boolean; // true when close time is after midnight
  note: string | null;
}

export interface Photo {
  path: string;
  cover: boolean;
}

export interface Restaurant {
  id: string;
  slug: string;
  name: I18nText;
  description: I18nText | null;
  address: {
    postalCode: string | null;
    prefecture: string;
    city: string;
    line: I18nText;
    station: string | null;
    walkMinutes: number | null;
  };
  /** GeoJSON order: [lng, lat]. Not [lat, lng]. */
  coords: [number, number];
  contact: {
    phone: string | null;
    website: string | null;
    instagram: string | null;
    facebook: string | null;
    line: string | null;
  };
  priceRange: PriceRange | null;
  halal: HalalStatus;
  hasDelivery: boolean;
  /** Optional: bundles exported before the column existed don't have it. */
  hasUberEats?: boolean;
  hasTakeout: boolean;
  hasKaraoke: boolean;
  acceptsCards: boolean | null;
  acceptsPaypay: boolean | null;
  verified: boolean;
  tags: string[];
  hours: OpeningBlock[];
  photos: Photo[];
}

export interface ServiceArea {
  prefecture: string;
  name: I18nText;
  center: { lat: number; lng: number };
}

export interface Tag {
  slug: string;
  name: I18nText;
  icon: string | null;
}

export interface DataBundle {
  /** ISO timestamp of the export that produced this data. */
  updatedAt?: string;
  areas: ServiceArea[];
  tags: Tag[];
  restaurants: Restaurant[];
}

export interface Manifest {
  hash: string;
  dataFile: string;
  restaurantCount: number;
  generatedAt: string;
}
