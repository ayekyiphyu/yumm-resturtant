/**
 * Two separate concerns, often confused:
 *
 *   UI strings  — buttons and labels. Follow the user's chosen language.
 *   Content     — shop and dish names. Come from the database and are
 *                 shown in ALL languages at once (see NameStack).
 *
 * `pick()` below is only for content that can't be stacked, like the
 * address line or a description paragraph.
 */

import { getLocales } from 'expo-localization';
import type { I18nText, Locale } from '../data/types';

export const LOCALES: Locale[] = ['ja', 'en', 'my'];

export const LOCALE_LABELS: Record<Locale, string> = {
  ja: '日本語',
  en: 'English',
  my: 'မြန်မာ',
};

export const LOCALE_FLAGS: Record<Locale, string> = {
  ja: '🇯🇵',
  en: '🇬🇧',
  my: '🇲🇲',
};

const strings = {
  ja: {
    tabList: '一覧',
    tabMap: '地図',
    allPlaces: 'ミャンマー料理店',
    nationwide: '全国',
    allMarts: 'ミャンマー食材店',
    kindRestaurants: '料理店',
    kindMarts: 'マート',
    searchPlaceholderMart: '店名・駅名・商品で検索',
    halalMeat: 'ハラル肉',
    searchPlaceholder: '店名・駅名・料理で検索',
    clear: 'クリア',
    back: '戻る',
    stations: (n: number) => `${n}駅`,
    noMatches: '条件に合うお店がありません',
    tabAreas: 'エリア',
    tabSettings: '設定',
    nearby: '近くの店',
    count: (n: number) => `${n}件`,
    filter: '絞り込み',
    openNow: '営業中',
    closedNow: '営業時間外',
    karaoke: 'カラオケあり',
    closed: '営業時間外',
    hoursUnknown: '営業時間不明',
    closingSoon: 'まもなく閉店',
    closesAt: (t: string) => `${t}まで`,
    opensAt: (t: string) => `${t}から`,
    directions: '経路',
    call: '電話',
    dishes: '主な料理',
    menuNote: 'メニュー・価格はお店でご確認ください。',
    hours: '営業時間',
    access: 'アクセス',
    photos: '写真',
    walkMinutes: (n: number) => `徒歩${n}分`,
    halal: 'ハラル対応',
    takeout: 'テイクアウト可',
    delivery: 'デリバリー可',
    uberEats: 'Uber Eats',
    cards: 'カード可',
    paypay: 'PayPay可',
    facilities: '店舗情報',
    infoOnly: '予約・注文はお店へ直接お問い合わせください。',
    noLocation: '位置情報がオフです。エリアから探せます。',
    loading: '読み込み中',
    language: '言語',
    namesNote: '店名・料理名は常に3言語で表示されます。',
    contact: 'お問い合わせ',
    contactDeveloper: '開発者に連絡する',
    reportError: '情報の誤りを報告',
    requestListing: 'お店の掲載を依頼',
    about: 'このアプリについて',
    appVersion: 'アプリ',
    dataUpdated: 'データ更新',
  },
  en: {
    tabList: 'List',
    tabMap: 'Map',
    allPlaces: 'Myanmar restaurants',
    nationwide: 'All Japan',
    allMarts: 'Myanmar grocery stores',
    kindRestaurants: 'Restaurants',
    kindMarts: 'Marts',
    searchPlaceholderMart: 'Search name, station or product',
    halalMeat: 'Halal meat',
    searchPlaceholder: 'Search name, station or dish',
    clear: 'Clear',
    back: 'Back',
    stations: (n: number) => `${n} ${n === 1 ? 'station' : 'stations'}`,
    noMatches: 'No places match those filters',
    tabAreas: 'Areas',
    tabSettings: 'Settings',
    nearby: 'Nearby',
    count: (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`,
    filter: 'Filter',
    openNow: 'Open now',
    closedNow: 'Closed now',
    karaoke: 'Karaoke',
    closed: 'Closed',
    hoursUnknown: 'Hours unknown',
    closingSoon: 'Closing soon',
    closesAt: (t: string) => `Until ${t}`,
    opensAt: (t: string) => `Opens ${t}`,
    directions: 'Directions',
    call: 'Call',
    dishes: 'Known for',
    menuNote: 'Check the menu and prices at the restaurant.',
    hours: 'Hours',
    access: 'Getting there',
    photos: 'Photos',
    walkMinutes: (n: number) => `${n} min walk`,
    halal: 'Halal options',
    takeout: 'Takeout',
    delivery: 'Delivery',
    uberEats: 'Uber Eats',
    cards: 'Cards accepted',
    paypay: 'PayPay',
    facilities: 'Good to know',
    infoOnly: 'Contact the restaurant directly to book or order.',
    noLocation: 'Location is off. You can browse by area instead.',
    loading: 'Loading',
    language: 'Language',
    namesNote: 'Shop and dish names always show in all three languages.',
    contact: 'Contact',
    contactDeveloper: 'Contact the developer',
    reportError: 'Report wrong information',
    requestListing: 'Request a shop listing',
    about: 'About this app',
    appVersion: 'App',
    dataUpdated: 'Data updated',
  },
  my: {
    tabList: 'စာရင်း',
    tabMap: 'မြေပုံ',
    allPlaces: 'မြန်မာစားသောက်ဆိုင်များ',
    nationwide: 'ဂျပန်တစ်နိုင်ငံလုံး',
    allMarts: 'မြန်မာကုန်စုံဆိုင်များ',
    kindRestaurants: 'စားသောက်ဆိုင်',
    kindMarts: 'ကုန်စုံဆိုင်',
    searchPlaceholderMart: 'ဆိုင်၊ ဘူတာ၊ ပစ္စည်း ရှာရန်',
    halalMeat: 'ဟာလာလ်အသား',
    searchPlaceholder: 'ဆိုင်၊ ဘူတာ၊ ဟင်း ရှာရန်',
    clear: 'ရှင်းရန်',
    back: 'နောက်သို့',
    stations: (n: number) => `ဘူတာ ${n} ခု`,
    noMatches: 'ကိုက်ညီသော ဆိုင်မရှိပါ',
    tabAreas: 'ဒေသ',
    tabSettings: 'ဆက်တင်',
    nearby: 'အနီးအနား',
    count: (n: number) => `${n} ဆိုင်`,
    filter: 'စစ်ထုတ်ရန်',
    openNow: 'ဖွင့်ထားသည်',
    closedNow: 'ပိတ်ထားသည်',
    karaoke: 'ကာရာအိုကေ',
    closed: 'ပိတ်ထားသည်',
    hoursUnknown: 'ဖွင့်ချိန် မသိရ',
    closingSoon: 'မကြာမီပိတ်မည်',
    closesAt: (t: string) => `${t} အထိ`,
    opensAt: (t: string) => `${t} တွင်ဖွင့်မည်`,
    directions: 'လမ်းညွှန်',
    call: 'ဖုန်းခေါ်',
    dishes: 'အထူးဟင်းများ',
    menuNote: 'မီနူးနှင့်ဈေးနှုန်းကို ဆိုင်တွင် စစ်ဆေးပါ။',
    hours: 'ဖွင့်ချိန်',
    access: 'လမ်းကြောင်း',
    photos: 'ဓာတ်ပုံ',
    walkMinutes: (n: number) => `လမ်းလျှောက် ${n} မိနစ်`,
    halal: 'ဟာလာလ်',
    takeout: 'ထုတ်ယူနိုင်သည်',
    delivery: 'ပို့ဆောင်ပေးသည်',
    uberEats: 'Uber Eats',
    cards: 'ကတ်လက်ခံသည်',
    paypay: 'PayPay',
    facilities: 'ဆိုင်အချက်အလက်',
    infoOnly: 'ကြိုတင်မှာယူရန် ဆိုင်သို့ တိုက်ရိုက်ဆက်သွယ်ပါ။',
    noLocation: 'တည်နေရာပိတ်ထားသည်။ ဒေသအလိုက် ရှာနိုင်ပါသည်။',
    loading: 'ဖွင့်နေသည်',
    language: 'ဘာသာစကား',
    namesNote: 'ဆိုင်အမည်နှင့် ဟင်းလျာအမည်များကို ဘာသာစကား ၃ မျိုးဖြင့် အမြဲပြသပါသည်။',
    contact: 'ဆက်သွယ်ရန်',
    contactDeveloper: 'ဆော့ဖ်ဝဲရေးသူကို ဆက်သွယ်ရန်',
    reportError: 'မှားယွင်းသော အချက်အလက် တိုင်ကြားရန်',
    requestListing: 'ဆိုင်ထည့်သွင်းရန် တောင်းဆိုရန်',
    about: 'ဤအက်ပ်အကြောင်း',
    appVersion: 'အက်ပ်',
    dataUpdated: 'ဒေတာ အပ်ဒိတ်',
  },
} as const;

export type Strings = (typeof strings)['ja'];

export function stringsFor(locale: Locale): Strings {
  return strings[locale] as Strings;
}

/** Device language on first launch, defaulting to Japanese. */
export function detectLocale(): Locale {
  const code = getLocales()[0]?.languageCode;
  if (code === 'my') return 'my';
  if (code === 'en') return 'en';
  return 'ja';
}

/**
 * Pick one language from a content field.
 * Fallback chain: requested -> Japanese -> English -> anything present.
 * A restaurant with no Burmese name still appears; it shows Japanese.
 */
export function pick(text: I18nText | null | undefined, locale: Locale): string {
  if (!text) return '';
  return text[locale] ?? text.ja ?? text.en ?? Object.values(text)[0] ?? '';
}
