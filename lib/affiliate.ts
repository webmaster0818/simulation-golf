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
  // もしも（サイト 701965「SIM GOLF SEARCH」・2026-12-04 設置）。自由テキスト原稿の href・計測画像のまま（文言は自由テキスト枠に当サイトで記入）。計測URLは開いていない。
  // サンクチュアリゴルフ（もしも 7769・体験レッスン申込）。広告主の規定で横浜店・大宮店は掲載不可＝その2施設のページには出さない（NO_AFFILIATE_FACILITIES）。
  sanctuarygolf: {
    href: 'https://af.moshimo.com/af/c/click?a_id=5939265&p_id=7769&pc_id=22514&pl_id=96761',
    label: 'サンクチュアリゴルフの体験レッスンを申し込む',
    pixel: 'https://i.moshimo.com/af/i/impression?a_id=5939265&p_id=7769&pc_id=22514&pl_id=96761',
    asp: 'moshimo',
  },
  // GANTT GOLF（もしも 4006・初回診断レッスン受講または施設見学の予約申込）
  ganttgolf: {
    href: 'https://af.moshimo.com/af/c/click?a_id=5939267&p_id=4006&pc_id=10080&pl_id=55164',
    label: 'GANTT GOLF（ガントゴルフ）の体験・見学を予約する',
    pixel: 'https://i.moshimo.com/af/i/impression?a_id=5939267&p_id=4006&pc_id=10080&pl_id=55164',
    asp: 'moshimo',
  },
  // コモゴルファーズアカデミー（もしも 2511・体験レッスン申込み）
  'como-golfers-academy': {
    href: 'https://af.moshimo.com/af/c/click?a_id=5939268&p_id=2511&pc_id=5550&pl_id=32479',
    label: 'コモゴルファーズアカデミーの体験レッスンを申し込む',
    pixel: 'https://i.moshimo.com/af/i/impression?a_id=5939268&p_id=2511&pc_id=5550&pl_id=32479',
    asp: 'moshimo',
  },
  // A8.net（サイト 043「SIM GOLF SEARCH」・2026-12-04 設置）。A8 管理画面のテキストリンク原稿のまま（文言・URL・計測画像とも改変なし）。計測URLは開いていない。
  // ライザップゴルフ（A8 s00000001671069・新規来店）。施設データベースに無いため /brand/rizapgolf/ と地域別ページに出す。
  rizapgolf: {
    href: 'https://px.a8.net/svt/ejp?a8mat=4BIH3G+C38SEA+CW6+BF23HE',
    label: 'RIZAP GOLF',
    pixel: 'https://www11.a8.net/0.gif?a8mat=4BIH3G+C38SEA+CW6+BF23HE',
    asp: 'a8',
  },
  // GOLF NEXT 24（A8 s00000024192001・新規入会）
  'golf-next-24': {
    href: 'https://px.a8.net/svt/ejp?a8mat=4BIH3G+C4FNLU+56O0+60H7M',
    label: '【室内で友人や家族とラウンドGOLFNEXT24】',
    pixel: 'https://www17.a8.net/0.gif?a8mat=4BIH3G+C4FNLU+56O0+60H7M',
    asp: 'a8',
  },
}

// 広告主の規定で広告リンクを出さない施設（施設 slug）。サンクチュアリゴルフ（もしも 7769）は横浜店・大宮店が掲載不可。
export const NO_AFFILIATE_FACILITIES = new Set(['sanctuarygolf-yokohama-sakuragicho', 'sanctuarygolf-omiya'])

export const affiliateFor = (brandSlug?: string | null): Affiliate | undefined =>
  brandSlug ? AFFILIATES[brandSlug] : undefined
