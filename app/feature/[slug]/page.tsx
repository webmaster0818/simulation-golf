import { pageUrlMeta } from '../../../lib/meta'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  SITE, FEATURES, byFeature, PREF_SLUG, asOf, GENERATED_AT,
} from '../../../lib/data'
import FacilityCard from '../../../components/FacilityCard'
import OfficialTables from '../../../components/OfficialTables'
import { JsonLd, breadcrumb, itemListLd } from '../../../lib/seo'

type Params = { slug: string }

export function generateStaticParams(): Params[] {
  return FEATURES.map((f) => ({ slug: f.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const ft = FEATURES.find((x) => x.slug === slug)
  if (!ft) return {}
  const n = byFeature(slug).length
  return {
    title: `${ft.label}シミュレーションゴルフ${n}施設｜全国一覧`,
    description: `${ft.note}の全国一覧です（${n}件）。各施設の公式サイトの掲載内容をもとに判定しています。`,
    ...pageUrlMeta(`/feature/${slug}/`),
  }
}

export default async function FeaturePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const ft = FEATURES.find((x) => x.slug === slug)
  if (!ft) return null
  const fs = byFeature(slug)

  const groups = new Map<string, typeof fs>()
  for (const f of fs) {
    if (!f.pref) continue
    groups.set(f.pref, [...(groups.get(f.pref) ?? []), f])
  }
  const list = [...groups.entries()].sort((a, b) => b[1].length - a[1].length)

  const ld = [
    breadcrumb([
      { name: 'ホーム', url: '/' },
      { name: ft.label, url: `/feature/${slug}/` },
    ]),
    itemListLd(`${ft.label}シミュレーションゴルフ`, fs.map((f) => `/facility/${f.slug}/`)),
  ]
  return (
    <main className="wrap">
      <JsonLd data={ld} />
      <nav className="crumbs"><Link href="/">ホーム</Link> / {ft.label}</nav>
      <section className="hero">
        <div className="kicker">Filter</div>
        <h1>{ft.label}シミュレーションゴルフ（{fs.length}件）</h1>
        <p className="lead">{ft.note}の一覧です。</p>
      </section>

      {/* 2026-12-28 キーのある条件だけ表が出る（lib/page-official-tables.ts） */}
      <OfficialTables pageKey={`feature/${slug}`} />

      <div className="verdict">
        <span className="tag">判定の基準</span>
        <p style={{ marginBottom: 0 }}>
          本ページには、{ft.note}のみを掲載しています。
          公式サイトに該当する記載がない施設は、設備がないとは限りませんが、確認ができないため本一覧には含めていません。
        </p>
      </div>

      {list.map(([pref, items]) => (
        <div key={pref}>
          <h2>{pref}（{items.length}件）</h2>
          <div className="cards">
            {items.map((f) => <FacilityCard key={f.slug} f={f} />)}
          </div>
          <p className="source">
            <Link href={`/area/${PREF_SLUG[pref]}/`}>{pref}の施設をすべて見る</Link>
          </p>
        </div>
      ))}

      <h2>ほかの条件から探す</h2>
      <div className="chips">
        {FEATURES.filter((x) => x.slug !== slug).map((x) => (
          <Link key={x.slug} href={`/feature/${x.slug}/`}>
            {x.label}<span className="c">{byFeature(x.slug).length}</span>
          </Link>
        ))}
      </div>
      <p className="source">{asOf(GENERATED_AT)}の公式サイトの掲載内容にもとづいています。</p>
    </main>
  )
}
