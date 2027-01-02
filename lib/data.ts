// 施設データの読み込みと、ページから使う集計。
//
// ⚠️ このファイルに「たぶんこうだろう」を書かない。
//    data/facilities.json は各ブランドの公式サイトから取った値で、
//    載っていない項目は null のまま入っている。null は null のまま扱い、
//    ページ側で「公式サイトに記載なし」と出す。
import raw from '../data/facilities.json'
import officialChecks from '../data/official-checks.json'

export type Facility = {
  /**
   * indoor = 屋内シミュレーションゴルフ / range = 屋外練習場＋弾道計測
   * lesson = コーチ付き・完全予約制のインドアゴルフスクール（弾道測定機あり）
   * ⚠️ lesson を indoor に混ぜない。自由に打ちに行きたい人と教わりたい人では目的が違う。
   */
  segment: 'indoor' | 'range' | 'lesson'
  brand: string | null
  brand_slug: string | null
  slug: string
  name: string
  pref: string | null
  zip: string | null
  address: string | null
  /** 出典の住所が区再編前の区名だったときの原文（address は現在の区名に直したもの） */
  address_as_published?: string
  access: string | null
  tel: string | null
  hours: string | null
  open_24h: boolean | null
  closed: string | null
  /** 打席・個室の表記そのまま（「半個室3打席＋完全個室VIP1打席」等） */
  bays: string | null
  bays_num: number | null
  private_room: boolean | null
  parking: string | null
  monthly_fee: string | null
  /** 屋外練習場のトップトレーサー利用料（月会費ではない） */
  usage_fee?: string | null
  equipment: string | null
  distance_yard?: number | null
  /** false = オープン準備中。営業中の店舗と混ぜて数えない */
  open: boolean
  /** 2026-12-07 公式で営業終了が案内された日（YYYY-MM-DD）。official-checks.json の ended から入る。
   *  ある施設は営業中の件数・一覧（OPEN_FACILITIES）から外し、施設ページは注記つきで残す */
  ended?: string
  /** 2026-12-19 閉店のお知らせが無く、公式の店舗一覧から外れただけの施設の表記（例「2026年12月19日時点で公式の店舗一覧に掲載なし」）。
   *  ある施設はエリア頁の「（◯年◯月◯日営業終了）」の代わりにこれを出す（ended は確認した日） */
  endedText?: string
  official: string | null
  source_url: string
  fetched_at: string
  /** 料金だけを fetched_at より後に公式で確認し直した日。ある施設だけ */
  fee_checked?: string
  /** 施設の公式サイトを人が開いて確認した値（data/official-checks.json）。ある施設だけ */
  official_check?: OfficialCheck
}

export type OfficialCheck = {
  checked: string
  url: string
  values?: Partial<Pick<Facility, 'tel' | 'hours' | 'closed' | 'bays' | 'bays_num' | 'access' | 'parking' | 'usage_fee' | 'monthly_fee'>>
  corrections?: string[]
  /** 2026-12-23 公式サイトのURLが出典（GDO 一覧）の記載から変わった施設。「公式サイトを見る」のリンク先を差し替える */
  official?: string
  quick?: { k: string; v: string }[]
  quick_note?: string
  /** 2026-11-13 施設名＋地名＋料金の title（施設名の検索で着地する練習場など、ある施設だけ）。「｜SIM GOLF SEARCH」は layout が付ける */
  title?: string
  /** 2026-11-12 検索結果の説明文（料金の答え・確認日）。ある施設だけ。160字以内 */
  description?: string
  /** 2026-11-05 ブランド一覧・同じ地域の店など、冒頭に置く導線。ある施設だけ */
  jumps?: { lead: string; links: { href: string; label: string }[] }[]
  /** 2026-12-02 公式のお知らせで案内されている受付状況など（新規入会の一時停止 等）。ある施設だけ冒頭に出す */
  notice?: string
  /** 2026-12-07 公式のお知らせで案内された営業終了日（YYYY-MM-DD）。ある施設だけ */
  ended?: string
  /** 2026-12-19 お知らせが無く公式の店舗一覧から外れただけの場合の表記（ended は確認した日にする）。チキンゴルフ 豊橋・岡山 */
  endedText?: string
  /** 2026-12-28 基本情報の「駐車場」の表示だけに使う公式値（GDO 由来で parking が null の練習場）。parking は動かさない＝絞り込み・/data/ の件数に入れない */
  parking_display?: string
  /** 2026-12-31 基本情報の「弾道計測の利用料」の表示だけに使う公式値（GDO の「無料」と食い違う練習場）。usage_fee は動かさない＝「計測無料」の件数・一覧は変わらない */
  usage_fee_display?: string
  /** 2027-01-02 基本情報の表示だけに使う公式値（GDO 由来で hours などが null の練習場）。hours などは動かさない＝/data/ の件数・絞り込みに入れない */
  display?: Partial<Record<'hours' | 'closed' | 'access', string>>
  /** 2026-12-28 open:false のまま営業を始めた店の開業日（例: 2026年12月9日プレオープン）。エリア・ブランド頁の「開業準備中」の節に添える */
  opened?: string
}

