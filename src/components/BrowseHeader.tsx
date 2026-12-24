import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';

import { useApp } from '../AppContext';
import { KindSwitch } from './KindSwitch';
import type { Restaurant } from '../data/types';
import { distanceMeters } from '../lib/geo';
import { getOpenState } from '../lib/hours';
import { buildSearchIndex, matches } from '../lib/search';
import { color, font, radius, space, type } from '../theme';
import { useUIText } from '../ui';

/**
 * Title, search and filters shared by the list and area tabs, so both
 * screens browse the same filtered set and look the same up top.
 */

export interface ListItem {
  r: Restaurant;
  d: number | undefined; // metres from user
}

export type Kind = 'restaurant' | 'mart';

/** Grocery stores are rows tagged 'grocery'; everything else is a restaurant. */
export function isMart(r: Restaurant): boolean {
  return r.tags.includes('grocery');
}

export function useBrowseFilters() {
  const { bundle, position } = useApp();
  const [query, setQuery] = useState('');
  // 'open' and 'closed' are mutually exclusive — turning one on clears the
  // other. Two independent toggles would let the user select both and get an
  // empty list, which reads as a bug.
  const [status, setStatus] = useState<'open' | 'closed' | null>(null);
  const [karaokeOnly, setKaraokeOnly] = useState(false);
  const [halalOnly, setHalalOnly] = useState(false);
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [uberEatsOnly, setUberEatsOnly] = useState(false);
  const [kind, setKindState] = useState<Kind>('restaurant');

  // Karaoke and delivery only apply to restaurants and halal meat only to
  // marts, so a switch clears the filters that no longer have a chip on screen.
  const setKind = (next: Kind) => {
    setKindState(next);
    setKaraokeOnly(false);
    setHalalOnly(false);
    setDeliveryOnly(false);
    setUberEatsOnly(false);
  };

  // Rebuilt only when the dataset changes, not on every keystroke.
  const searchIndex = useMemo(
    () => buildSearchIndex(bundle?.restaurants ?? [], bundle?.tags ?? []),
    [bundle],
  );

  const items = useMemo<ListItem[]>(() => {
    let list = (bundle?.restaurants ?? []).filter((r) => isMart(r) === (kind === 'mart'));

    if (query) list = list.filter((r) => matches(r, query, searchIndex));
    if (status) {
      list = list.filter((r) => getOpenState(r.hours).open === (status === 'open'));
    }
    if (karaokeOnly) list = list.filter((r) => r.hasKaraoke);
    if (deliveryOnly) list = list.filter((r) => r.hasDelivery);
    if (uberEatsOnly) list = list.filter((r) => r.hasUberEats);
    if (halalOnly) {
      list = list.filter((r) => r.halal === 'fully_halal' || r.halal === 'some_options');
    }

    const withDistance = list.map((r) => ({
      r,
      d: position
        ? distanceMeters(position, { lat: r.coords[1], lng: r.coords[0] })
        : undefined,
    }));

    // Distance order when we know where the user is, otherwise name order.
    return position
      ? withDistance.sort((a, b) => (a.d ?? 0) - (b.d ?? 0))
      : withDistance;
  }, [
    bundle,
    position,
    query,
    status,
    karaokeOnly,
    halalOnly,
    deliveryOnly,
    uberEatsOnly,
    kind,
    searchIndex,
  ]);

  return {
    items,
    kind,
    setKind,
    query,
    setQuery,
    status,
    setStatus,
    karaokeOnly,
    setKaraokeOnly,
    halalOnly,
    setHalalOnly,
    deliveryOnly,
    setDeliveryOnly,
    uberEatsOnly,
    setUberEatsOnly,
  };
}

type Filters = ReturnType<typeof useBrowseFilters>;

/** Title and count for the gold ScreenHeader above the list. */
export function useBrowseTitle(filters: Filters) {
  const { t } = useApp();
  return {
    title: filters.kind === 'mart' ? t.allMarts : t.allPlaces,
    subtitle: `${t.nationwide} ${t.count(filters.items.length)}`,
  };
}

