import { pageUrlMeta } from '../../../lib/meta'
import type { Metadata } from 'next'
import Link from 'next/link'
import BrandShot from '../../../components/BrandShot'
import {
  SITE, PREF_SLUG, FACILITIES, OPEN_FACILITIES, bySlug, byPref, cityOf, wardOf,
  cities as cityPagesOf, asOf, REGIONS, formatZip,
} from '../../../lib/data'
import FacilityCard from '../../../components/FacilityCard'
import AffiliateCta from '../../../components/AffiliateCta'
import { affiliateFor, HIDE_OFFICIAL_BUTTON_BRANDS, NO_AFFILIATE_FACILITIES } from '../../../lib/affiliate'
import { BRAND_FACTS, brandLabel, feeRange, yen } from '../../../lib/brand-facts'
import lessonFeeDefer from '../../../data/lesson-fee-defer.json'

const LESSON_FEE_DEFER: Record<string, string> = lessonFeeDefer.defer
import { JsonLd, breadcrumb, facilityCrumbs, facilityLd, facilityDescription, clip, titleName } from '../../../lib/seo'

type Params = { slug: string }

export function generateStaticParams(): Params[] {
  return FACILITIES.map((f) => ({ slug: f.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const f = bySlug(slug)
  if (!f) return {}
  const where = [f.pref, cityOf(f)].filter(Boolean).join('')
  // ⚠️ 店名だけだとブランドをまたいで衝突する（「春日井店」が2ブランドにある）。
  // 2026-10-16 店名にはビルド時にブランド名を付けている（build-facilities.py の display_name）
  const label = titleName(f.name)
  return {
    title: f.official_check?.title ?? clip(`${label}｜${where}のシミュレーションゴルフ`),
    // 2026-11-12 単語ブランド名で店舗ページに着地する店は、公式で確認した料金の答えを description に置く（official-checks の description がある店だけ）
    description: f.official_check?.description ?? facilityDescription(f),
    ...pageUrlMeta(`/facility/${slug}/`),
  }
}

const jpDate = (d: string) => { const [y, m, day] = d.split('-'); return `${y}年${Number(m)}月${Number(day)}日` }

/** 値が無いときは推測せず、無いと書く */
function Row({ k, v, none = '公式サイトに記載なし' }: { k: string; v: string | null | undefined; none?: string }) {
  return (
    <div>
      <dt>{k}</dt>
      {v ? <dd>{v}</dd> : <dd className="none">{none}</dd>}
    </div>
  )
}

export default async function FacilityPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const f = bySlug(slug)
  if (!f) return null

  const city = cityOf(f)
  // その施設がある市区町村のページ（3施設以上ある市区町村にだけ作っている）
  const ward = wardOf(f)
  const cityPage = f.pref && ward
    ? cityPagesOf().find((x) => x.pref === f.pref && x.city === ward)
    : undefined
  // ⚠️ 県内に自分しか無い施設は、県一覧からの1本だけになって実質孤立する（2026-10-01に判明）。
  //    その場合は同じ地方の施設に広げて導線を作る。
  const samePref = f.pref ? byPref(f.pref).filter((x) => x.slug !== f.slug) : []
  const region = f.pref ? REGIONS.find((r) => r.prefs.includes(f.pref as string)) : undefined
  // ⚠️ 県内8件目以降の単独施設（ブランド頁なし）で市区町村ページも無いものは、どの施設頁の6件にも入らず
  //    県一覧からの1本だけになる（2026-11-27 街ゴルフ 仙台＝宮城県10件目で判明）。
  //    同じ市区町村の施設頁の「ほかの施設」に入っていなければ、末尾と入れ替えて導線を作る（最大2件）。
  const hasCityPage = (x: typeof f) => {
    const w = wardOf(x)
    return !!(x.pref && w && cityPagesOf().some((c) => c.pref === x.pref && c.city === w))
  }
  const baseNear = samePref.slice(0, 6)
  const lonely = ward
    ? samePref.filter((x) => !x.brand_slug && wardOf(x) === ward && !baseNear.includes(x) && !hasCityPage(x)).slice(0, 2)
    : []
  const near = samePref.length
    ? [...baseNear.slice(0, 6 - lonely.length), ...lonely]
    : region
      ? OPEN_FACILITIES.filter((x) => x.pref && region.prefs.includes(x.pref) && x.slug !== f.slug).slice(0, 6)
      : []
  const nearIsRegion = samePref.length === 0
  const sameBrand = f.brand_slug
    ? OPEN_FACILITIES.filter((x) => x.brand_slug === f.brand_slug && x.slug !== f.slug)
    : []

  // 2026-11-02 ブランド名だけの検索（「ステップゴルフ」「マイゴル」）が店舗ページに着地して割れていたので、
  // 冒頭からブランドの全店舗一覧へ繋ぐ（BRAND_FACTS にあるブランドだけ）
  const brandFr = f.brand_slug && BRAND_FACTS[f.brand_slug]
    ? feeRange(f.brand_slug, OPEN_FACILITIES.filter((x) => x.brand_slug === f.brand_slug))
    : null

  // 構造化データ。住所が取れているものだけ出す（不完全なデータを機械に渡さない）。
  // 2026-12-27 公式サイトを確認できていない GDO 由来の練習場（5施設）。「すべて公式サイトの内容」とは書けないので文を分ける
  const gdoOnly = !f.official && f.source_url.startsWith('https://www.golfdigest.co.jp/')
  const none = gdoOnly ? '出典に記載なし' : undefined
  const ld = [facilityLd(f), breadcrumb(facilityCrumbs(f))]

  return (
    <main className="wrap">
      <JsonLd data={ld} />

      <nav className="crumbs">
        <Link href="/">ホーム</Link>
        {f.pref && (
          <>
            {' / '}
            <Link href={`/area/${PREF_SLUG[f.pref]}/`}>{f.pref}</Link>
          </>
        )}
        {f.pref && cityPage && (
          <>
            {' / '}
            <Link href={`/area/${PREF_SLUG[f.pref]}/${cityPage.slug}/`}>{cityPage.city}</Link>
          </>
        )}
        {' / '}{f.name}
      </nav>

      <section className="hero">
        <div className="kicker">
          {f.brand ?? 'Driving range with ball tracing'}
        </div>
        <h1>{f.name}</h1>
        {gdoOnly
          ? <p className="lead">
              {f.pref}{city && city !== f.pref ? city : ''}にある弾道計測を導入した練習場です。
              以下の情報は、GDO（ゴルフダイジェスト・オンライン）の練習場一覧に掲載されている内容です（{asOf(f.fetched_at)}）。
            </p>
          : <p className="lead">
          {f.pref}
          {city && city !== f.pref ? city : ''}{f.ended ? 'にあった' : 'にある'}
          {f.segment === 'indoor'
            ? '屋内のシミュレーションゴルフ施設'
            : f.segment === 'lesson'
              ? 'インドアゴルフスクール'
              : '弾道計測を導入した練習場'}です。
          以下の情報は、すべて公式サイトに掲載されている内容です（{asOf(f.fetched_at)}）。
        </p>}
        {f.brand_slug && f.brand && <div className="g-brand-hero-shot"><BrandShot slug={f.brand_slug} name={f.brand} /></div>}
      </section>

      {f.brand_slug && f.brand && BRAND_FACTS[f.brand_slug] && !BRAND_FACTS[f.brand_slug].noStoreJump && (
        <p className="g-brand-jump">
          {brandLabel(f.brand_slug, f.brand)}の全{sameBrand.length + (f.open && !f.ended ? 1 : 0)}店舗
          {brandFr ? `（月会費 税込${yen(brandFr.min)}〜${yen(brandFr.max)}）` : ''}を比べるなら
          {' '}<Link href={`/brand/${f.brand_slug}/`}>{f.brand}の店舗一覧・料金</Link>
        </p>
      )}

      {!f.open && !f.official_check?.notice && (
        <div className="verdict">
          <span className="tag">Notice</span>
          <p style={{ marginBottom: 0 }}>
            この店舗は、公式サイトで<strong>開業準備中</strong>と案内されています。
            {f.hours ? '' : '営業条件は開業後に変更される場合があります。'}
            ご利用前に公式サイトにてご確認ください。
          </p>
        </div>
      )}

      {f.official_check?.notice && (
        <div className="verdict">
          <span className="tag">Notice</span>
          <p style={{ marginBottom: 0 }}>
            {f.official_check.notice}
            （<a href={f.official_check.url} target="_blank" rel="noopener noreferrer">出典</a>）
          </p>
        </div>
      )}

      {f.official_check?.jumps?.map((j) => (
        <p className="g-brand-jump" key={j.lead}>
          {j.lead}
          {' → '}
          {j.links.map((l, i) => (
            <span key={l.href}>
              {i > 0 ? '／' : ''}
              <Link href={l.href}>{l.label}</Link>
            </span>
          ))}
        </p>
      ))}

      {/* 2026-11-03 施設名の検索（「ジャンボゴルフガーデン」等・11位前後）で、料金・営業時間を冒頭で答える。
          値は施設の公式サイトを開いて確認したものだけ（data/official-checks.json） */}
      {f.official_check?.quick && f.official_check.quick.length > 0 && (
        <>
          <h2>料金・営業時間の早見表</h2>
          <div className="tablewrap">
            <table>
              <thead><tr><th>項目</th><th>公式サイトの記載</th></tr></thead>
              <tbody>
                {f.official_check.quick.map((r) => (
                  <tr key={r.k}><td>{r.k}</td><td>{r.v}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="source">
            出典：
            <a href={f.official_check.url} target="_blank" rel="noopener noreferrer">{f.name} 公式サイト</a>
            （{jpDate(f.official_check.checked)}に確認）。
            {f.official_check.quick_note ?? ''}
          </p>
        </>
      )}

      <h2>基本情報</h2>
      <dl className="spec">
        <Row k="住所" v={f.zip ? `〒${formatZip(f.zip)} ${f.address}` : f.address} />
        {f.address_as_published && (
          <Row
            k="住所の表記"
            v={`出典の表記は「${f.address_as_published}」です。浜松市は2024年1月に行政区を再編したため、市の町字名対応表にもとづき現在の区名で掲載しています（郵便番号・町名・番地に変更はありません）。`}
          />
        )}
        <Row k="アクセス" v={f.official_check?.display?.access ?? f.access} none={none} />
        <Row k="電話番号" v={f.tel} none={none} />
        <Row k="営業時間" v={f.official_check?.display?.hours ?? f.hours} none={none} />
        <Row k="定休日" v={f.official_check?.display?.closed ?? f.closed} none={none} />
        <Row k="打席・個室" v={f.bays} none={none} />
        <Row k="駐車場" v={f.official_check?.parking_display ?? f.parking} none={none} />
        {/* 都度払いの屋内施設（盛岡のゴルフィン等）は月会費が無く利用料だけ。
            月会費欄だけ見て「料金を公開していません」と出していた（2026-10-03）。両方の欄を出す */}
        {f.segment === 'indoor'
          ? <>
              <Row k="月会費" v={f.monthly_fee} />
              {f.usage_fee && <Row k="都度利用の料金" v={f.usage_fee} />}
            </>
          : f.segment === 'lesson' && f.monthly_fee && !(f.slug in LESSON_FEE_DEFER)
            /* 2026-11-13 スクール（lesson）は月会費のデータがあっても「弾道計測の利用料：公式サイトに記載なし」
               だけを出していた（258件）。月会費を出す。データの無い店（チキンゴルフ等）と、
               10日ルールで見送り中の店（data/lesson-fee-defer.json）は従来どおり */
            ? <>
                <Row
                  k="月会費"
                  /* 2026-11-23 永福町（ZENGOLF ACADEMY）は公式の料金表がレッスン会員・全日の1区分だけ
                     （/price/ でデイはコメントアウト・レンジ会員なし）＝共通注記が当たらないので外す */
                  v={f.brand_slug === 'zengolf' && f.slug !== 'zengolf-eifukucho'
                    ? `${f.monthly_fee}（レッスン会員・全日の料金。レンジ会員などほかの会員区分は公式サイトの料金表をご確認ください）`
                    : f.fee_checked
                      ? `${f.monthly_fee}（料金は${asOf(f.fee_checked)}）`
                      : f.monthly_fee}
                />
                {f.usage_fee && <Row k="弾道計測の利用料" v={f.usage_fee} />}
              </>
            : <Row k="弾道計測の利用料" v={f.official_check?.usage_fee_display ?? f.usage_fee} none={none} />}
        {f.segment !== 'range' && f.equipment && (
          <Row k="計測機器" v={f.equipment} />
        )}
        {/* 機材ページは一覧からの1本しか張られないので、該当施設から繋ぐ */}
        {f.equipment && /トラックマン|TRACKMAN|TrackMan/i.test(f.equipment) && (
          <div>
            <dt>同じ計測機器の施設</dt>
            <dd>
              <Link href="/equipment/trackman/">
                トラックマンを導入している施設の一覧を見る
              </Link>
            </dd>
          </div>
        )}
        {f.segment === 'range' && (
          <>
            <Row k="飛距離" v={f.distance_yard ? `${f.distance_yard}ヤード` : null} />
            <Row k="計測機器" v={f.equipment} />
            {/* 機材ページへの導線。/equipment/toptracer/ が一覧からの1本しか
                張られていなかったので、該当施設から繋ぐ */}
            {f.equipment === 'トップトレーサー・レンジ' && (
              <div>
                <dt>同じ計測機器の施設</dt>
                <dd>
                  <Link href="/equipment/toptracer/">
                    トップトレーサーを導入している練習場の一覧を見る
                  </Link>
                </dd>
              </div>
            )}
          </>
        )}
      </dl>

      {/* ⚠️ 「このブランドは料金を公開していません」と言えるのは、ブランドの全店で
          料金が取れていないときだけ。ほかの店では公開されているブランド
          （Lounge Range は店舗別の料金ページがある）で同じ文を出すと事実と違う。 */}
      {f.segment === 'indoor' && !f.monthly_fee && !f.usage_fee && (
        f.brand_slug && OPEN_FACILITIES.some((x) => x.brand_slug === f.brand_slug && x.monthly_fee) ? (
          <div className="nodata">
            この店舗の料金は、公式サイトで確認できませんでした。
            同じブランドでも料金は店舗により異なるため、推測による金額は掲載していません。
            料金は、公式サイトまたは店舗にてご確認ください。
          </div>
        ) : !f.brand_slug ? (
          // ブランド無しの単独施設に「このブランドは…公開していません」と出ていた（2026-10-04）。
          // 料金表が画像だけの施設もあり、「公開していない」とは言えない
          <div className="nodata">
            この施設の料金は、公式サイトで確認できませんでした。
            推測による金額は掲載していません。料金は、公式サイトまたは施設にてご確認ください。
          </div>
        ) : (
          <div className="nodata">
            このブランドは、公式サイトで店舗ごとの料金を公開していません。
            料金は店舗により異なる場合があるため、推測による金額は掲載していません。
            料金は、公式サイトまたは店舗にてご確認ください。
          </div>
        )
      )}

      <p>
        {f.official && !HIDE_OFFICIAL_BUTTON_BRANDS.has(f.brand_slug ?? '') && (
          <a className="official" href={f.official} target="_blank" rel="noopener noreferrer">
            公式サイトを見る
          </a>
        )}
        {f.address && (
          <a className="official"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.address)}`}
            target="_blank" rel="noopener noreferrer">
            地図で見る
          </a>
        )}
      </p>

      {!NO_AFFILIATE_FACILITIES.has(f.slug) && affiliateFor(f.brand_slug) && <AffiliateCta a={affiliateFor(f.brand_slug)!} name={f.brand ?? f.name} />}

      <p className="source">
        出典：
        <a href={f.source_url} target="_blank" rel="noopener noreferrer">{f.source_url}</a>
        （{asOf(f.fetched_at)}の情報）。
        {f.official_check?.values && Object.keys(f.official_check.values).length > 0 && (
          <>
            {([
              ['tel', '電話番号'], ['hours', '営業時間'], ['closed', '定休日'],
              ['bays', '打席・個室'], ['access', 'アクセス'], ['parking', '駐車場'], ['usage_fee', '料金'], ['monthly_fee', '月会費'],
            ] as const).filter(([k]) => k in (f.official_check?.values ?? {})).map(([, l]) => l).join('・')}
            は、
            <a href={f.official_check.url} target="_blank" rel="noopener noreferrer">施設の公式サイト</a>
            で{jpDate(f.official_check.checked)}に確認した記載です。
          </>
        )}
        {f.official_check?.display && (
          <>
            {([
              ['hours', '営業時間'], ['closed', '定休日'], ['access', 'アクセス'],
            ] as const).filter(([k]) => k in (f.official_check?.display ?? {})).map(([, l]) => l as string).concat(f.official_check.parking_display ? ['駐車場'] : [], f.official_check.usage_fee_display ? ['弾道計測の利用料'] : []).join('・')}
            は、
            <a href={f.official_check.url} target="_blank" rel="noopener noreferrer">施設の公式サイト</a>
            で{jpDate(f.official_check.checked)}に確認した記載です。
          </>
        )}
        {(f.official_check?.corrections ?? []).map((c) => <span key={c}>{c}。</span>)}
        料金・営業時間・設備は変更される場合がありますので、ご利用前に公式サイトにて最新情報をご確認ください。
      </p>

      {sameBrand.length > 0 && f.brand_slug && (
        <>
          <h2>{f.brand}のほかの店舗</h2>
          <div className="cards">
            {sameBrand.slice(0, 6).map((x) => <FacilityCard key={x.slug} f={x} />)}
          </div>
          <p className="source">
            <Link href={`/brand/${f.brand_slug}/`}>
              {f.brand}の全{sameBrand.length + (f.open && !f.ended ? 1 : 0)}店舗を見る
            </Link>
          </p>
        </>
      )}

      {near.length > 0 && f.pref && (
        <>
          <h2>{nearIsRegion && region ? `${region.name}のほかの施設` : `${f.pref}のほかの施設`}</h2>
          <div className="cards">
            {near.map((x) => <FacilityCard key={x.slug} f={x} />)}
          </div>
          <p className="source">
            <Link href={`/area/${PREF_SLUG[f.pref]}/`}>
              {f.pref}の施設をすべて見る（{byPref(f.pref).length}件）
            </Link>
          </p>
        </>
      )}
    </main>
  )
}
