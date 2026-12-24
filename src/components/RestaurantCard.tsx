import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CupSoda, MicVocal, Soup, Store } from 'lucide-react-native';
import type { Locale, PriceRange, Restaurant } from '../data/types';
import { stringsFor } from '../i18n';
import { formatDistance } from '../lib/geo';
import { getOpenState } from '../lib/hours';
import { color, font, radius, shadow, space, type } from '../theme';
import { NameStack } from './NameStack';
import { useUIText } from '../ui';

const CDN = process.env.EXPO_PUBLIC_CDN_BASE ?? 'https://yummy-app.web.app';

interface Props {
  restaurant: Restaurant;
  locale: Locale;
  distance?: number; // metres from user
  onPress: () => void;
  /**
   * Inside a station section the station is already the heading, so drop
   * the address line and fold walking time into the status line instead.
   */
  inStation?: boolean;
}

/** Stand-in for a missing photo, hinting at what kind of place it is. */
function placeholderIcon(r: Restaurant) {
  if (r.tags.includes('grocery')) return Store;
  if (r.hasKaraoke) return MicVocal;
  if (r.tags.includes('tea-shop')) return CupSoda;
  return Soup;
}

/** Typical spend per person, the way Japanese listings write it. */
const PRICE: Record<PriceRange, string> = {
  under_1000: '~¥1,000',
  '1000_2000': '~¥2,000',
  '2000_3000': '~¥3,000',
  over_3000: '¥3,000~',
};

export function RestaurantCard({ restaurant, locale, distance, onPress, inStation }: Props) {
  const t = stringsFor(locale);
  const tx = useUIText();
  const state = getOpenState(restaurant.hours);
  const cover = restaurant.photos.find((p) => p.cover) ?? restaurant.photos[0];

  // Station and walking time matter more than metres to users in Japan,
  // so lead with those and use raw distance only as a fallback.
  const { city, station, walkMinutes } = restaurant.address;
  const walk =
    walkMinutes != null
      ? t.walkMinutes(walkMinutes)
      : distance != null
        ? formatDistance(distance)
        : null;
  // Station first; the city only when there's no station to go by.
  const where = station ? [station, walk].filter(Boolean).join(' ') : [city, walk].filter(Boolean).join(' · ');
  const place = [where, restaurant.priceRange && PRICE[restaurant.priceRange]]
    .filter(Boolean)
    .join(' · ');

  const hasHours = restaurant.hours.length > 0;
  let statusText: string;
  if (!hasHours) statusText = t.hoursUnknown; // no hours on record is not the same as closed
  else if (inStation) statusText = state.open ? t.openNow : t.closed;
  else if (state.open)
    statusText = state.closingSoon ? t.closingSoon : `${t.openNow} · ${t.closesAt(state.closesAt)}`;
  else statusText = state.opensAt ? `${t.closed} · ${t.opensAt(state.opensAt)}` : t.closed;
  if (inStation && walk) statusText += ` · ${walk}`;

  const Icon = placeholderIcon(restaurant);
  const mart = restaurant.tags.includes('grocery');

  const statusColor = !hasHours
    ? color.inkSoft
    : state.open
      ? state.closingSoon
        ? color.lacquer
        : color.laphet
      : color.lacquer;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {cover ? (
        <Image
          source={`${CDN}/${cover.path}`}
          style={styles.image}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View
          style={[
            styles.image,
            styles.placeholder,
            { backgroundColor: mart ? color.tintMart : color.tintRestaurant },
          ]}
        >
          <Icon
            color={mart ? color.selectedMart : color.selectedRestaurant}
            size={30}
            strokeWidth={1.5}
          />
        </View>
      )}

      <View style={styles.body}>
        <NameStack name={restaurant.name} size="body" />

        {!inStation ? (
          <Text style={[styles.place, tx(styles.place)]} numberOfLines={1}>
            {place}
          </Text>
        ) : null}

        <View style={styles.meta}>
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
          <Text style={[styles.status, tx(styles.status), { color: statusColor }]}>
            {statusText}
          </Text>

          {restaurant.halal === 'fully_halal' || restaurant.halal === 'some_options' ? (
            <View style={styles.tag}>
              <Text style={[styles.tagText, tx(styles.tagText)]}>{t.halal}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: color.paper,
    ...shadow,
  },
  pressed: { backgroundColor: color.surface, transform: [{ scale: 0.99 }] },
  image: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, justifyContent: 'flex-start' },
  place: {
    ...type.caption,
    fontFamily: font.ja,
    color: color.inkSoft,
    marginTop: space.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.xs + 2,
    marginTop: space.sm,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  status: {
    ...type.caption,
    flexShrink: 1,
    fontFamily: font.jaBold,
    fontWeight: '600',
  },
  tag: {
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: color.jade,
  },
  tagText: {
    fontSize: 11,
    fontFamily: font.ja,
    color: color.paper,
  },
});
