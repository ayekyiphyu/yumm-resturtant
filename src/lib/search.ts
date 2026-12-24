import type { Restaurant, Tag } from '../data/types';

/**
 * Search across three scripts.
 *
 * The Japanese part is the fiddly bit. Someone looking for ヤンゴン食堂 may
 * type やんごん in hiragana without switching input mode, or ﾔﾝｺﾞﾝ in
 * half-width kana, or Yangon in romaji. The first two are the same word to
 * a person and different strings to a computer, so normalise before matching.
 *
 * Romaji -> kana is NOT handled here. That needs a conversion table and is
 * only worth adding if users actually ask for it.
 */

/** hiragana -> katakana, full-width ASCII -> half-width, lowercase. */
export function normalize(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60),
    )
    .replace(/[\uFF01-\uFF5E]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) - 0xfee0),
    )
    .replace(/\s+/g, '');
}

/** Everything about a restaurant that should be searchable, pre-normalised. */
function haystack(r: Restaurant, tags: Tag[]): string {
  const tagNames = r.tags
    .map((slug) => tags.find((t) => t.slug === slug))
    .filter(Boolean)
    .flatMap((t) => [t!.name.ja, t!.name.en, t!.name.my, t!.slug]);

  return normalize(
    [
      r.name.ja,
      r.name.en,
      r.name.my,
      r.address.station,
      r.address.city,
      r.address.prefecture,
      r.address.line.ja,
      ...tagNames,
    ]
      .filter(Boolean)
      .join(' '),
  );
}

/**
 * Build the index once per dataset rather than per keystroke. At under 100
 * restaurants this is fast either way, but it keeps typing smooth as the
 * list grows.
 */
export function buildSearchIndex(
  restaurants: Restaurant[],
  tags: Tag[],
): Map<string, string> {
  const index = new Map<string, string>();
  for (const r of restaurants) index.set(r.id, haystack(r, tags));
  return index;
}

export function matches(
  r: Restaurant,
  query: string,
  index: Map<string, string>,
): boolean {
  const q = normalize(query);
  if (!q) return true;
  return (index.get(r.id) ?? '').includes(q);
}
