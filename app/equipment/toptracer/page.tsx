import { pageUrlMeta } from '../../../lib/meta'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  SITE, OPEN_FACILITIES, PREF_SLUG, asOf, GENERATED_AT,
} from '../../../lib/data'
import FacilityCard from '../../../components/FacilityCard'
import OfficialTables from '../../../components/OfficialTables'
import { JsonLd, breadcrumb, itemListLd } from '../../../lib/seo'

const trace = () => OPEN_FACILITIES.filter((f) => f.equipment === 'トップトレーサー・レンジ')

export const metadata: Metadata = {
  title: `トップトレーサー導入の練習場${trace().length}施設｜計測無料の施設も掲載`,
  description:
    `トップトレーサー・レンジを導入している練習場${trace().length}施設を都道府県別に掲載。` +
    `うち${trace().filter((f) => f.usage_fee === '無料').length}施設は計測の利用料が無料です。打席数・飛距離・計測が有料の施設の金額、使い方と導入費用の公表状況もまとめています。`,
  ...pageUrlMeta(`/equipment/toptracer/`),
}

export default function Toptracer() {
  const fs = trace()
  const free = fs.filter((f) => f.usage_fee === '無料')
  const paid = fs.filter((f) => f.usage_fee && f.usage_fee !== '無料')
  const long = fs.filter((f) => (f.distance_yard ?? 0) >= 200)

  const groups = new Map<string, typeof fs>()
  for (const f of fs) {
    if (!f.pref) continue
    groups.set(f.pref, [...(groups.get(f.pref) ?? []), f])
  }
  const list = [...groups.entries()].sort((a, b) => b[1].length - a[1].length)

  const ld = [
    breadcrumb([
      { name: 'ホーム', url: '/' },
      { name: '計測機器から探す', url: '/equipment/' },
      { name: 'トップトレーサー', url: '/equipment/toptracer/' },
    ]),
    itemListLd('トップトレーサー導入施設', trace().map((f) => `/facility/${f.slug}/`)),
  ]
  return (
    <main className="wrap">
      <JsonLd data={ld} />
      <nav className="crumbs">
        <Link href="/">ホーム</Link> / <Link href="/equipment/">計測機器から探す</Link> / トップトレーサー
      </nav>

      <section className="hero">
        <div className="kicker">Toptracer Range</div>
        <h1>トップトレーサー導入の練習場（{fs.length}施設）</h1>
        <p className="lead">
          トップトレーサー・レンジは、打球の軌跡を画面上に表示する設備です。
          屋内のシミュレーションゴルフとは異なり、<strong>実際に飛んだ打球を追跡して表示する</strong>点が特長です。
        </p>
      </section>

      <div className="stats">
        <div><div className="v">{fs.length}</div><div className="k">導入施設</div></div>
        <div><div className="v">{free.length}</div><div className="k">計測が無料</div></div>
        <div><div className="v">{list.length}</div><div className="k">都道府県</div></div>
        <div><div className="v">{long.length}</div><div className="k">200ヤード以上</div></div>
      </div>

      <OfficialTables pageKey="equipment/toptracer" />

      <div className="verdict">
        <span className="tag">利用料について</span>
        <p>
          <strong>{fs.length}施設のうち{free.length}施設は、計測の利用料を「無料」と公表しています。</strong>
          これは<strong>計測機能の追加料金が不要</strong>という意味であり、
          練習場の打席料・ボール代は通常どおり必要です。
        </p>
        <p style={{ marginBottom: 0 }}>
          計測の利用料を有料と公表している施設は{paid.length}件です。金額は下表のとおりで、
          いずれも数百円以内となっています。
        </p>
      </div>

      <h2>計測が有料の施設（{paid.length}件）</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>施設</th><th>所在地</th><th>公表されている利用料</th></tr></thead>
          <tbody>
            {paid.map((f) => (
              <tr key={f.slug}>
                <td><Link href={`/facility/${f.slug}/`}>{f.name}</Link></td>
                <td>{f.pref}</td>
                <td>{f.usage_fee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="source">
        金額は出典の表記のまま掲載しています。
        {fs.filter((f) => !f.usage_fee).length > 0 && (
          <>
            {' '}なお、{fs.filter((f) => !f.usage_fee).length}件は出典に金額の記載がないため、
            無料・有料のいずれにも含めていません。
          </>
        )}
      </p>

      {/* 2026-12-25 「トップトレーサー 練習場」128@7.5・「トップトレーサー 導入 費用」10@8.0。GDO 公式（/ttr/about/・/ttr/inquiry/・/ttr/rangelist/）を 12/25 に確認。
          掲載件数は変えず、GDO の一覧に増えた2施設は案内だけ（掲載は別途） */}
      <h2>使い方・計測できる内容と導入費用（GDO 公式の記載）</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>項目</th><th>公式サイトの記載</th></tr></thead>
          <tbody>
            <tr><td>使い方</td><td>打席でいつも通りボールを打つと、弾道と計測情報が打席の画面に表示されます。専用アプリを使うと練習の記録を残せます</td></tr>
            <tr><td>計測の仕組み</td><td>屋根または天井のカメラが、打球が地面やネットに当たるまで追跡します。距離が短くネットに当たる練習場でも総飛距離が分かるとされています</td></tr>
            <tr><td>練習モード</td><td>フリー計測（飛距離・ボールスピードなど10種類）、クラブ別計測、TOPTRACER30（30球）、TOPTRACER12（12球）</td></tr>
            <tr><td>ゲーム</td><td>ニアピン、ドラコン、バーチャルゴルフ（世界の有名コース）、アングリーバードなど</td></tr>
            <tr><td>スマホ・アプリ</td><td>スマートフォンがなくても使えます。全打席にタッチパネル式の画面があり、触って進めるだけで操作できます</td></tr>
            <tr><td>導入費用（練習場の事業者向け）</td><td>公式は金額を公表していません。「ご導入打席数等の契約内容によって費用が異なります」とされ、見積もりは問い合わせ制です。専用の光回線や分電盤などの電気設備は事業者の負担です</td></tr>
            <tr><td>導入の条件（事業者向け）</td><td>30打席以上から（少ない打席数も状況により可）。契約期間は3年で、その後は1年ごとの自動更新。工期は契約から2か月程度。屋内は35ヤード以上の距離と、一番高い階から20m以上の高さが必要</td></tr>
            <tr><td>12月に追加された練習場</td><td>パームグリーン五台（茨城県那珂市・12月1日のお知らせ）、EAGLE GOLF Driving Range（熊本県八代市・12月11日のお知らせ）。どちらも計測は無料です。当サイトの{fs.length}施設にはまだ含めていません</td></tr>
          </tbody>
        </table>
      </div>
      <p className="source">
        出典：
        <a href="https://www.golfdigest.co.jp/ttr/about/" target="_blank" rel="noopener noreferrer">トップトレーサー・レンジとは？</a>／
        <a href="https://www.golfdigest.co.jp/ttr/inquiry/" target="_blank" rel="noopener noreferrer">事業者向けページ</a>／
        <a href="https://www.golfdigest.co.jp/ttr/rangelist/" target="_blank" rel="noopener noreferrer">練習場一覧</a>
        （2026年12月25日に確認）。
      </p>

      <h2>都道府県別の導入数</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>都道府県</th><th>施設数</th><th>うち計測無料</th></tr></thead>
          <tbody>
            {list.map(([pref, items]) => (
              <tr key={pref}>
                <td><Link href={`/area/${PREF_SLUG[pref]}/`}>{pref}</Link></td>
                <td className="num">{items.length}</td>
                <td className="num">{items.filter((f) => f.usage_fee === '無料').length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {list.map(([pref, items]) => (
        <div key={pref}>
          <h2>{pref}（{items.length}施設）</h2>
          <div className="cards">
            {items.map((f) => <FacilityCard key={f.slug} f={f} />)}
          </div>
        </div>
      ))}

      <p className="source">
        出典：GDO トップトレーサー・レンジ 練習場一覧（{asOf(GENERATED_AT)}の情報）。
        施設ごとの出典URLは各施設ページに記載しています。
      </p>
    </main>
  )
}
