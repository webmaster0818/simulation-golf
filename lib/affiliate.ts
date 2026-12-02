// アフィリエイト（2026-11-27〜）。ASP 提供のコードのまま使う（クリックURLと計測画像は対で使う・文言は変えない）。
// レントラックス（サイト 393472）・felmat（サイト 142071）の承認案件だけ。ほかのブランドは公式サイトへの通常リンクのまま。
export type Affiliate = { href: string; label: string; pixel: string; asp: string }

export const AFFILIATES: Record<string, Affiliate> = {
  // HYPERION（product 11160・テキスト1 → https://hyperion-golf.com/）
  hyperion: {
    href: 'https://www.rentracks.jp/adx/r.html?idx=0.72174.393472.7884.11160&dna=134766',
    label: '【HYPERION（ヒューペリオン）】',
    pixel: 'https://www.rentracks.jp/adx/p.gifx?idx=0.72174.393472.7884.11160&dna=134766',
    asp: 'rentracks',
  },
  // Your Golf Space（product 16375・テキスト1 → https://yourgolfspace.jp/）
  yourgolfspace: {
    href: 'https://www.rentracks.jp/adx/r.html?idx=0.72174.393472.11487.16375&dna=183677',
    label: 'Your Golf Space（ユアゴルフスペース）',
    pixel: 'https://www.rentracks.jp/adx/p.gifx?idx=0.72174.393472.11487.16375&dna=183677',
    asp: 'rentracks',
  },
  // FiT24インドアゴルフ（felmat 11588「【FiT24】・【FiT24インドアゴルフ】」・2026-12-02 設置）。href・計測画像は felmat 提供コードのまま。
  // 文言は felmat 規約13条に従い <a> の中身だけ短縮（原稿「【日本全国に店舗あり】24時間トレーニングOKのフィットネスジム【FiT24】・【FiT24インドアゴルフ】」）。
  'fit24-indoor-golf': {
    href: 'https://t.felmat.net/fmcl?ak=M11588F.1.E159586D.B142071C',
    label: '【FiT24】・【FiT24インドアゴルフ】',
    pixel: 'https://t.felmat.net/fmimp/M11588F.E159586D.B142071C',
    asp: 'felmat',
  },
  // ZERO FUSIONゴルフスクール（felmat 3816・サイト 142071・2026-12-02 設置）。felmat 管理画面のテキストリンク原稿のまま（文言・URL・計測画像とも改変なし）。
  // 取得記録 ~/.openclaw/workspace/asp-felmat/approved-codes-20261202/felmat-golf-3816-zero-fusion.json
  'zero-fusion': {
    href: 'https://t.felmat.net/fmcl?ak=G3816M.1.L72664C.B142071C',
    label: 'ゼロフュージョンゴルフスクール無料体験受付中『大好評！初心者育成プログラムあります』',
    pixel: 'https://t.felmat.net/fmimp/G3816M.L72664C.B142071C',
    asp: 'felmat',
  },
}

export const affiliateFor = (brandSlug?: string | null): Affiliate | undefined =>
  brandSlug ? AFFILIATES[brandSlug] : undefined
