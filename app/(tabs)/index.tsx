import { useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin, Navigation } from 'lucide-react-native';

import { useApp } from '../../src/AppContext';
import { BrowseHeader, useBrowseFilters, useBrowseTitle } from '../../src/components/BrowseHeader';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { RestaurantCard } from '../../src/components/RestaurantCard';
import { color, font, space, type } from '../../src/theme';
import { MAX_LIST_WIDTH, useLayout, useUIText } from '../../src/ui';

/**
 * Home screen: the restaurant list.
 *
 * Sorted by real GPS distance, filterable, and fully usable offline —
 * the things that make this a native app rather than a wrapped web page.
 * The map is one tap away in the header rather than a separate tab.
 */
export default function ListScreen() {
  const { ready, t, locale, position, requestLocation } = useApp();
  const router = useRouter();
  const filters = useBrowseFilters();
  const heading = useBrowseTitle(filters);
  const tx = useUIText();
  const { columns, pad, columnWidth } = useLayout();
  const side = pad(MAX_LIST_WIDTH);
  const cellWidth = columnWidth(MAX_LIST_WIDTH, space.md);

  useEffect(() => {
    requestLocation();
  }, []);

  if (!ready) {
    return (
      <View style={styles.center}>
        <Text style={[styles.muted, tx(styles.muted)]}>{t.loading}</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title={heading.title} subtitle={heading.subtitle} />
      <FlatList
        data={filters.items}
        // numColumns can't change on a live FlatList, so remount on rotate.
        key={columns}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        keyExtractor={(item) => item.r.id}
        contentContainerStyle={[styles.list, { paddingHorizontal: side }]}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.listTop}>
            <BrowseHeader filters={filters} />
            {!position ? (
              <View style={styles.notice}>
                <Navigation color={color.inkSoft} size={14} />
                <Text style={[styles.noticeText, tx(styles.noticeText)]}>{t.noLocation}</Text>
              </View>
            ) : null}
          </View>
        }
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { ...type.body, fontFamily: font.ja, color: color.inkSoft },
  list: { paddingBottom: space.xxl },
  row: { gap: space.md },
  listTop: { paddingBottom: space.sm },
  sep: { height: space.md },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: -space.xs,
  },
  noticeText: { ...type.caption, flex: 1, fontFamily: font.ja, color: color.inkSoft },
});
