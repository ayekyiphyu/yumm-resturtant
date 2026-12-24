import { useCallback } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import type { StyleProp, TextStyle } from 'react-native';

import { useApp } from './AppContext';
import { LINE_HEIGHT_MY, font } from './theme';

/**
 * UI strings follow the user's language, but the styles were written for
 * Japanese. In Burmese that means the wrong font and a line-height that
 * clips the stacked marks. `tx(style)` returns the override to append:
 *
 *   <Text style={[styles.label, tx(styles.label)]}>
 *
 * It is a no-op for ja and en.
 */
export function useUIText() {
  const { locale } = useApp();
  const my = locale === 'my';

  return useCallback(
    (style: StyleProp<TextStyle>): TextStyle | undefined => {
      if (!my) return undefined;
      const s = StyleSheet.flatten(style) ?? {};
      const size = s.fontSize ?? 14;
      return {
        fontFamily: s.fontFamily === font.jaBold ? font.myBold : font.my,
        // Noto Sans Myanmar carries its own weight; a synthetic bold on top
        // smears the marks.
        fontWeight: 'normal',
        lineHeight: Math.ceil(size * LINE_HEIGHT_MY),
      };
    },
    [my],
  );
}

/** Widest a list gets on iPad (two card columns); the page centres it. */
export const MAX_LIST_WIDTH = 1000;
/** Widest a reading column gets (detail page, settings). */
export const MAX_TEXT_WIDTH = 720;

/**
 * Phone vs tablet. `wide` is iPad portrait and up; the list goes to two
 * columns there and the station grid to three or four.
 */
export function useLayout() {
  const { width } = useWindowDimensions();
  const wide = width >= 700;
  const pad = (max: number) => Math.max(wide ? 24 : 16, (width - max) / 2);
  return {
    wide,
    width,
    columns: wide ? 2 : 1,
    tileColumns: width >= 1000 ? 4 : wide ? 3 : 2,
    /** Side padding that centres a column no wider than `max`. */
    pad,
    /** Width of one list column, given the side padding and gap between. */
    columnWidth: (max: number, gap: number) => {
      const inner = width - pad(max) * 2;
      return wide ? (inner - gap) / 2 : inner;
    },
  };
}
