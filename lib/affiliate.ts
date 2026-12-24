// アフィリエイト（2026-11-27〜）。ASP 提供のコードのまま使う（クリックURLと計測画像は対で使う・文言は変えない）。
// レントラックス（サイト 393472）・felmat（サイト 142071）の承認案件だけ。ほかのブランドは公式サイトへの通常リンクのまま。
// pixel は計測画像。TCS のテキストリンクは計測画像なしで発行されるため省略可。
export type Affiliate = { href: string; label: string; pixel?: string; asp: string }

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
  // もしも（サイト 701965）のサンクチュアリゴルフ 7769・GANTT GOLF 4006・コモ 2511 は 2026-12-13 に撤去
  // （12/7 もしも側でメディア削除・復活申請はしない＝12/9 宣言の既定案A）。代わりに BRAND_OFFICIAL_LINKS の通常リンクをブランド頁に出す。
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
  // サンクチュアリゴルフ（A8 s00000015530001・体験レッスン受講＋入会・2026-12-20 承認・2026-12-23 設置）。横浜店・大宮店は NO_AFFILIATE_FACILITIES で除外のまま。
  sanctuarygolf: {
    href: 'https://px.a8.net/svt/ejp?a8mat=4BIQI9+FXDCQQ+3BTW+5YJRM',
    label: '【サンクチュアリゴルフ】',
    pixel: 'https://www12.a8.net/0.gif?a8mat=4BIQI9+FXDCQQ+3BTW+5YJRM',
    asp: 'a8',
  },
  // GOLFTEC（TCSアフィリエイト GDT1・来店完了・2026-12-23 設置）。管理画面のテキストリンク原稿のまま（計測画像の発行なし）。計測URLは開いていない。
  golftec: {
    href: 'https://www.tcs-asp.net/alink?AC=C139536&LC=GDT1&SQ=25&isq=100',
    label: 'ゴルフダイジェスト・オンライン',
    asp: 'tcs',
  },
}

// 広告主の規定で広告リンクを出さない施設（施設 slug）。サンクチュアリゴルフ（もしも 7769）は横浜店・大宮店が掲載不可（12/13 撤去後も、再設置時の誤掲載防止のため残す）。
export const NO_AFFILIATE_FACILITIES = new Set(['sanctuarygolf-yokohama-sakuragicho', 'sanctuarygolf-omiya'])

// 施設頁の「公式サイトを見る」ボタンを出さないブランド（広告リンクと並ぶと送客が分散するため）。
// GOLFTEC：2026-12-24 TCS 山崎様の指摘 → MediaXAI「不要。削除して」。出典欄の公式URLは情報の根拠なので残す。他ブランドへは指示なしに広げない。
export const HIDE_OFFICIAL_BUTTON_BRANDS = new Set(['golftec'])

// 広告リンクを外したブランドの、公式サイトへの通常リンク（ブランド頁に出す。施設頁は各店の「公式サイトを見る」がある）。
// URL は 2026-12-13 に UA なし curl で 200 を確認した公式トップ。
export const BRAND_OFFICIAL_LINKS: Record<string, { href: string; label: string }> = {
  sanctuarygolf: { href: 'https://range.sanctuarygolf.jp/', label: 'サンクチュアリゴルフの公式サイトを見る' },
  ganttgolf: { href: 'https://ganttgolf.com/', label: 'GANTT GOLF（ガントゴルフ）の公式サイトを見る' },
  'como-golfers-academy': { href: 'https://golflesson.co.jp/', label: 'コモゴルファーズアカデミーの公式サイトを見る' },
}

export const affiliateFor = (brandSlug?: string | null): Affiliate | undefined =>
  brandSlug ? AFFILIATES[brandSlug] : undefined