// 2026-11-03 GDO 由来の練習場（トップトレーサー）は営業時間・料金が null で、電話番号の誤りもあった（加藤農園）。
// 公式サイトで確認した値を facilities.json の上に重ねる（collector・build を再実行しても消えないよう別ファイル）。
const CHECKS = officialChecks as unknown as Record<string, OfficialCheck>
export const FACILITIES: Facility[] = (raw as { facilities: Facility[] }).facilities.map((f) => {
  const c = CHECKS[f.slug]
  return c && typeof c === 'object' && 'checked' in c
    ? { ...f, ...(c.values ?? {}), official_check: c, ...(c.official ? { official: c.official } : {}), ...(c.ended ? { ended: c.ended } : {}), ...(c.endedText ? { endedText: c.endedText } : {}) }
    : f
})
/** 施設に専用・提携の駐車場があるか。カードの「駐車場」と条件ページで同じ判定を使う。
 *  「駐車場はございません。周辺のコインパーキングを…」（HYPERION・2026-10-16）のような否定と、
 *  近隣・付近・周辺のコインパーキング案内は「あり」に数えない。 */
export function hasOwnParking(f: { parking: string | null }): boolean {
  const p = f.parking
  if (!p) return false
  // 「専用駐車場無し」「駐車場はございません」「専用及び提携駐車場はありません」
  // ⚠️ 文中の「無人時間帯の配布はございません」（ZEN GOLF の提携駐車場）は駐車場の否定ではない
  // 2026-12-22 「無料駐車場あり」「無料4台」を否定に数えていた（`/^無/`）118件を直す＝「無料」は否定ではない
  // 2026-12-26 「駐車場あり（台数の記載なし）」の「なし」は台数の話＝否定に数えない（公式で確認した9件）
  if (/^無(?!料)|なし|無し/.test(p.replace(/（台数[^）]*記載なし）/g, ''))) return false
  // CLUB19 山形宮町「無料でご利用いただける駐車場が目の前にあります」は店の駐車場とは書いていない（12/22 公式 FAQ）＝数えない
  if (/駐車場が目の前にあり/.test(p)) return false
  if (/駐車場[^。■※]*(ございません|ありません)/.test(p)) return false
  // 建物内の有料駐車場・提携駐車場は、周辺のコインパーキング案内が併記されていても「あり」（「非提携」は除く）
  if (/建物内|敷地内|併設|(?<!非)提携/.test(p)) return true
  // 2026-12-26 自前の駐車場の台数に続く「満車時は近隣の駐車場へ」「空きがない場合は…」の案内と、契約駐車場は「あり」（公式で確認した6件）
  if (/\d\s*台|[０-９]台/.test(p) && /満車|空きがない/.test(p)) return true
  if (/契約駐車場あり/.test(p)) return true
  return !/近隣|近く|付近|周辺/.test(p)
}

export const GENERATED_AT: string = (raw as { generated_at: string }).generated_at

export const SITE = {
  name: 'SIM GOLF SEARCH',
  // ⚠️ ドメイン確定後にここだけ差し替える。canonical・sitemap・構造化データが全てここを見る。
  origin: 'https://golf-simulate.com',
  description:
    '全国のシミュレーションゴルフ施設を、公式サイトの情報で比較できる検索サイトです。個室の有無・打席数・24時間営業・駐車場・計測機器を、出典を明記して掲載しています。',
}

