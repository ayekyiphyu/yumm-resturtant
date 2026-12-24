/**
 * Opening hours logic.
 *
 * Two things make this less trivial than it looks:
 *   - Everything must be evaluated in Asia/Tokyo, not the device timezone.
 *     A user on a plane or with a misconfigured phone should still see
 *     correct results for a restaurant in Takadanobaba.
 *   - Many restaurants close after midnight. A block of 23:00–02:00 stored
 *     under Saturday is still open at 00:30 on Sunday.
 */

import type { OpeningBlock } from '../data/types';

export interface JstNow {
  day: number; // 0 = Sunday
  minutes: number; // minutes since midnight
}

/** Current day and time in Asia/Tokyo, independent of device timezone. */
export function nowInJst(date = new Date()): JstNow {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = Object.fromEntries(
    fmt.formatToParts(date).map((p) => [p.type, p.value]),
  );

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const day = days.indexOf(parts.weekday as string);

  // Intl can emit '24' for midnight in hour12:false — normalise it.
  const hour = Number(parts.hour) % 24;
  const minutes = hour * 60 + Number(parts.minute);

  return { day, minutes };
}

/** '22:30:00' -> 1350 */
function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export type OpenState =
  | { open: true; closesAt: string; closingSoon: boolean }
  | { open: false; opensAt: string | null };

/**
 * Whether a restaurant is open right now.
 *
 * Note: this does not account for irregular closures. Those live in the
 * `closures` table and are not yet in the export bundle — add them before
 * relying on this over a holiday period.
 */
export function getOpenState(hours: OpeningBlock[], now = nowInJst()): OpenState {
  for (const block of hours) {
    const open = toMinutes(block.open);
    const close = toMinutes(block.close);

    if (!block.nextDay) {
      if (block.day === now.day && now.minutes >= open && now.minutes < close) {
        return {
          open: true,
          closesAt: block.close.slice(0, 5),
          closingSoon: close - now.minutes <= 30,
        };
      }
    } else {
      // Block spans midnight: starts on block.day, ends the following day.
      const startedToday = block.day === now.day && now.minutes >= open;
      const endsToday = (block.day + 1) % 7 === now.day && now.minutes < close;

      if (startedToday || endsToday) {
        const remaining = endsToday
          ? close - now.minutes
          : 24 * 60 - now.minutes + close;
        return {
          open: true,
          closesAt: block.close.slice(0, 5),
          closingSoon: remaining <= 30,
        };
      }
    }
  }

  return { open: false, opensAt: nextOpening(hours, now) };
}

/** The next opening time within the coming week, as 'HH:MM'. */
function nextOpening(hours: OpeningBlock[], now: JstNow): string | null {
  let best: { inMinutes: number; time: string } | null = null;

  for (const block of hours) {
    const open = toMinutes(block.open);
    let dayGap = (block.day - now.day + 7) % 7;
    if (dayGap === 0 && open <= now.minutes) dayGap = 7;

    const inMinutes = dayGap * 24 * 60 + open - now.minutes;
    if (!best || inMinutes < best.inMinutes) {
      best = { inMinutes, time: block.open.slice(0, 5) };
    }
  }

  return best?.time ?? null;
}

/** Group blocks by weekday for the detail screen's hours table. */
export function groupByDay(hours: OpeningBlock[]): OpeningBlock[][] {
  const week: OpeningBlock[][] = [[], [], [], [], [], [], []];
  for (const block of hours) week[block.day].push(block);
  for (const day of week) day.sort((a, b) => a.open.localeCompare(b.open));
  return week;
}
