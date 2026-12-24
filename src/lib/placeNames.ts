/**
 * English names for the stations, cities and prefectures on the エリア tab,
 * shown next to the Japanese: 駒込駅 (Komagome Station).
 *
 * Romanised the way the operators and cities write them (no macrons, so
 * 大塚 is Otsuka). A few names read differently by region — 日本橋 is
 * Nihombashi in Tokyo but Nippombashi in Osaka — so a `prefecture/name`
 * entry wins over the plain name. Add a line here when a new place shows up;
 * places without an entry simply show no English.
 */

const PLACES: Record<string, string> = {
  // Stations
  'つきのわ駅': 'Tsukinowa Station',
  '三宮駅': 'Sannomiya Station',
  '三河島駅': 'Mikawashima Station',
  '九条駅': 'Kujo Station',
  '亀戸駅': 'Kameido Station',
  '伏見駅': 'Fushimi Station',
  '佐賀駅': 'Saga Station',
  '保土ケ谷駅': 'Hodogaya Station',
  '函館駅前駅': 'Hakodate-ekimae Station',
  '初台駅': 'Hatsudai Station',
  '別府駅': 'Beppu Station',
  '北千住駅': 'Kita-Senju Station',
  '北岡崎駅': 'Kita-Okazaki Station',
  '十条駅': 'Jujo Station',
  '千葉駅': 'Chiba Station',
  '南福岡駅': 'Minami-Fukuoka Station',
  '四谷三丁目駅': 'Yotsuya-sanchome Station',
  '国際センター駅': 'Kokusai Center Station',
  '大井町駅': 'Oimachi Station',
  '大垣駅': 'Ogaki Station',
  '大塚駅': 'Otsuka Station',
  '大塚駅前駅': 'Otsuka-ekimae Station',
  '大森駅': 'Omori Station',
  '宇多津駅': 'Utazu Station',
  '安里駅': 'Asato Station',
  '小作駅': 'Ozaku Station',
  '川口駅': 'Kawaguchi Station',
  '川口駅・西川口駅': 'Kawaguchi / Nishi-Kawaguchi Station',
  '川名駅': 'Kawana Station',
  '巣鴨新田駅': 'Sugamo-shinden Station',
  '巣鴨駅': 'Sugamo Station',
  '幕張駅': 'Makuhari Station',
  '庄内通駅': 'Shonai-dori Station',
  '弁天町駅': 'Bentencho Station',
  '恵比寿駅': 'Ebisu Station',
  '恵美須町駅': 'Ebisucho Station',
  '成島駅': 'Narushima Station',
  '新三河島駅': 'Shin-Mikawashima Station',
  '新前橋駅': 'Shin-Maebashi Station',
  '新豊田駅': 'Shin-Toyota Station',
  '日暮里駅': 'Nippori Station',
  '日本橋駅': 'Nihombashi Station',
  '東中津駅': 'Higashi-Nakatsu Station',
  '東中野駅': 'Higashi-Nakano Station',
  '東十条駅': 'Higashi-Jujo Station',
  '東新宿駅': 'Higashi-Shinjuku Station',
  '栄駅': 'Sakae Station',
  '桃谷駅': 'Momodani Station',
  '桜木町駅': 'Sakuragicho Station',
  '武蔵小杉駅': 'Musashi-Kosugi Station',
  '池袋駅': 'Ikebukuro Station',
  '沢ノ町駅': 'Sawanocho Station',
  '沼津駅': 'Numazu Station',
  '浅間町駅': 'Sengencho Station',
  '湘南台駅': 'Shonandai Station',
  '牛込柳町駅': 'Ushigome-yanagicho Station',
  '田町駅': 'Tamachi Station',
  '田端駅': 'Tabata Station',
  '町屋駅': 'Machiya Station',
  '目白駅': 'Mejiro Station',
  '矢場町駅': 'Yabacho Station',
  '知立駅': 'Chiryu Station',
  '稲荷町駅': 'Inaricho Station',
  '竹ノ塚駅': 'Takenotsuka Station',
  '花園町駅': 'Hanazonocho Station',
  '茂林寺前駅': 'Morinjimae Station',
  '萩ノ茶屋駅': 'Haginochaya Station',
  '葭川公園駅': 'Yoshikawa-koen Station',
  '蕨駅': 'Warabi Station',
  '行徳駅': 'Gyotoku Station',
  '西大井駅': 'Nishi-Oi Station',
  '谷町九丁目駅': 'Tanimachi Kyuchome Station',
  '赤土小学校前駅': 'Akado-shogakko-mae Station',
  '近鉄日本橋駅': 'Kintetsu-Nippombashi Station',
  '都島駅': 'Miyakojima Station',
  '防府駅': 'Hofu Station',
  '静岡駅': 'Shizuoka Station',
  '館林駅': 'Tatebayashi Station',
  '駒ケ林駅': 'Komagabayashi Station',
  '駒込駅': 'Komagome Station',
  '高岳駅': 'Takaoka Station',
  '高田馬場駅': 'Takadanobaba Station',
  '鶯谷駅': 'Uguisudani Station',

  // Cities and wards, used when a shop has no station on record
  '別府市': 'Beppu City',
  '大阪市中央区': 'Chuo Ward, Osaka',
  '大阪市西区': 'Nishi Ward, Osaka',
  '大阪市西成区': 'Nishinari Ward, Osaka',
  '尼崎市': 'Amagasaki City',
  '新宿区': 'Shinjuku City',
  '新座市': 'Niiza City',
  '比企郡嵐山町': 'Ranzan Town',
  '江戸川区': 'Edogawa City',
  '豊島区': 'Toshima City',
  '館林市': 'Tatebayashi City',

  // Regional readings
  '大阪府/日本橋駅': 'Nippombashi Station',
  '広島県/稲荷町駅': 'Inarimachi Station',
};

const PREFECTURES: Record<string, string> = {
  '北海道': 'Hokkaido',
  '東京都': 'Tokyo',
  '大阪府': 'Osaka',
  '神奈川県': 'Kanagawa',
  '埼玉県': 'Saitama',
  '千葉県': 'Chiba',
  '群馬県': 'Gunma',
  '静岡県': 'Shizuoka',
  '愛知県': 'Aichi',
  '岐阜県': 'Gifu',
  '兵庫県': 'Hyogo',
  '広島県': 'Hiroshima',
  '山口県': 'Yamaguchi',
  '香川県': 'Kagawa',
  '福岡県': 'Fukuoka',
  '佐賀県': 'Saga',
  '大分県': 'Oita',
  '沖縄県': 'Okinawa',
};

/** English for a station or city on the エリア tab, or null if not listed. */
export function placeNameEn(name: string, prefecture?: string): string | null {
  return (prefecture && PLACES[`${prefecture}/${name}`]) || PLACES[name] || null;
}

export function prefectureNameEn(prefecture: string): string | null {
  return PREFECTURES[prefecture] ?? null;
}