/** 都道府県 → URL用スラッグ。47件を固定で持つ（自動生成しない＝誤りが混ざらない） */
export const PREF_SLUG: Record<string, string> = {
  北海道: 'hokkaido', 青森県: 'aomori', 岩手県: 'iwate', 宮城県: 'miyagi',
  秋田県: 'akita', 山形県: 'yamagata', 福島県: 'fukushima', 茨城県: 'ibaraki',
  栃木県: 'tochigi', 群馬県: 'gunma', 埼玉県: 'saitama', 千葉県: 'chiba',
  東京都: 'tokyo', 神奈川県: 'kanagawa', 新潟県: 'niigata', 富山県: 'toyama',
  石川県: 'ishikawa', 福井県: 'fukui', 山梨県: 'yamanashi', 長野県: 'nagano',
  岐阜県: 'gifu', 静岡県: 'shizuoka', 愛知県: 'aichi', 三重県: 'mie',
  滋賀県: 'shiga', 京都府: 'kyoto', 大阪府: 'osaka', 兵庫県: 'hyogo',
  奈良県: 'nara', 和歌山県: 'wakayama', 鳥取県: 'tottori', 島根県: 'shimane',
  岡山県: 'okayama', 広島県: 'hiroshima', 山口県: 'yamaguchi', 徳島県: 'tokushima',
  香川県: 'kagawa', 愛媛県: 'ehime', 高知県: 'kochi', 福岡県: 'fukuoka',
  佐賀県: 'saga', 長崎県: 'nagasaki', 熊本県: 'kumamoto', 大分県: 'oita',
  宮崎県: 'miyazaki', 鹿児島県: 'kagoshima', 沖縄県: 'okinawa',
}
export const SLUG_PREF: Record<string, string> = Object.fromEntries(
  Object.entries(PREF_SLUG).map(([k, v]) => [v, k])
)

/** 地方のまとまり。TOPと都道府県一覧で使う */
export const REGIONS: { name: string; prefs: string[] }[] = [
  { name: '北海道・東北', prefs: ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県'] },
  { name: '関東', prefs: ['茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県'] },
  { name: '甲信越・北陸', prefs: ['新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県'] },
  { name: '東海', prefs: ['岐阜県', '静岡県', '愛知県', '三重県'] },
  { name: '近畿', prefs: ['滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県'] },
  { name: '中国・四国', prefs: ['鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県'] },
  { name: '九州・沖縄', prefs: ['福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'] },
]

/**
 * 郵便番号の表示用整形。data/facilities.json は公式の表記のまま（ハイフン無し7桁・全角「ｰ」混在）。
 * データは変えず、画面と構造化データでだけ「123-4567」にそろえる。7桁にならないものは手を加えない。
 */
export const formatZip = (zip: string | null): string | null => {
  if (!zip) return null
  const digits = zip
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[-‐－―ｰー−]/g, '')
  return /^\d{7}$/.test(digits) ? `${digits.slice(0, 3)}-${digits.slice(3)}` : zip
}

// 2026-12-07 営業終了（ended）の施設も営業中から外す（ページは残す・開業準備中とは別扱い）
export const OPEN_FACILITIES = FACILITIES.filter((f) => f.open && !f.ended)

export const byPref = (pref: string): Facility[] =>
  OPEN_FACILITIES.filter((f) => f.pref === pref)

export const byBrand = (brandSlug: string): Facility[] =>
  OPEN_FACILITIES.filter((f) => f.brand_slug === brandSlug)

export const bySlug = (slug: string): Facility | undefined =>
  FACILITIES.find((f) => f.slug === slug)

/** 掲載のある都道府県だけ。0件の県はページを作らない（中身のないページを増やさない） */
export const activePrefs = (): string[] =>
  Object.keys(PREF_SLUG).filter((p) => byPref(p).length > 0)

export type Brand = {
  slug: string
  name: string
  count: number
  prefs: string[]
  /** そのブランドで公式が公開している項目（ページで「何が比較できるか」を正直に出すため） */
  has: { hours: boolean; bays: boolean; parking: boolean; monthlyFee: boolean; access: boolean }
}

export const brands = (): Brand[] => {
  const map = new Map<string, Facility[]>()
  for (const f of OPEN_FACILITIES) {
    if (!f.brand_slug) continue
    const k = f.brand_slug
    map.set(k, [...(map.get(k) ?? []), f])
  }
  return [...map.entries()]
    .map(([slug, fs]) => ({
      slug,
      name: fs[0].brand as string,
      count: fs.length,
      prefs: [...new Set(fs.map((f) => f.pref).filter(Boolean) as string[])],
      has: {
        hours: fs.some((f) => f.hours),
        bays: fs.some((f) => f.bays),
        parking: fs.some((f) => f.parking),
        monthlyFee: fs.some((f) => f.monthly_fee),
        access: fs.some((f) => f.access),
      },
    }))
    .sort((a, b) => b.count - a.count)
}

