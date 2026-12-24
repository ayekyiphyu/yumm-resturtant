import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Store, Utensils } from 'lucide-react-native';

import { useApp } from '../AppContext';
import type { Kind } from './BrowseHeader';
import { color, font, radius, space, type } from '../theme';
import { useUIText } from '../ui';

/**
 * 料理店 / マート switch. Each side keeps its own colour — green for
 * restaurants, red for marts — solid when selected, a pale tint otherwise.
 */
export function KindSwitch({ kind, onChange }: { kind: Kind; onChange: (k: Kind) => void }) {
  const { t } = useApp();
  const tx = useUIText();

  return (
    <View style={styles.segment} accessibilityRole="tablist">
      {(['restaurant', 'mart'] as const).map((k) => {
        const active = kind === k;
        const Icon = k === 'mart' ? Store : Utensils;
        const strong = k === 'mart' ? color.selectedMart : color.selectedRestaurant;
        const tint = k === 'mart' ? color.tintMart : color.tintRestaurant;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segmentItem, { backgroundColor: active ? strong : tint }]}
          >
            <Icon color={active ? color.paper : strong} size={18} />
            <Text
              numberOfLines={1}
              style={[
                styles.segmentText,
                { color: strong },
                active && styles.segmentTextActive,
                tx([styles.segmentText, active && styles.segmentTextActive]),
              ]}
            >
              {k === 'mart' ? t.kindMarts : t.kindRestaurants}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    gap: space.sm,
    marginBottom: space.md,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.md,
  },
  segmentText: { ...type.label, flexShrink: 1, fontWeight: '400', fontFamily: font.ja, color: color.inkSoft },
  segmentTextActive: { fontFamily: font.jaBold, fontWeight: '700', color: color.paper },
});
