import { pageUrlMeta } from '../../../lib/meta'
import type { Metadata } from 'next'
import Link from 'next/link'
import AffiliateCta from '../../../components/AffiliateCta'
import { affiliateFor, BRAND_OFFICIAL_LINKS } from '../../../lib/affiliate'
import BrandShot from '../../../components/BrandShot'
import {
  SITE, PREF_SLUG, brands, byBrand, cityOf, asOf, GENERATED_AT,
  FACILITIES,
} from '../../../lib/data'
import FacilityCard from '../../../components/FacilityCard'
import OfficialTables from '../../../components/OfficialTables'
import { JsonLd, breadcrumb, itemListLd, faqLd } from '../../../lib/seo'
import { BRAND_FACTS, brandLabel, feeRange, yen } from '../../../lib/brand-facts'

type Params = { slug: string }

/** 2026-12-04 公式で営業終了が案内された店舗（BRAND_FACTS.closedStores）をブランドページの件数・一覧から外す */
function closedSlugs(slug: string): Set<string> {
  return new Set((BRAND_FACTS[slug]?.closedStores ?? []).map((c) => c.slug))
}
function openOf(slug: string) {
  const cs = closedSlugs(slug)
  const fs = byBrand(slug).filter((f) => !cs.has(f.slug))
  return { fs, count: fs.length, prefs: [...new Set(fs.map((f) => f.pref).filter(Boolean) as string[])] }
}