/** 絞り込みの軸。実データで判定できるものだけを置く */
export const FEATURES: { slug: string; label: string; note: string; match: (f: Facility) => boolean }[] = [
  {
    slug: 'private-room',
    label: '個室で打てる',
    note: '公式サイトに個室・半個室の記載がある施設',
    match: (f) => f.private_room === true || /個室/.test(f.bays ?? ''),
  },
  {
    slug: 'open-24h',
    label: '24時間営業',
    note: '公式サイトに24時間営業と明記されている施設',
    match: (f) => f.open_24h === true,
  },
  {
    slug: 'parking',
    label: '駐車場あり',
    note: '公式サイトに駐車場の記載がある施設（近隣のコインパーキングのみの案内は除く）',
    // 「店舗周辺にコインパーキングあり」「付近に有料駐車場あり」「専用駐車場無し（周辺にコインパーキング有）」が
    // 駐車場ありに数えられていた（2026-10-07、52件）。近隣・近く と同じ意味の語も除く
    match: (f) => hasOwnParking(f),
  },
  {
    slug: 'free-trace',
    label: '弾道計測が無料で使える',
    note: 'トップトレーサー・レンジの利用料が無料と公表されている練習場',
    match: (f) => f.segment === 'range' && f.usage_fee === '無料',
  },
]

export const byFeature = (slug: string): Facility[] => {
  const ft = FEATURES.find((x) => x.slug === slug)
  return ft ? OPEN_FACILITIES.filter(ft.match) : []
}

/** 政令指定都市。区まで切り出すのはこの20市だけ（「蕨市塚越…115区」のような部屋番号を区と読まない） */
const DESIGNATED = new Set([
  '札幌市', '仙台市', 'さいたま市', '千葉市', '横浜市', '川崎市', '相模原市', '新潟市', '静岡市',
  '浜松市', '名古屋市', '京都市', '大阪市', '堺市', '神戸市', '岡山市', '広島市', '北九州市',
  '福岡市', '熊本市',
])

/**
 * 住所（都道府県を除いた部分）から [市区町村, 政令市の区] を切り出す。
 *
 * ⚠️ 以前は /^(.+?[市区町村])/ の最短一致で、名前の途中の「村」「市」で切れていた
 *    （武蔵村山市→「武蔵村」・東村山市→「東村」・廿日市市→「廿日市」・野々市市→「野々市」、2026-10-12 修正）。
 *    市区町村名は「市」「区」をまたがない、として切る。名前に「市」を含む市だけ表で持つ。
 */
function municipality(f: Facility): [string | null, string | null] {
  if (!f.address || !f.pref) return [null, null]
  const rest = f.address.replace(f.pref, '').trim()
  for (const ex of ['四日市市', '廿日市市', '野々市市']) {
    if (rest.startsWith(ex)) return [ex, null]
  }
  const gun = rest.match(/^([^市区]*?郡[^市区]+?[町村])/)
  if (gun) return [gun[1], null]
  const city = rest.match(/^(市?[^市区]+?市)/)
  if (city) {
    const c = city[1]
    if (!DESIGNATED.has(c)) return [c, null]
    const w = rest.slice(c.length).match(/^([^市区町村]+?区)/)
    return [c, w ? c + w[1] : null]
  }
  const m = rest.match(/^([^市区]+?区)/) || rest.match(/^([^市区]+?[町村])/)
  return [m ? m[1] : null, null]
}

/** 住所から市区町村を切り出す。エリアページの見出しに使う */
export const cityOf = (f: Facility): string | null => municipality(f)[0]

/**
 * 政令指定都市は「区」まで切り出す。
 * 横浜市は78施設中23件あり、市でひとまとめにすると「横浜市のどこ」が分からない。
 * 検索も「戸塚 ゴルフシミュレーター」のように区や駅の単位で来ている（GSC実測）。
 */
export const wardOf = (f: Facility): string | null => {
  const [c, w] = municipality(f)
  return w ?? c
}