export function BrowseHeader({ filters }: { filters: Filters }) {
  const { t } = useApp();
  const {
    kind,
    setKind,
    query,
    setQuery,
    status,
    setStatus,
    karaokeOnly,
    setKaraokeOnly,
    halalOnly,
    setHalalOnly,
    deliveryOnly,
    setDeliveryOnly,
    uberEatsOnly,
    setUberEatsOnly,
  } = filters;
  const tx = useUIText();
  const mart = kind === 'mart';
  const placeholder = mart ? t.searchPlaceholderMart : t.searchPlaceholder;

  return (
    <View style={styles.root}>
      <KindSwitch kind={kind} onChange={setKind} />

      <View style={styles.searchBar}>
        <Search color={color.inkSoft} size={20} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={color.inkSoft}
          style={[styles.searchInput, tx(styles.searchInput), { lineHeight: undefined }]}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="never"
          accessibilityLabel={placeholder}
        />
        {query ? (
          <Pressable
            onPress={() => setQuery('')}
            accessibilityRole="button"
            accessibilityLabel={t.clear}
            hitSlop={8}
          >
            <X color={color.inkSoft} size={18} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filters}>
        <Chip
          label={t.openNow}
          tone="open"
          active={status === 'open'}
          onPress={() => setStatus((v) => (v === 'open' ? null : 'open'))}
        />
        <Chip
          label={t.closedNow}
          tone="closed"
          active={status === 'closed'}
          onPress={() => setStatus((v) => (v === 'closed' ? null : 'closed'))}
        />
        {mart ? (
          <Chip
            label={t.halalMeat}
            tone="neutral"
            active={halalOnly}
            onPress={() => setHalalOnly((v) => !v)}
          />
        ) : (
          <>
            <Chip
              label={t.karaoke}
              tone="neutral"
              active={karaokeOnly}
              onPress={() => setKaraokeOnly((v) => !v)}
            />
            <Chip
              label={t.delivery}
              tone="neutral"
              active={deliveryOnly}
              onPress={() => setDeliveryOnly((v) => !v)}
            />
            <Chip
              label={t.uberEats}
              tone="neutral"
              active={uberEatsOnly}
              onPress={() => setUberEatsOnly((v) => !v)}
            />
          </>
        )}
      </View>
    </View>
  );
}

/**
 * Colour carries meaning here, so it stays tied to what the filter means:
 * green for open, red for closed, dark for anything that isn't a status.
 * Red never appears except when something is closed.
 */
const TONE = {
  open: color.laphet,
  closed: color.lacquer,
  neutral: color.ink,
} as const;

/** Unselected chips: a pale tint of the same meaning, text in the tone (all ≥ 4.9:1). */
const TINT = {
  open: '#E3F0E6',
  closed: '#F6D5D0', // deeper than the light red page so the chip stays visible
  neutral: '#F3E6C4',
} as const;

/** Unselected chip text. Closed uses a darker red to stay 5:1 on its deeper tint. */
const TINT_TEXT = {
  open: color.laphet,
  closed: '#9E2F27',
  neutral: color.ink,
} as const;

function Chip({
  label,
  tone,
  active,
  onPress,
}: {
  label: string;
  tone: keyof typeof TONE;
  active: boolean;
  onPress: () => void;
}) {
  const tx = useUIText();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.chip, { backgroundColor: active ? TONE[tone] : TINT[tone] }]}
    >
      <Text
        style={[
          styles.chipText,
          { color: TINT_TEXT[tone] },
          active && styles.chipTextActive,
          tx([styles.chipText, active && styles.chipTextActive]),
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: space.lg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginBottom: space.md,
    paddingHorizontal: space.lg,
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: color.paper,
  },
  searchInput: {
    flex: 1,
    ...type.body,
    fontFamily: font.ja,
    color: color.ink,
    padding: 0,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    paddingBottom: space.lg,
  },
  chip: {
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    backgroundColor: color.surface,
  },
  chipText: { ...type.label, fontWeight: '400', fontFamily: font.ja, color: color.ink },
  chipTextActive: { color: color.paper, fontFamily: font.jaBold },
});
