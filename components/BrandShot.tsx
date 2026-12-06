/* eslint-disable @next/next/no-img-element */
import captures from '../data/brand-captures.json'

// ブランドの公式サイトのキャプチャ＋出典（2026-10-16 MediaXAI「各サービス名の紹介箇所は該当の公式サイトをキャプチャの上、画像掲載して」）。
// 撮影は scripts/capture-brands/run.sh（撮影元URL・日付は data/brand-captures.json）。キャプチャの無いブランドは何も出さない。
const CAP: Record<string, { name: string; captured_at: string }> = Object.fromEntries(
  (captures as { slug: string; name: string; captured_at: string }[]).map((c) => [c.slug, c]),
)
const jp = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return `${y}年${m}月${dd}日` }
export const hasBrandShot = (slug: string) => !!CAP[slug]
// 2026-12-06 ブランド詳細頁では「出典：…（10月16日時点）」が料金・店舗の確認日（早見表の確認日）と食い違って読めた
//   （/brand/ganttgolf/ は 12/5 確認なのに冒頭が 10/16）。日付は撮影日として正しいので、撮影日だと分かる文言にする（shotLabel）。
//   施設頁・/brand/ 一覧・トップは従来の文言のまま（約1,200頁を動かさないため）。
export default function BrandShot({ slug, name, compact = false, shotLabel = false }: { slug: string; name: string; compact?: boolean; shotLabel?: boolean }) {
  const cap = CAP[slug]
  if (!cap) return null
  if (compact) return <img className="g-thumb" src={`/images/brands/${slug}.webp`} alt={`${name} 公式サイト`} width={1280} height={800} loading="lazy" />
  return (
    <figure className="g-shot">
      <img src={`/images/brands/${slug}.webp`} alt={`${name} 公式サイトのトップページ`} width={1280} height={800} loading="lazy" />
      {shotLabel
        ? <figcaption>画像：{name} 公式サイトのトップページ（{jp(cap.captured_at)}撮影）</figcaption>
        : <figcaption>出典：{name} 公式サイト（{jp(cap.captured_at)}時点）</figcaption>}
    </figure>
  )
}
