import { StyleSheet, Text, View } from 'react-native';
import type { I18nText } from '../data/types';
import { LINE_HEIGHT_JA, LINE_HEIGHT_MY, color, font, space } from '../theme';

/**
 * The signature element of the app. A shop or dish name shown in all three
 * languages at once, always in the same order, always with the same weight
 * relationship: Japanese leads, English and Burmese support.
 *
 * This is deliberately NOT tied to the user's language setting. A Japanese
 * customer and a Myanmar customer need to be able to point at the same line.
 * If space is tight, reduce `size` — never drop a language.
 */

interface Props {
  name: I18nText;
  size?: 'display' | 'title' | 'body';
}

const SIZES = {
  display: { ja: 28, sub: 16 },
  title: { ja: 22, sub: 14 },
  body: { ja: 17, sub: 13 },
} as const;

export function NameStack({ name, size = 'title' }: Props) {
  const s = SIZES[size];
  const primary = name.ja ?? name.en ?? name.my ?? '';
  const showEn = name.en && name.en !== primary;
  const showMy = name.my && name.my !== primary;

  return (
    <View>
      <Text
        style={[
          styles.primary,
          { fontSize: s.ja, lineHeight: s.ja * LINE_HEIGHT_JA },
        ]}
      >
        {primary}
      </Text>

      {showEn ? (
        <Text
          style={[
            styles.secondary,
            { fontSize: s.sub, lineHeight: s.sub * LINE_HEIGHT_JA },
          ]}
        >
          {name.en}
        </Text>
      ) : null}

      {showMy ? (
        <Text
          style={[
            styles.myanmar,
            // Burmese stacks marks above and below the baseline. At Japanese
            // line-height the diacritics clip. This multiplier is not optional.
            { fontSize: s.sub, lineHeight: s.sub * LINE_HEIGHT_MY },
          ]}
        >
          {name.my}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  primary: {
    fontFamily: font.jaBold,
    color: color.ink,
  },
  secondary: {
    fontFamily: font.ja,
    color: color.inkSoft,
    marginTop: space.xs / 2,
  },
  myanmar: {
    fontFamily: font.my,
    color: color.inkSoft,
    marginTop: space.xs / 2,
    // Burmese needs a little extra room below or descenders touch the next row.
    paddingBottom: 2,
  },
});