/**
 * 市区町村ページのURL。
 *
 * ⚠️ 読みは1件ずつ確認して表で持つ。機械音訳はこのサイトで失敗している
 *    （郵便番号のカナから作ると 三宿→mishu / 新宿→shinju になった）。
 * ⚠️ 政令指定都市の区は市名を頭に付ける。青葉区は横浜市にも仙台市にもあり、
 *    区名だけだと将来ぶつかる。
 */
export const CITY_SLUG: Record<string, string> = {
  '大田区': 'ota', '船橋市': 'funabashi', '横浜市都筑区': 'yokohama-tsuzuki',
  '川崎市中原区': 'kawasaki-nakahara', '世田谷区': 'setagaya', '品川区': 'shinagawa',
  '杉並区': 'suginami', '厚木市': 'atsugi', '足立区': 'adachi', '藤沢市': 'fujisawa',
  '江戸川区': 'edogawa', '柏市': 'kashiwa', '町田市': 'machida', '調布市': 'chofu',
  '横浜市旭区': 'yokohama-asahi', '所沢市': 'tokorozawa', 'いわき市': 'iwaki',
  '墨田区': 'sumida', '中央区': 'chuo', '横浜市青葉区': 'yokohama-aoba',
  '横浜市戸塚区': 'yokohama-totsuka', '板橋区': 'itabashi', '新宿区': 'shinjuku',
  '港区': 'minato', '福岡市早良区': 'fukuoka-sawara', 'つくば市': 'tsukuba',
  'さいたま市緑区': 'saitama-midori', '草加市': 'soka', '八王子市': 'hachioji',
  '横浜市中区': 'yokohama-naka', '千葉市中央区': 'chiba-chuo',
  '横浜市神奈川区': 'yokohama-kanagawa', '北区': 'kita', '文京区': 'bunkyo',
  '練馬区': 'nerima', '多摩市': 'tama',
  // 2026-10-16 MediaXAI「東京都は23区を並べて。23区の記事がないとしたら作って」→ 残り9区（いずれも3施設以上）。読みは区の公式表記
  '千代田区': 'chiyoda', '台東区': 'taito', '江東区': 'koto', '目黒区': 'meguro', '渋谷区': 'shibuya',
  '中野区': 'nakano', '豊島区': 'toshima', '荒川区': 'arakawa', '葛飾区': 'katsushika',
}

/**
 * 市区町村ページを作る下限。
 * ⚠️ 1施設しかない市区町村は282ある。全部作れば見かけの規模は8倍になるが、
 *    中身は施設ページの焼き直しにしかならない。3施設以上＝比べられるページだけ作る。
 */
export const CITY_MIN = 3

/** 掲載する市区町村。[都道府県, 市区町村, 施設一覧] */
export function cities(): { pref: string; city: string; slug: string; items: Facility[] }[] {
  const m = new Map<string, Facility[]>()
  for (const f of OPEN_FACILITIES) {
    const c = wardOf(f)
    if (!f.pref || !c) continue
    const k = `${f.pref}\u0000${c}`
    m.set(k, [...(m.get(k) ?? []), f])
  }
  return [...m.entries()]
    .map(([k, items]) => {
      const [pref, city] = k.split('\u0000')
      return { pref, city, slug: CITY_SLUG[city] ?? '', items }
    })
    .filter((x) => x.items.length >= CITY_MIN && x.slug)
    .sort((a, b) => b.items.length - a.items.length)
}

/** 表に読みを入れ忘れた市区町村。ビルド時に気づけるようにする */
export function citiesMissingSlug(): { pref: string; city: string; n: number }[] {
  const m = new Map<string, number>()
  for (const f of OPEN_FACILITIES) {
    const c = wardOf(f)
    if (!f.pref || !c) continue
    m.set(`${f.pref}\u0000${c}`, (m.get(`${f.pref}\u0000${c}`) ?? 0) + 1)
  }
  return [...m.entries()]
    .filter(([k, n]) => n >= CITY_MIN && !CITY_SLUG[k.split('\u0000')[1]])
    .map(([k, n]) => ({ pref: k.split('\u0000')[0], city: k.split('\u0000')[1], n }))
}

/** 「2026年9月12日時点」のような表記を1か所で作る */
export const asOf = (d: string): string => {
  const [y, m, day] = d.split('-')
  return `${y}年${Number(m)}月${Number(day)}日時点`
}
