/**
 * Design tokens. See section 5 of the design doc.
 * Grounded in Myanmar tea shop colours — enamel green, thanaka gold,
 * lacquer red. Deliberately not muted.
 */

export const color = {
  ink: '#1C1B19',
  inkSoft: '#6B6660',
  paper: '#FFFFFF',
  surface: '#F2EFE9',
  border: '#E3DED4',

  laphet: '#2E6B3E', // primary — buttons, open pins, active tab
  jade: '#4DA88C', // secondary — tags, links
  thanaka: '#E8C25A', // accent — signature dish, verified badge
  lacquer: '#C0362C', // STATUS ONLY — closed, holiday. Never decoration.

  // Screen chrome: dark red header and tab bar over a light red page.
  // Deeper than selectedMart so a selected マート button still stands apart.
  canvas: '#FDEEEC', // page background (light red)
  chrome: '#7A1F1A', // header + tab bar
  onChrome: '#FFFFFF', // 10.3:1 — titles, back arrow
  onChromeSoft: '#F2D3CC', // 7.3:1 — subtitles, inactive tabs
  onChromeAccent: '#E8C25A', // 6.0:1 — active tab (thanaka gold)
  // Selected 料理店 / マート button. White text: 9.2:1 and 8.4:1. The red is
  // darker than lacquer so a selected マート never reads as "closed".
  selectedRestaurant: '#1C2B45', // navy; white on it is 14.2:1
  selectedMart: '#8E2A22',
  // Unselected: a light tint of the same colour, text in the dark shade
  // (11.0:1 and 5.7:1), so each button keeps its identity either way.
  // The mart tint is deeper than the page so it doesn't vanish on light red.
  tintRestaurant: '#DCE3F0',
  tintMart: '#F0CCC6',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

/** Soft lift for white cards on the page background. */
export const shadow = {
  shadowColor: '#1C1B19',
  shadowOpacity: 0.07,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
} as const;

/** Type scale: 28 / 22 / 17 / 15 / 13 */
export const type = {
  display: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const },
  title: { fontSize: 22, lineHeight: 30, fontWeight: '700' as const },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '400' as const },
  label: { fontSize: 15, lineHeight: 21, fontWeight: '500' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
} as const;

/**
 * Burmese script stacks diacritics above and below the baseline and clips
 * at Japanese line-heights. Always use this multiplier for `my` text.
 */
export const LINE_HEIGHT_MY = 1.6;
export const LINE_HEIGHT_JA = 1.4;

export const font = {
  ja: 'ZenKakuGothicNew_400Regular',
  jaBold: 'ZenKakuGothicNew_700Bold',
  my: 'NotoSansMyanmar_400Regular',
  myBold: 'NotoSansMyanmar_700Bold',
} as const;
