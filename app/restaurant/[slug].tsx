import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../../src/AppContext';
import { NameStack } from '../../src/components/NameStack';
import { pick } from '../../src/i18n';
import { openDirections } from '../../src/lib/geo';
import { getOpenState, groupByDay } from '../../src/lib/hours';
import {
  LINE_HEIGHT_MY,
  color,
  font,
  radius,
  space,
  type,
} from '../../src/theme';
import { MAX_TEXT_WIDTH, useLayout, useUIText } from '../../src/ui';

const CDN = process.env.EXPO_PUBLIC_CDN_BASE ?? 'https://yummy-app.web.app';
const DAYS_JA = ['日', '月', '火', '水', '木', '金', '土'];

const PRICE_LABEL: Record<string, string> = {
  under_1000: '～¥1,000',
  '1000_2000': '¥1,000～2,000',
  '2000_3000': '¥2,000～3,000',
  over_3000: '¥3,000～',
};

export default function RestaurantDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { bundle, locale, t } = useApp();
  const tx = useUIText();
  const { wide, pad } = useLayout();

  const r = bundle?.restaurants.find((x) => x.slug === slug);
  if (!r) {
    return (
      <View style={styles.center}>
        <Text style={[styles.muted, tx(styles.muted)]}>{t.loading}</Text>
      </View>
    );
  }

  const state = getOpenState(r.hours);
  // Lead with a dish photo, not the storefront. A picture of a shopfront
  // tells the user nothing; a bowl of mohinga tells them everything.
  // Mark the food photo as cover when entering data.
  const hero = r.photos.find((p) => p.cover)?.path ?? r.photos[0]?.path;

  // Tags carry the trilingual food vocabulary now that menus are gone.
  const dishes = r.tags
    .map((slug) => bundle?.tags.find((t) => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const [lng, lat] = r.coords;

  return (
    <ScrollView style={styles.root} contentInsetAdjustmentBehavior="never">
      <Image
        source={hero ? `${CDN}/${hero}` : undefined}
        style={[styles.hero, wide && styles.heroWide]}
        contentFit="cover"
        transition={200}
      />

      <View style={[styles.body, { paddingHorizontal: pad(MAX_TEXT_WIDTH) }]}>
        <NameStack name={r.name} size="display" />

        <View style={styles.statusRow}>
          <Text
            style={[
              styles.status,
              tx(styles.status),
              {
                color: !r.hours.length
                  ? color.inkSoft
                  : state.open
                    ? color.laphet
                    : color.lacquer,
              },
            ]}
          >
            {!r.hours.length
              ? t.hoursUnknown
              : state.open
              ? `${t.openNow} · ${t.closesAt(state.closesAt)}`
              : state.opensAt
                ? `${t.closed} · ${t.opensAt(state.opensAt)}`
                : t.closed}
          </Text>
          {r.priceRange ? (
            <Text style={[styles.meta, tx(styles.meta)]}>{PRICE_LABEL[r.priceRange]}</Text>
          ) : null}
          {r.halal !== 'unknown' && r.halal !== 'none' ? (
            <Text style={[styles.meta, tx(styles.meta)]}>{t.halal}</Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => openDirections(lat, lng, r.name.ja)}
            accessibilityRole="button"
          >
            <Text style={[styles.primaryBtnText, tx(styles.primaryBtnText)]}>{t.directions}</Text>
          </Pressable>

          {r.contact.phone ? (
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => Linking.openURL(`tel:${r.contact.phone}`)}
              accessibilityRole="button"
            >
              <Text style={[styles.secondaryBtnText, tx(styles.secondaryBtnText)]}>{t.call}</Text>
            </Pressable>
          ) : null}
        </View>

        {r.description ? (
          <Text style={[styles.description, tx(styles.description)]}>{pick(r.description, locale)}</Text>
        ) : null}

        {dishes.length ? (
          <Section title={t.dishes}>
            {/*
              No prices and no full menu — those go stale and cost more to
              maintain than they're worth. These are the dishes the place is
              known for, in all three languages.
            */}
            {dishes.map((tag) => (
              <View key={tag.slug} style={styles.dish}>
                <NameStack name={tag.name} size="body" />
              </View>
            ))}
            <Text style={[styles.infoOnly, tx(styles.infoOnly)]}>{t.menuNote}</Text>
          </Section>
        ) : null}

        <Section title={t.facilities}>
          {/*
            Plain labels, deliberately not Pressable. The app doesn't take
            orders or bookings — showing "Delivery" as a tappable button
            would promise something it can't do.
          */}
          <View style={styles.facilities}>
            {[
              r.hasKaraoke && t.karaoke,
              r.hasTakeout && t.takeout,
              r.hasDelivery && t.delivery,
              r.hasUberEats && t.uberEats,
              r.acceptsCards && t.cards,
              r.acceptsPaypay && t.paypay,
            ]
              .filter(Boolean)
              .map((label) => (
                <View key={String(label)} style={styles.chip}>
                  <Text style={[styles.chipText, tx(styles.chipText)]}>{label}</Text>
                </View>
              ))}
          </View>
          <Text style={[styles.infoOnly, tx(styles.infoOnly)]}>{t.infoOnly}</Text>
        </Section>

        <Section title={t.hours}>
          {!r.hours.length ? (
            <Text style={[styles.hourText, tx(styles.hourText)]}>{t.hoursUnknown}</Text>
          ) : groupByDay(r.hours).map((blocks, day) => (
            <View key={day} style={styles.hourRow}>
              <Text style={styles.day}>{DAYS_JA[day]}</Text>
              <Text style={styles.hourText}>
                {blocks.length
                  ? blocks
                      .map((b) => `${b.open.slice(0, 5)}–${b.close.slice(0, 5)}`)
                      .join('  ')
                  : '—'}
              </Text>
            </View>
          ))}
        </Section>

        <Section title={t.access}>
          <Text style={[styles.address, tx(styles.address)]}>
            {r.address.prefecture}
            {r.address.city}
            {pick(r.address.line, locale)}
          </Text>
          {r.address.station && r.address.walkMinutes != null ? (
            <Text style={[styles.station, tx(styles.station)]}>
              {r.address.station} {t.walkMinutes(r.address.walkMinutes)}
            </Text>
          ) : null}
        </Section>
      </View>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const tx = useUIText();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, tx(styles.sectionTitle)]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.paper },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { ...type.body, fontFamily: font.ja, color: color.inkSoft },

  hero: { width: '100%', height: 260, backgroundColor: color.surface },
  heroWide: { height: 380 },
  body: { paddingVertical: space.lg, paddingBottom: space.xxl },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.md,
    flexWrap: 'wrap',
  },
  status: { ...type.label, fontFamily: font.jaBold },
  meta: { ...type.label, fontFamily: font.ja, color: color.inkSoft },

  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  primaryBtn: {
    flex: 1,
    backgroundColor: color.laphet,
    paddingVertical: space.md,
    paddingHorizontal: space.sm,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { ...type.label, fontFamily: font.jaBold, color: color.paper },
  secondaryBtn: {
    flex: 1,
    backgroundColor: color.surface,
    paddingVertical: space.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  secondaryBtnText: { ...type.label, fontFamily: font.jaBold, color: color.ink },

  description: {
    ...type.body,
    fontFamily: font.ja,
    color: color.ink,
    marginTop: space.lg,
  },

  section: { marginTop: space.xxl },
  sectionTitle: {
    ...type.title,
    fontFamily: font.jaBold,
    color: color.ink,
    marginBottom: space.md,
  },

  dish: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: space.md,
    borderBottomWidth: 1,
    borderBottomColor: color.border,
    gap: space.md,
  },
  facilities: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: color.surface,
  },
  chipText: { ...type.caption, fontFamily: font.ja, color: color.ink },
  infoOnly: {
    ...type.caption,
    fontFamily: font.ja,
    color: color.inkSoft,
    marginTop: space.md,
  },

  hourRow: { flexDirection: 'row', paddingVertical: space.sm, gap: space.lg },
  day: { ...type.body, fontFamily: font.jaBold, color: color.ink, width: 24 },
  hourText: { ...type.body, fontFamily: font.ja, color: color.inkSoft },

  address: { ...type.body, fontFamily: font.ja, color: color.ink },
  station: {
    ...type.body,
    fontFamily: font.ja,
    color: color.inkSoft,
    marginTop: space.xs,
  },
});
