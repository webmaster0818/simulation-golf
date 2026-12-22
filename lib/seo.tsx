import { SITE, PREF_SLUG, cityOf, wardOf, cities, formatZip, type Facility } from './data'

/**
 * 構造化データの組み立て。
 *
 * ⚠️ このサイトは評価や口コミを持たないので aggregateRating / Review は絶対に出さない。
 *    星がリッチリザルトに出るのは魅力的だが、実データが無いものを機械に渡すのは
 *    「公式サイトの情報だけを出典つきで載せる」というこのサイトの前提を壊す。
 * ⚠️ 料金も Offer にしない。載せている月会費は公式表記の写しであって、
 *    条件・期間まで機械可読で正確に表せる粒度ではない。
 */

type Crumb = { name: string; url: string }

export function breadcrumb(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url.startsWith('http') ? c.url : `${SITE.origin}${c.url}`,
    })),
  }
}

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: `${SITE.origin}/`,
    description: SITE.description,
    inLanguage: 'ja',
    publisher: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/` },
  }
}

/** 一覧ページの中身を機械に伝える。urls は自サイトの相対パス */
export function itemListLd(name: string, urls: string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: urls.length,
    itemListElement: urls.map((u, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE.origin}${u}`,
    })),
  }
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((x) => ({
      '@type': 'Question',
      name: x.q,
      acceptedAnswer: { '@type': 'Answer', text: x.a },
    })),
  }
}

/** 駐車場欄が「無い」と書いているか（構造化データの「駐車場あり」を出さない判定。2026-12-18）
 *  - 先頭が「なし」「無し」「無」（「駐車場なし」「※」始まりも）。ただし「無料…」は否定ではない
 *  - 文中の「専用駐車場無し」「提携駐車場のご用意はございません」「駐車場はございません」「店舗専用は無し」
 *  - 「駐車場あり（台数の記載なし）」は括弧の手前で止めるので否定にしない
 *  ⚠️ 表示・件数・/feature/parking/ は data.ts の hasOwnParking（こちらは触らない） */
export function parkingDenied(p: string): boolean {
  if (/^\s*※?\s*(駐車場)?\s*(なし|無し|無(?!料))/.test(p)) return true
  if (/駐車場[^。■※（(]*?(なし|無し|ございません|ありません)/.test(p)) return true
  return /店舗専用は無し/.test(p)
}

/** 駐車場欄が「近く・周辺のコインパーキング」の案内だけか（構造化データの「駐車場あり」を出さない。2026-12-22）
 *  「近くにコインパーキング有」「店舗周辺にコインパーキングあり（非提携）」「付近に有料駐車場あり」など約80件。
 *  台数・専用・共有・建物内・提携・契約・無料駐車場の記載があるもの（自前の駐車場＋満車時の案内）は外さない。
 *  駐輪場の台数（「専用駐輪場3台」）は駐車場の記載に数えない */
export function nearbyParkingOnly(p: string): boolean {
  const q = p.replace(/(専用)?駐輪場[^、。\s]*/g, '')
  if (!/近隣|近く|付近|周辺/.test(q)) return false
  return !/\d+\s*台|[０-９]+台|専用駐車|共有|建物内|敷地内|併設|(?<!非)提携|契約|無料駐車場/.test(q)
}

/**
 * 施設の構造化データ。値が取れているものだけを出す。
 * openingHours は「24時間」のように営業時間が一意に確定するときだけ Mo-Su 00:00-23:59 にする。
 * 公式表記が自由記述（「平日10:00〜／土日は変動」等）のものは機械可読に落とせないので出さない。
 */
export function facilityLd(f: Facility) {
  const amenities = [
    // 2026-12-07 営業終了（ended）の施設には営業時間・24時間営業を出さない
    f.open_24h && !f.ended ? '24時間営業' : null,
    f.private_room ? '個室あり' : null,
    f.parking && !parkingDenied(f.parking) && !nearbyParkingOnly(f.parking) ? '駐車場あり' : null,
  ].filter(Boolean) as string[]

  return {
    '@context': 'https://schema.org',
    '@type': 'SportsActivityLocation',
    name: f.name,
    ...(f.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: f.address,
            addressRegion: f.pref,
            postalCode: formatZip(f.zip) ?? undefined,
            addressCountry: 'JP',
          },
        }
      : {}),
    ...(f.tel ? { telephone: f.tel } : {}),
    ...(f.open_24h && !f.ended ? { openingHours: 'Mo-Su 00:00-23:59' } : {}),
    ...(f.bays_num ? { maximumAttendeeCapacity: f.bays_num } : {}),
    ...(amenities.length
      ? {
          amenityFeature: amenities.map((n) => ({
            '@type': 'LocationFeatureSpecification',
            name: n,
            value: true,
          })),
        }
      : {}),
    ...(f.official ? { sameAs: [f.official] } : {}),
    url: `${SITE.origin}/facility/${f.slug}/`,
  }
}

/** 施設ページのパンくず。都道府県ページが実在するときだけ間に挟む */
export function facilityCrumbs(f: Facility): Crumb[] {
  const c: Crumb[] = [{ name: 'ホーム', url: '/' }]
  if (f.pref && PREF_SLUG[f.pref]) {
    c.push({ name: 'エリアから探す', url: '/area/' })
    c.push({ name: f.pref, url: `/area/${PREF_SLUG[f.pref]}/` })
    // 市区町村ページがある場合だけ挟む。無いページを指すパンくずは404になる
    const w = wardOf(f)
    const cp = w ? cities().find((x) => x.pref === f.pref && x.city === w) : undefined
    if (cp) c.push({ name: cp.city, url: `/area/${PREF_SLUG[f.pref]}/${cp.slug}/` })
  }
  c.push({ name: f.name, url: `/facility/${f.slug}/` })
  return c
}

/** 施設ページの説明文。公式表記をそのまま繋ぐと 265 字になることがあったので長さで切る */
export function facilityDescription(f: Facility): string {
  const where = [f.pref, cityOf(f)].filter(Boolean).join('')
  const head = `${f.name}（${f.address ?? where}）の基本情報。`
  const parts = [
    f.hours && `営業時間 ${f.hours}`,
    f.bays && `打席 ${f.bays}`,
    f.parking && `駐車場 ${f.parking}`,
  ].filter(Boolean) as string[]
  const tail = '公式サイトの掲載内容をもとに掲載しています。'
  // 検索結果で切られる前に意味が閉じるよう、入るところまで足して残りは落とす
  let s = head
  for (const p of parts) {
    if (s.length + p.length + 1 > 110 - tail.length) break
    s += (s === head ? '' : '／') + p
  }
  return clip(`${s}。${tail}`.replace('。。', '。'), 118)
}

/** タイトルは長いと検索結果で切られるので、施設名を優先して後半を落とす */
export function clip(s: string, max = 58): string {
  return s.length <= max ? s : `${s.slice(0, max - 1)}…`
}

/**
 * タイトル用の施設名。
 * 店名に入っている補足の括弧（「（TSUTAYA札幌菊水店内）」「（ステップゴルフエクストラ○○）」）は
 * 検索結果では切られるだけなので落とす。本文と構造化データには正式名称をそのまま出す。
 */
export function titleName(name: string): string {
  const s = name.replace(/[（(][^）)]*[）)]\s*$/, '').trim()
  return s.length >= 4 ? s : name
}

export function JsonLd({ data }: { data: object | object[] }) {
  const arr = Array.isArray(data) ? data : [data]
  return (
    <>
      {arr.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }}
        />
      ))}
    </>
  )
}
