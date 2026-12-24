import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, MapPin } from 'lucide-react-native';

import { useApp } from '../../src/AppContext';
import { isMart, type Kind } from '../../src/components/BrowseHeader';
import { KindSwitch } from '../../src/components/KindSwitch';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { groupByPrefecture } from '../../src/lib/areas';
import { placeNameEn, prefectureNameEn } from '../../src/lib/placeNames';
import { color, font, radius, space, type } from '../../src/theme';
import { MAX_LIST_WIDTH, useLayout, useUIText } from '../../src/ui';

/**
 * Browse by place: prefecture, then station.
 *
 * Station is the unit people in Japan actually use to locate a restaurant,
 * so each tile is a station (or the city, when a shop has no station on
 * record). Tapping one opens just that station's shops. Search and filters
 * live on the list tab; this screen answers "what's around 駒込?".
 */
export default function AreasScreen() {
  const { bundle, t } = useApp();
  const router = useRouter();
  const [kind, setKind] = useState<Kind>('restaurant');
  const tx = useUIText();
  const { width, pad, tileColumns } = useLayout();
  const side = pad(MAX_LIST_WIDTH);
  const tileWidth = (width - side * 2 - space.sm * (tileColumns - 1)) / tileColumns;

  const shops = useMemo(
    () => (bundle?.restaurants ?? []).filter((r) => isMart(r) === (kind === 'mart')),
    [bundle, kind],
  );
  const groups = useMemo(() => groupByPrefecture(shops), [shops]);
  const accent = kind === 'mart' ? color.selectedMart : color.selectedRestaurant;
  const tint = kind === 'mart' ? color.tintMart : color.tintRestaurant;

  return (
    <View style={styles.root}>
      <ScreenHeader title={t.tabAreas} subtitle={`${t.nationwide} ${t.count(shops.length)}`} />
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: side }]}>
        <KindSwitch kind={kind} onChange={setKind} />

        {/* Without this an empty dataset renders a blank page, which looks
            like the tab didn't respond to the tap. */}
        {groups.length === 0 ? (
          <View style={styles.empty}>
            <MapPin color={color.inkSoft} size={22} />
            <Text style={[styles.muted, tx(styles.muted)]}>{t.noMatches}</Text>
          </View>
        ) : null}

        {groups.map((g) => (
          <View key={g.prefecture} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {g.prefecture}
                {prefectureNameEn(g.prefecture) ? (
                  <Text style={styles.sectionTitleEn}> ({prefectureNameEn(g.prefecture)})</Text>
                ) : null}
              </Text>
              <Text style={[styles.sectionCount, tx(styles.sectionCount)]}>
                {t.stations(g.places.length)} · {t.count(g.count)}
              </Text>
            </View>

            <View style={styles.grid}>
              {g.places.map((p) => {
                const en = placeNameEn(p.key, g.prefecture);
                return (
                <Pressable
                  key={p.key}
                  onPress={() =>
                    router.push(
                      `/area/${encodeURIComponent(p.key)}?prefecture=${encodeURIComponent(g.prefecture)}&kind=${kind}`,
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`${p.key}${en ? ` (${en})` : ''} ${t.count(p.count)}`}
                  style={({ pressed }) => [styles.tile, { width: tileWidth }, pressed && styles.tilePressed]}
                >
                  <View style={[styles.tileIcon, { backgroundColor: tint }]}>
                    <MapPin color={accent} size={16} />
                  </View>
                  <View style={styles.tileBody}>
                    <Text style={styles.tileName} numberOfLines={1}>
                      {p.key}
                    </Text>
                    {en ? (
                      <Text style={styles.tileEn} numberOfLines={2}>
                        ({en})
                      </Text>
                    ) : null}
                    <Text style={[styles.tileCount, tx(styles.tileCount)]}>{t.count(p.count)}</Text>
                  </View>
                  <ChevronRight color={color.inkSoft} size={16} />
                </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  content: { padding: space.lg, paddingBottom: space.xxl },
  section: { marginTop: space.lg },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    columnGap: space.md,
    marginBottom: space.sm,
  },
  sectionTitle: { ...type.title, fontFamily: font.jaBold, color: color.ink },
  sectionTitleEn: { ...type.label, fontFamily: font.ja, color: color.inkSoft },
  sectionCount: { ...type.caption, fontFamily: font.ja, color: color.inkSoft },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: color.paper,
  },
  tilePressed: { backgroundColor: color.surface },
  tileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBody: { flex: 1 },
  tileName: { ...type.label, fontFamily: font.jaBold, color: color.ink },
  tileEn: { fontSize: 12, lineHeight: 16, fontFamily: font.ja, color: color.inkSoft },
  tileCount: { ...type.caption, fontFamily: font.ja, color: color.inkSoft },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
  muted: { ...type.body, fontFamily: font.ja, color: color.inkSoft },
});
