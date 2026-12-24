import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MapPin } from 'lucide-react-native';

import { useApp } from '../../src/AppContext';
import { isMart } from '../../src/components/BrowseHeader';
import { RestaurantCard } from '../../src/components/RestaurantCard';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { placeKey } from '../../src/lib/areas';
import { placeNameEn } from '../../src/lib/placeNames';
import { distanceMeters } from '../../src/lib/geo';
import { color, font, space, type } from '../../src/theme';
import { MAX_LIST_WIDTH, useLayout, useUIText } from '../../src/ui';

/** One station's shops, opened from a tile on the エリア tab. */
export default function AreaScreen() {
  const { key, prefecture, kind } = useLocalSearchParams<{
    key: string;
    prefecture?: string;
    kind?: string;
  }>();
  const { bundle, t, locale, position } = useApp();
  const router = useRouter();
  const mart = kind === 'mart';
  const tx = useUIText();
  const { columns, pad, columnWidth } = useLayout();
  const side = pad(MAX_LIST_WIDTH);
  const cellWidth = columnWidth(MAX_LIST_WIDTH, space.md);

  const items = useMemo(() => {
    const list = (bundle?.restaurants ?? []).filter(
      (r) =>
        placeKey(r) === key &&
        (!prefecture || r.address.prefecture === prefecture) &&
        isMart(r) === mart,
    );
    const withDistance = list.map((r) => ({
      r,
      d: position ? distanceMeters(position, { lat: r.coords[1], lng: r.coords[0] }) : undefined,
    }));
    return position ? withDistance.sort((a, b) => (a.d ?? 0) - (b.d ?? 0)) : withDistance;
  }, [bundle, key, prefecture, mart, position]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/areas'));

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={key ?? ''}
        titleEn={key ? placeNameEn(key, prefecture) : null}
        subtitle={`${prefecture ?? ''} · ${mart ? t.kindMarts : t.kindRestaurants} ${t.count(items.length)}`}
        onBack={back}
        backLabel={t.back}
      />
      <FlatList
        data={items}
        key={columns}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        keyExtractor={(item) => item.r.id}
        contentContainerStyle={[styles.list, { paddingHorizontal: side }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MapPin color={color.inkSoft} size={22} />
            <Text style={[styles.muted, tx(styles.muted)]}>{t.noMatches}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ width: cellWidth }}>
            <RestaurantCard
              restaurant={item.r}
              locale={locale}
              distance={item.d}
              inStation
              onPress={() => router.push(`/restaurant/${item.r.slug}`)}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  list: { paddingTop: space.lg, paddingBottom: space.xxl },
  row: { gap: space.md },
  sep: { height: space.md },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
  muted: { ...type.body, fontFamily: font.ja, color: color.inkSoft },
});
