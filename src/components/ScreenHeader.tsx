import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import { color, font, space, type } from '../theme';
import { MAX_LIST_WIDTH, useLayout, useUIText } from '../ui';

/**
 * Gold title bar at the top of each screen. It runs up under the status bar,
 * so screens using it should not add their own top safe-area padding.
 * Pass `onBack` on pushed screens to show a back button.
 */
export function ScreenHeader({
  title,
  titleEn,
  subtitle,
  onBack,
  backLabel,
  maxWidth = MAX_LIST_WIDTH,
}: {
  title: string;
  /** English name shown under the title, e.g. (Komagome Station). */
  titleEn?: string | null;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  /** Match the content column below so the title lines up on iPad. */
  maxWidth?: number;
}) {
  const insets = useSafeAreaInsets();
  const tx = useUIText();
  const { pad } = useLayout();
  const side = pad(maxWidth);
  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top + space.md, paddingHorizontal: side },
      ]}
    >
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          hitSlop={12}
          style={styles.back}
        >
          <ChevronLeft color={color.onChrome} size={28} />
        </Pressable>
      ) : null}
      <Text style={[styles.title, tx(styles.title)]}>{title}</Text>
      {titleEn ? <Text style={styles.titleEn}>({titleEn})</Text> : null}
      {subtitle ? <Text style={[styles.subtitle, tx(styles.subtitle)]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: color.chrome,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
  back: { marginLeft: -space.sm, marginBottom: space.xs, alignSelf: 'flex-start' },
  title: { ...type.display, fontFamily: font.jaBold, color: color.onChrome },
  titleEn: { ...type.label, fontFamily: font.jaBold, color: color.onChrome },
  subtitle: {
    ...type.label,
    fontWeight: '400',
    fontFamily: font.ja,
    color: color.onChromeSoft,
  },
});