export function generateStaticParams(): Params[] {
  return brands().map((b) => ({ slug: b.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const b = brands().find((x) => x.slug === slug)
  if (!b) return {}
  const oc = openOf(slug)
  // 2026-11-02 表記ゆれ（カナ／英字）と料金で検索されるブランドは、title に両表記と月会費の下限を出す
  const fact = BRAND_FACTS[slug]
  const fr = fact ? feeRange(slug, oc.fs) : null
  if (fact && fr) {
    const label = brandLabel(slug, b.name)
    const fMin = fact.answer?.feeMin ?? fr.min
    const fMax = fact.answer?.feeMax ?? fr.max
    return {
      title: `${label}の${fact.titleWord ?? ''}店舗一覧${oc.count}件｜${fact.titleFee ?? `月会費 税込${yen(fMin)}〜`}`,
      description:
        `${label}の全${oc.count}店舗の月会費・営業時間・アクセスを公式サイトの掲載どおりに一覧で掲載。` +
        `月会費は店舗・プランにより税込${yen(fMin)}〜${yen(fMax)}。${fact.feeNote ?? ''}${oc.prefs.length}都道府県に展開。` +
        (fact.trial ? '公式の体験の案内も掲載しています。' : ''),
      ...(fact.description ? { description: fact.description } : {}),
      ...pageUrlMeta(`/brand/${slug}/`),
    }
  }
  // 2026-11-27 公式に月会費の金額が無いブランド（チキンゴルフ）も、両表記と料金の答えを title に出す
  if (fact && fact.titleTail) {
    return {
      title: `${brandLabel(slug, b.name)}の${fact.titleWord ?? ''}店舗一覧${oc.count}件｜${fact.titleTail}`,
      description: fact.description ?? `${brandLabel(slug, b.name)}の店舗${oc.count}件を、公式サイトの情報をもとに掲載しています。`,
      ...pageUrlMeta(`/brand/${slug}/`),
    }
  }
  return {
    title: `${b.name}の店舗一覧${b.count}件｜料金・営業時間・個室の有無`,
    description:
      `${b.name}の店舗${b.count}件を、公式サイトの情報をもとに掲載しています。` +
      `${b.prefs.length}都道府県に展開。${b.has.monthlyFee ? '店舗ごとの月会費も掲載しています。' : '店舗ごとの料金は公式サイトに記載がないため掲載していません。'}`,
    ...pageUrlMeta(`/brand/${slug}/`),
  }
}

/** 月会費の税込・税抜の表記が店舗によって違うか（全店同じ表記のブランドでは注意書きを出さない） */
function taxMixed(fs: { monthly_fee: string | null }[]): boolean {
  const kinds = new Set(
    fs.filter((f) => f.monthly_fee).map((f) => {
      const v = f.monthly_fee as string
      const inc = /税込/.test(v), exc = /税抜|税別/.test(v)
      return inc && exc ? 'both' : inc ? 'inc' : exc ? 'exc' : 'none'
    }),
  )
  return kinds.size > 1 || kinds.has('both')
}

export default async function BrandPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const b0 = brands().find((x) => x.slug === slug)
  if (!b0) return null
  const oc = openOf(slug)
  const fs = oc.fs
  const b = { ...b0, count: oc.count, prefs: oc.prefs }
  const closedList = (BRAND_FACTS[slug]?.closedStores ?? [])
    .map((c) => ({ c, f: FACILITIES.find((x) => x.slug === c.slug) }))
    .filter((x) => x.f)
  // 営業前の店舗もページは存在するので、ブランド側からも繋いでおく（営業中とは分ける）
  const soon = FACILITIES.filter((f) => !f.open && f.brand_slug === slug)
  const n24 = fs.filter((f) => f.open_24h).length
  const nPrivate = fs.filter((f) => f.private_room === true || /個室/.test(f.bays ?? '')).length
  const fact = BRAND_FACTS[slug]
  const fr = fact ? feeRange(slug, fs) : null
  const label = brandLabel(slug, b.name)

  const byPrefMap = new Map<string, typeof fs>()
  for (const f of fs) {
    if (!f.pref) continue
    byPrefMap.set(f.pref, [...(byPrefMap.get(f.pref) ?? []), f])
  }
  const groups = [...byPrefMap.entries()].sort((a, b2) => b2[1].length - a[1].length)

  const ld = [
    breadcrumb([
      { name: 'ホーム', url: '/' },
      { name: 'ブランドから探す', url: '/brand/' },
      { name: b.name, url: `/brand/${slug}/` },
    ]),
    itemListLd(`${b.name}の店舗一覧`, fs.map((f) => `/facility/${f.slug}/`)),
    ...(fact?.faq ? [faqLd(fact.faq)] : []),
  ]
  return (
    <main className="wrap">
      <JsonLd data={ld} />
      <nav className="crumbs">
        <Link href="/">ホーム</Link> / <Link href="/brand/">ブランドから探す</Link> / {b.name}
      </nav>

      <section className="hero">
        <div className="kicker">{slug}</div>
        <h1>{fact?.titleWord ? <>{label}の{fact.titleWord}店舗一覧（{b.count}件）</> : <>{label}の店舗一覧（{b.count}件）</>}</h1>
        {fact?.leadAnswer?.map((t) => <p className="lead" key={t}>{t}</p>)}
        {fact && !fact.leadAnswer && (
          <p className="lead">
            {label}の店舗を、公式サイトの店舗ページの掲載どおりに{b.prefs.length}都道府県・{b.count}件掲載しています。
            {fr && <>月会費は店舗・プランにより税込{yen(fact.answer?.feeMin ?? fr.min)}〜{yen(fact.answer?.feeMax ?? fr.max)}です。</>}
            {fact.trial && <>公式サイトに体験の案内があります。</>}
          </p>
        )}
        <p className="lead">
          公式サイトに掲載されている{b.name}の店舗を、都道府県別に掲載しています。
          公式サイトで公開されている項目のみを掲載しているため、他のブランドと比べて掲載項目が少ない場合があります。
        </p>
        <div className="g-brand-hero-shot"><BrandShot slug={slug} name={b.name} shotLabel /></div>
      </section>
      {affiliateFor(slug) && <AffiliateCta a={affiliateFor(slug)!} name={b.name} />}
      {!affiliateFor(slug) && BRAND_OFFICIAL_LINKS[slug] && (
        <p>
          <a className="official" href={BRAND_OFFICIAL_LINKS[slug].href} target="_blank" rel="noopener noreferrer">
            {BRAND_OFFICIAL_LINKS[slug].label}
          </a>
        </p>
      )}

      {fact?.answer && (
        <>
          <h2>{fact.answer.heading}</h2>
          <div className="tablewrap">
            <table>
              <thead><tr><th>項目</th><th>公式サイトの記載</th></tr></thead>
              <tbody>
                {fact.answer.rows.map((r) => <tr key={r.k}><td>{r.k}</td><td>{r.v}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p className="source">
            出典：
            {fact.answer.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && '／'}
                <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
              </span>
            ))}
            （{fact.answer.checked.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日')}に公式サイトで確認）。料金・営業時間は変更される場合がありますので、ご利用前に公式サイトにてご確認ください。
          </p>
        </>
      )}

      {fact && (
        <>
          <h2>{label}の店舗数・料金・体験（要点）</h2>
          <dl className="spec">
            <div>
              <dt>店舗数</dt>
              <dd>
                当サイトの掲載は営業中の{b.count}店舗（{b.prefs.length}都道府県）{soon.length > 0 ? `・開業準備中${soon.some((f) => f.official_check?.opened) ? '（開業直後を含む）' : ''}${soon.length}店舗` : ''}です。
                {fact.officialCount && (
                  <>
                    {' '}{fact.officialCount.text}（
                    <a href={fact.officialCount.url} target="_blank" rel="noopener noreferrer">出典</a>
                    {fact.countNoteOff ? '）。' : '）。公式の数には、当サイトで店舗ページの記載を確認できていない店舗が含まれる場合があります。'}
                  </>
                )}
              </dd>
            </div>
            {fr && (
              <div>
                <dt>月会費（税込）</dt>
                <dd>
                  店舗・プランにより{yen(fr.min)}〜{yen(fr.max)}（公式の店舗ページの掲載額。
                  最も低い額は<Link href={`/facility/${fr.minSlug}/`}>{fr.minName}</Link>
                  {fact.feePlans ? <>の「{fact.feePlans.min}」</> : fr.minPlan && <>の「{fr.minPlan}」</>}、
                  最も高い額は<Link href={`/facility/${fr.maxSlug}/`}>{fr.maxName}</Link>{fact.feePlans ? <>の「{fact.feePlans.max}」です）。</> : 'の掲載）。'}
                  プランの利用時間帯などの条件は店舗ごとに異なります。各店舗の金額は下の「店舗ごとの月会費」をご覧ください。
                  {fact.answer?.feeMin != null && <>当サイトの一覧は各店舗の代表的なプランの掲載です。公式の料金表全体の幅は上の早見表のとおり税込{yen(fact.answer.feeMin)}〜{yen(fact.answer.feeMax ?? fr.max)}です。</>}
                  {fact.feeNote ?? ''}
                </dd>
              </div>
            )}
            {fact.trial && (
              <div>
                <dt>体験</dt>
                <dd>
                  {fact.trial.text}（<a href={fact.trial.url} target="_blank" rel="noopener noreferrer">出典</a>）。
                </dd>
              </div>
            )}
            {fact.company && (
              <div>
                <dt>運営会社</dt>
                <dd>
                  {fact.company.text}（<a href={fact.company.url} target="_blank" rel="noopener noreferrer">出典</a>）。
                </dd>
              </div>
            )}
            <div>
              <dt>公式の店舗一覧</dt>
              <dd>
                <a href={fact.storeList} target="_blank" rel="noopener noreferrer">{fact.storeList}</a>
              </dd>
            </div>
          </dl>
          <p className="source">
            店舗数・体験・運営会社は{fact.checked.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日')}に公式サイトで確認した内容です。
            料金・営業時間は変更される場合がありますので、ご利用前に公式サイトにてご確認ください。
          </p>
        </>
      )}

      <div className="stats">
        <div><div className="v">{b.count}</div><div className="k">掲載店舗</div></div>
        <div><div className="v">{b.prefs.length}</div><div className="k">都道府県</div></div>
        <div><div className="v">{n24}</div><div className="k">24時間営業</div></div>
        <div><div className="v">{nPrivate}</div><div className="k">個室で打てる</div></div>
      </div>

      <OfficialTables pageKey={`brand/${slug}`} />

      <h2>公式サイトでの情報公開状況</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>項目</th><th>公式サイトでの公開状況</th></tr></thead>
          <tbody>
            <tr><td>営業時間</td><td>{b.has.hours ? '店舗ページに記載あり' : '店舗ページに記載なし'}</td></tr>
            <tr><td>打席・個室</td><td>{b.has.bays ? '店舗ページに記載あり' : '店舗ページに記載なし'}</td></tr>
            <tr><td>駐車場</td><td>{b.has.parking ? '店舗ページに記載あり' : '店舗ページに記載なし'}</td></tr>
            <tr><td>アクセス</td><td>{b.has.access ? '店舗ページに記載あり' : '店舗ページに記載なし'}</td></tr>
            <tr><td>料金（月会費）</td><td>{b.has.monthlyFee ? '店舗ごとに記載あり' : '店舗ページに記載なし'}</td></tr>
          </tbody>
        </table>
      </div>
      {!b.has.monthlyFee && fact?.noFeeNote && <div className="nodata">{fact.noFeeNote}</div>}
      {!b.has.monthlyFee && !fact?.noFeeNote && (
        <div className="nodata">
          {b.name}は、公式サイトの店舗ページに店舗ごとの料金を掲載していません。
          当サイトでは推測による金額の掲載は行っていないため、料金欄は「公式サイトに記載なし」と表示しています。
          料金は、公式サイトの料金ページまたは各店舗にてご確認ください。
        </div>
      )}

      {b.has.monthlyFee && (
        <>
          <h2>店舗ごとの月会費</h2>
          <div className="tablewrap">
            <table>
              <thead><tr><th>店舗</th><th>所在地</th><th>月会費（公式サイト掲載の金額）</th></tr></thead>
              <tbody>
                {fs.filter((f) => f.monthly_fee).map((f) => (
                  <tr key={f.slug}>
                    <td><Link href={`/facility/${f.slug}/`}>{f.name}</Link></td>
                    <td>{f.pref}{cityOf(f) !== f.pref ? cityOf(f) : ''}</td>
                    <td>{f.monthly_fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {taxMixed(fs) && (
            <p className="source">
              ※税込・税抜の表記は店舗により異なります。公式サイトの表記のまま掲載していますので、
              金額を比較される際はご注意ください。
            </p>
          )}
        </>
      )}

      {groups.map(([pref, list]) => (
        <div key={pref}>
          <h2>
            {pref}の{b.name}（{list.length}件）
          </h2>
          <div className="cards">
            {list.map((f) => <FacilityCard key={f.slug} f={f} />)}
          </div>
          <p className="source">
            <Link href={`/area/${PREF_SLUG[pref]}/`}>
              {pref}のシミュレーションゴルフ施設をすべて見る
            </Link>
          </p>
        </div>
      ))}

      {fact?.faq && (
        <>
          <h2>{label}のよくある質問</h2>
          <dl className="spec">
            {fact.faq.map((x) => (
              <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>
            ))}
          </dl>
        </>
      )}

      <h2>ほかのブランド</h2>
      <div className="chips">
        {brands().filter((x) => x.slug !== slug).map((x) => (
          <Link key={x.slug} href={`/brand/${x.slug}/`}>
            {x.name}<span className="c">{x.count}</span>
          </Link>
        ))}
      </div>
      <p className="source">{fact?.asOfNote ?? `${asOf(GENERATED_AT)}の公式サイトの掲載内容にもとづいています。`}</p>
      {closedList.length > 0 && (
        <>
          <h2>営業を終了した店舗（{closedList.length}件）</h2>
          <p>{BRAND_FACTS[slug]?.closedLead ?? '公式サイトのお知らせで営業終了が案内された店舗です。上記の掲載件数・月会費の表には含めていません。'}</p>
          <ul>
            {closedList.map(({ c, f }) => (
              <li key={c.slug}>
                <Link href={`/facility/${c.slug}/`}>{f!.name}</Link>
                {f!.pref && <>（{f!.pref}）</>}：{c.text}（<a href={c.url} target="_blank" rel="noopener noreferrer">出典</a>）
              </li>
            ))}
          </ul>
        </>
      )}
      {soon.length > 0 && (
        <>
          <h2>開業準備中{soon.some((f) => f.official_check?.opened) ? '・開業直後' : ''}の店舗（{soon.length}件）</h2>
          <p>
            公式サイトで開業が告知されている店舗です。
            {soon.some((f) => f.official_check?.opened) ? '開業日を添えた店舗は、公式サイトでオープンが案内されています。いずれも上記の掲載件数にはまだ含めていません。' : '上記の掲載件数には含めていません。'}
          </p>
          <ul className="chips">
            {soon.map((f) => (
              <li key={f.slug}>
                <Link href={`/facility/${f.slug}/`}>{f.name}</Link>
                {f.pref && <span className="sub">　{f.pref}</span>}
                {f.official_check?.opened && <span className="sub">　{f.official_check.opened}</span>}
              </li>
            ))}
          </ul>
        </>
      )}

    </main>
  )
}
