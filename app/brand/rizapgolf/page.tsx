import AffiliateCta from '../../../components/AffiliateCta'
import { affiliateFor } from '../../../lib/affiliate'
import { pageUrlMeta } from '../../../lib/meta'
import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd, breadcrumb, faqLd } from '../../../lib/seo'
import { RIZAP, RIZAP_AREAS, perLesson, ymd } from '../../../lib/rizap'
import { yen } from '../../../lib/brand-facts'

// 2026-11-16 kwexp「ライザップゴルフ 料金」（aramakijake 月1,280）。施設データベースには入れていない（lib/rizap.ts の注記）
const R = RIZAP
const c16 = R.course_fees[0]

// 2026-12-24 受け皿強化：/plan・/faq・/lp/note-01・スタジオ会則・プライムサービス会員規約（2026.4.1）・お知らせ・全19店舗の店舗ページを 12/24 に確認（地域別ページと共用の rizapgolf.json の checked は据え置き）
// 2027-01-03 受け皿強化：/plan・/faq・/lp/note-01・公式トップ・スタジオ会則を 1/3 に再確認（食い違いなし）。店舗ページは 1/2、プライムサービス会員規約と第三者サイト4件は 12/24 のまま
// （PAGE_CHECKED を進めても、その日に開いていない頁の日付が一緒に進まないように分けている）
const PAGE_CHECKED = '2027-01-03'
const STORES_CHECKED = '2027-01-02'
const PRIME_CHECKED = '2026-12-24'
const THIRD_PARTY_CHECKED = '2026-12-24'
const KIYAKU_URL = 'https://www.rizap-golf.jp/common/kiyaku_190716.pdf'
const FAQ_URL = 'https://www.rizap-golf.jp/faq'
// 公式お知らせ 2026.03.01「プライムサービス会員規約変更のお知らせ」に添付の PDF（2026.4.1 版）
const PRIME_NEWS_URL = 'https://www.rizap-golf.jp/information/detail?topics_id=219'
const TOP_URL = 'https://www.rizap-golf.jp/'
const NOTE_URL = 'https://www.rizap-golf.jp/lp/note-01'
const INSTALLMENT_TOTAL = 692862
// PRIME の月額コース（月8回 税込77,000円・公式の単価換算の前提）。総額の比較は当サイトの計算
const PRIME_MONTHLY = 77000
const primeTotal = (months: number) => R.prime.registration_inc + R.admission_inc + PRIME_MONTHLY * months
// 中途解約の計算例（会則21条の式・当サイトの計算）：16回コースを4回受けた後に解約
const EX_DONE = 4
const exRemain = Math.floor((c16.inc / c16.lessons) * (c16.lessons - EX_DONE))
const exFee = Math.min(Math.floor(exRemain * 0.1), 20000)

export const metadata: Metadata = {
  title: `ライザップゴルフの料金と評判で気になる点｜16回 税込${yen(c16.inc)}〜・30日返金保証・全${R.stores.length}店舗`,
  description:
    `ライザップゴルフの料金（16回 税込${yen(c16.inc)}〜・入会金 税込${yen(R.admission_inc)}）と、評判で話題になる料金・自主練の予約・トレーナーとの相性・返金と中途解約の条件を公式サイトと会則で確認。BASIC/PRIMEの違い、全${R.stores.length}店舗も掲載。`,
  ...pageUrlMeta('/brand/rizapgolf/'),
}

export default function RizapGolfPage() {
  const checked = ymd(PAGE_CHECKED)
  const rows = R.course_fees.map((c) => ({
    ...c,
    per: perLesson(c.inc, c.lessons),
    perWithAdm: perLesson(c.inc + R.admission_inc, c.lessons),
  }))
  const faq = [
    {
      q: 'ライザップゴルフの料金はいくらですか。',
      a: `公式サイトでは、通常コース（BASICプラン）が全16回 税込${yen(c16.inc)}・全24回 税込${yen(R.course_fees[1].inc)}・全32回 税込${yen(R.course_fees[2].inc)}と案内されています。いずれのコースも別途 入会金 税込${yen(R.admission_inc)}がかかります（16回コースと入会金は${checked}に料金ページで、24回・32回コースは${ymd(STORES_CHECKED)}に店舗ページで確認）。`,
    },
    {
      q: '月額制ですか。',
      a: `BASICプランは16回・24回・32回の回数ごとのコース料金で、月額制ではありません。PRIMEプランは、入会金と登録料を払ったうえで月額コース（月8回なら税込${yen(PRIME_MONTHLY)}）を契約する前払いの月額制です。どちらも通い放題ではなく、受けられるレッスンの回数が決まっています。`,
    },
    {
      q: '体験はできますか。入会しないといけませんか。',
      a: `非会員は初回限定で「${R.diagnosis.text}」を受けられます。公式のよくある質問では、診断を受けても必ず入会する必要はなく、体験レッスンのみの参加でも問題ないと案内されています。`,
    },
    {
      q: 'レッスンは週に何回通うものですか。',
      a: `1レッスンは${R.lesson_minutes}分で、公式のよくある質問では「基本的には週2回のレッスンを推奨」とされています。レッスンのない日は担当トレーナーがオンラインでサポートします。`,
    },
    {
      q: '通っている店舗とは別の店舗でレッスンを受けられますか。',
      a: `レッスンは所属店舗で受ける決まりです（専属トレーナーが一貫して担当するため）。自主練習は全国${R.stores.length}店舗のどこでも利用できます。`,
    },
    {
      q: '初心者でも通えますか。友人と一緒に受けられますか。',
      a: '公式のよくある質問では、クラブの握り方から教えるため初心者も多いと案内されています。レッスンは1人ずつのマンツーマンで、友人と一緒には受けられません（本人の同意があれば見学は相談可）。',
    },
    {
      q: '30日間の返金保証に手数料はかかりますか。分割払いでも使えますか。',
      a: 'スタジオ会則（第26条）では、支払い済みの諸費用の全額を返還すると定められており、手数料の定めはありません。一方、公式の料金ページの説明は「コース代金を全額返金」で、書き方が違います。入会金も戻るかは、契約の前に店舗で確かめてください。分割払いの場合も、料金ページに「金利を含めたレッスンプラン期間の全額が返金対象」と記載されています。ただし、物品と60分3,300円のゴルフ力診断は対象外で、来店して書面で手続きし、利用すると再入会できません。',
    },
    {
      q: '30日を過ぎてからやめるとどうなりますか。',
      a: `スタジオ会則（第21条）の中途解約になります。未消化の回数分のコース費用から「その10%相当額または20,000円のいずれか低い金額」を差し引いて返還され、コース費用以外（入会金など）は返還されません。たとえば16回コースを${EX_DONE}回受けて解約すると、未消化分 約${yen(exRemain)}から${yen(exFee)}を引いた約${yen(exRemain - exFee)}が返還の目安です（当サイトの計算）。分割払いの場合は残りの回数分の支払いがなくなる一方、初回レッスン後の解約では分割の手数料（一括との差額）を支払います。`,
    },
    {
      q: 'PRIMEプランの月額コースは、いつまでに申し出れば解約できますか。',
      a: `プライムサービス会員規約（2026年4月1日版・第18条）では、前月16日から当月15日までに所定の書面で申し出ると、翌月末で解約になります。16日以降の申し出は翌々月末の解約です。登録料 税込${yen(R.prime.registration_inc)}は、30日間の全額返金保証を使う場合などを除いて返金されません。会員資格に有効期限はなく、解約した後も月額コースを申し込み直せます。`,
    },
    {
      q: '期限内にレッスンを消化できないときは。',
      a: 'スタジオ会則（第20条）では、コースの有効期限内に規定回数のレッスンを受けられないときは、所定の書面で有効期限の延長手続きができると定められています。延長できる期間は施設内の規則によるとされ、公式サイトには記載がありません。PRIMEプランの月額コースは別の決まりで、使わなかった回数は翌月中に限り繰り越せます（会員規約 第17条）。',
    },
  ]
  const ld = [
    breadcrumb([
      { name: 'ホーム', url: '/' },
      { name: 'ブランドから探す', url: '/brand/' },
      { name: 'ライザップゴルフ', url: '/brand/rizapgolf/' },
    ]),
    faqLd(faq),
  ]
  return (
    <main className="wrap">
      <JsonLd data={ld} />
      <nav className="crumbs">
        <Link href="/">ホーム</Link> / <Link href="/brand/">ブランドから探す</Link> / ライザップゴルフ
      </nav>

      <section className="hero">
        <div className="kicker">rizapgolf</div>
        <h1>ライザップゴルフ（RIZAP GOLF）の料金と、評判で気になる点</h1>
        <p className="lead">
          ライザップゴルフの通常コースは、全16回（2ヶ月）で税込{yen(c16.inc)}からです。
          別途、入会金 税込{yen(R.admission_inc)}がかかるため、16回コースの支払総額は税込{yen(c16.inc + R.admission_inc)}です。
          1回（{R.lesson_minutes}分）あたりに直すと、入会金を含めて約{yen(rows[0].perWithAdm)}です（当サイトの計算）。
        </p>
        <p className="lead">
          評判で話題になりやすいのは「料金の高さ」「自主練習の予約」「担当トレーナーとの相性」です。
          料金は2ヶ月で税込43万円台からとまとまった額になりますが、初回利用日から30日間は自己都合でも全額返金の保証があり（手数料の定めなし）、
          相性はこの期間に確かめられます。自主練習は全{R.stores.length}店舗で1日1枠（50分）まで使えますが、予約の入っていない部屋に限られます。
        </p>
        <p className="lead">
          金額・条件は{checked}に公式サイトの料金ページ・よくある質問・会則で確認しました。
          全{R.stores.length}店舗の店舗ページ（24回・32回コースの料金を含む）は{ymd(STORES_CHECKED)}に確認し、店舗による料金の違いはありませんでした。PRIMEプランの会員規約は{ymd(PRIME_CHECKED)}の確認です。
        </p>
      </section>
      <AffiliateCta a={affiliateFor('rizapgolf')!} name="ライザップゴルフ" />

      <h2>コース料金と1回あたりの金額</h2>
      <div className="tablewrap">
        <table>
          <thead>
            <tr><th>コース</th><th>コース料金（税込）</th><th>1回あたり（税込）</th><th>入会金を含む1回あたり（税込）</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.lessons}>
                <td>全{r.lessons}回</td>
                <td className="num">{yen(r.inc)}<br /><span className="sub">（税抜{yen(r.ex)}）</span></td>
                <td className="num">約{yen(r.per)}</td>
                <td className="num">約{yen(r.perWithAdm)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="source">
        コース料金は公式の店舗ページ「プラン・料金」の通常コース（飛距離アッププログラムも同額）の掲載額です。
        1回あたりの金額は、当サイトがコース料金（と入会金 税込{yen(R.admission_inc)}）を回数で割って円未満を切り捨てたものです。
        公式サイトでは16回コース・入会金込みの単価を「27,362円(税込)/回」と案内しており、当サイトの計算と一致します。
        回数が増えるほど1回あたりの金額は下がります。
      </p>

      <h2>初期費用・プランの違い</h2>
      <dl className="spec">
        <div><dt>入会金</dt><dd>税込{yen(R.admission_inc)}（50,000円＋税）。いずれのコースにもかかります</dd></div>
        <div><dt>分割払い</dt><dd>{R.installment}。一括（税込{yen(c16.inc + R.admission_inc)}）との差は{yen(INSTALLMENT_TOTAL - (c16.inc + R.admission_inc))}です（当サイトの計算）。30日間の返金保証を使う場合は、金利を含めた全額が返金対象と案内されています</dd></div>
        <div><dt>返金保証</dt><dd>{R.refund}。スタジオ会則（第26条）に手数料の定めはありません</dd></div>
        <div><dt>体験</dt><dd>{R.diagnosis.text}。支払いはクレジットカード・デビットカード・交通系電子マネーに限られます（公式の店舗ページ）。返金保証の対象外です</dd></div>
      </dl>

      <h3>BASICプランとPRIMEプランの違い</h3>
      <div className="tablewrap">
        <table>
          <thead><tr><th>項目</th><th>BASICプラン</th><th>PRIMEプラン</th></tr></thead>
          <tbody>
            <tr><td>公式の「おすすめの方」</td><td>短期的に結果を出したい方</td><td>結果と技術の定着を欲張りたい方・コストパフォーマンスを優先する方</td></tr>
            <tr><td>契約期間</td><td>2ヶ月〜</td><td>2ヶ月〜（PRIMEプラン契約者の平均継続期間26ヶ月・2022年度実績）</td></tr>
            <tr><td>コース料金（全16回・2ヶ月〜）</td><td className="num">税込{yen(c16.inc)}〜</td><td className="num">税込{yen(R.prime.from_inc)}〜</td></tr>
            <tr><td>初期費用</td><td>入会金 税込{yen(R.admission_inc)}</td><td>入会金 税込{yen(R.admission_inc)}＋PRIMEプラン登録料 税込{yen(R.prime.registration_inc)}</td></tr>
            <tr><td>公式の単価換算（税込）</td><td className="num">27,362円/回<br /><span className="sub">月8回191,400円×2ヶ月＋入会金（総額437,800円）</span></td><td className="num">12,269円/回<br /><span className="sub">月8回77,000円×26ヶ月＋登録料・入会金（総額2,552,000円）</span></td></tr>
            <tr><td>プラン契約特典</td><td>なし</td><td>練習キット（通常 税込58,300円相当）プレゼント・ラウンドレッスン費用50%OFF・LEXIMブランドアイテム50%OFF（対象商品）・RIZAPのサプリメント50%OFF・自主練習用ルームレンタル優遇</td></tr>
            <tr><td>chocoZAP</td><td>プログラム期間中無料</td><td>プログラム期間中無料</td></tr>
            <tr><td>30日間全額返金保証</td><td>あり</td><td>あり（入会特典は返品が必要）</td></tr>
          </tbody>
        </table>
      </div>
      <p className="source">
        PRIMEプランは初期費用が大きく、単価が下がるのは長く続けた場合です（公式の12,269円は26ヶ月続けた前提の換算値）。
        公式サイトでは入会者のPRIMEプラン契約者割合を39.1%（2026年2月末実績）としています。
        出典：<a href={R.plan_url} target="_blank" rel="noopener noreferrer">ライザップゴルフ公式「プラン・料金」</a>（{checked}確認）。
        料金・条件は変更される場合がありますので、ご利用前に公式サイトにてご確認ください。
      </p>

      <h3>2ヶ月・3ヶ月・4ヶ月で終える場合の総額</h3>
      <p>
        月8回のペースで4ヶ月（32回）までに終えるなら、BASICプランのほうが総額は小さくなります。
        PRIMEプランは登録料 税込{yen(R.prime.registration_inc)}が先にかかるためです。
      </p>
      <div className="tablewrap">
        <table>
          <thead><tr><th>期間と回数</th><th>BASICプランの総額</th><th>PRIMEプランの総額</th><th>差</th></tr></thead>
          <tbody>
            {R.course_fees.map((c) => {
              const months = c.lessons / 8
              const basic = c.inc + R.admission_inc
              const prime = primeTotal(months)
              return (
                <tr key={c.lessons}>
                  <td>{months}ヶ月（{c.lessons}回）</td>
                  <td className="num">{yen(basic)}</td>
                  <td className="num">{yen(prime)}</td>
                  <td className="num">BASICが{yen(prime - basic)}少ない</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="source">
        すべて税込で、当サイトの計算です。BASICプランはコース料金＋入会金、PRIMEプランは月8回 {yen(PRIME_MONTHLY)}×月数＋登録料＋入会金で計算しました。
        BASICプランで33回以上続ける場合の料金は公式サイトに記載がないため、5ヶ月目以降は比べていません。
      </p>

      <h3>PRIMEプランの月額コースの決まり</h3>
      <p>PRIMEプランには、会則とは別に会員規約（2026年4月1日版）があります。申し込む前に確かめたい条件をまとめました。</p>
      <div className="tablewrap">
        <table>
          <thead><tr><th>項目</th><th>会員規約の内容</th></tr></thead>
          <tbody>
            <tr><td>支払い</td><td>前払いの月額制。翌月と翌々月の2ヶ月分の利用料を支払います。月額コースは申し込んだ当月には使えず、当月に受けたい場合は1回分の料金でオプションを購入します（第16条）</td></tr>
            <tr><td>選べる回数</td><td>月24・20・16・12・8・4・2回。月2回は、月額コースを48回以上かベーシックコースを16回以上受けた人だけが選べます（第20条）</td></tr>
            <tr><td>回数の変更</td><td>前月11日〜当月10日に書面で申し出ると、翌月から変わります。変更できるのは利用開始から3ヶ月目以降です（第20条）</td></tr>
            <tr><td>予約の変更・キャンセル</td><td>予約の12時間前まで。過ぎると1回分を使ったことになります（第17条）</td></tr>
            <tr><td>使わなかった回数</td><td>翌月中に限り繰り越せます。翌々月には繰り越せず、返金もありません（第16・17条）</td></tr>
            <tr><td>解約</td><td>前月16日〜当月15日に書面で申し出ると、翌月末で解約（第18条）</td></tr>
            <tr><td>登録料</td><td>30日間の全額返金保証を使う場合などを除き、返金されません。会員資格に有効期限はなく、解約後も月額コースを申し込み直せます（第5・21・22条）</td></tr>
          </tbody>
        </table>
      </div>
      <p className="source">
        出典：<a href={PRIME_NEWS_URL} target="_blank" rel="noopener noreferrer">公式のお知らせ（2026年3月1日）に掲載の「RIZAPGOLF プライムサービス会員規約」</a>（{ymd(PRIME_CHECKED)}確認）。
        締切日が営業日でない場合は、その前の営業日が締切です。
      </p>

      <h2>料金に含まれるもの（公式サイトの案内）</h2>
      <ul>
        <li>{R.equipment}でのマンツーマンレッスン（1回{R.lesson_minutes}分・専属トレーナーが一貫して担当）</li>
        <li>レッスンルームの「傾斜」「ラフ」「パッティングスペース」など、コースに近い練習ができる設備（公式「よくある質問」）</li>
        <li>{R.self_practice}。所属店舗以外の店舗でも使えます</li>
        <li>{R.rental}</li>
        <li>レッスン外のオンラインアドバイス（自主練習の動画をLINEで送るとトレーナーが練習メニューを返す）・レッスンのレビュー動画</li>
        <li>中間カウンセリング（定期的なプランの見直し）</li>
        <li>クラブフィッティング（クラブの購入費・工賃は別途）</li>
        <li>コンビニジム「chocoZAP」の無料利用（プログラム期間中）</li>
        <li>RIZAPボディメイクの1回体験</li>
        <li>レッスン・自主練習のたびにオリジナルウォーターを1本</li>
      </ul>
      <p className="source">ラウンドレッスンはオプションメニューです（公式「レッスンの流れ」）。</p>

      <h2>評判で話題になりやすい点と、公式の条件</h2>
      <p>
        第三者サイト4件で口コミとその要約を読むと、評価されているのは「原因の説明の分かりやすさ」と「個室で集中できること」、
        気になる点は「料金の高さ」と「成果の個人差」でした。
        自主練習の予約は店舗で声が分かれ、新宿南口店には「取りにくい」、六本木店には「取りやすい」という趣旨の声が紹介されています。
        診断のあとに強く勧められたという声は、3〜8年前の投稿として紹介されていました。
      </p>
      <p className="source">
        参照した第三者サイト（{ymd(THIRD_PARTY_CHECKED)}閲覧）：tokyo-indoorgolf.com（4店舗の口コミ・2026年12月16日更新）、jgra.or.jp（新宿南口店・2026年12月7日）、tk-golf.com（2026年版）、楽天GORA（千葉店のクチコミ4件・2023年12月〜2025年7月）。
        広告を含むサイトもあります。件数が少ない店舗もあり、全店舗の傾向とは限りません。当サイトは口コミの本文と評価点を掲載していません。
      </p>
      <p>気になる点ごとに、公式サイトと会則に書かれている条件をまとめました。</p>
      <div className="tablewrap">
        <table>
          <thead><tr><th>気になる点</th><th>公式の条件</th><th>入会前に確かめること</th></tr></thead>
          <tbody>
            <tr><td>料金が高い</td><td>16回 税込{yen(c16.inc)}＋入会金。分割は最大60回（実質年率19.8%）で、総額は一括より{yen(INSTALLMENT_TOTAL - (c16.inc + R.admission_inc))}多くなる例が示されています</td><td>一括と分割の総額、何回コースにするか</td></tr>
            <tr><td>自主練習の予約</td><td>入会中の人が、予約の入っていないレッスンルームを1日1枠（50分）まで。予約は前日か当日。全{R.stores.length}店舗で利用可</td><td>通いたい時間帯に使えるか（混み具合は公式に記載なし）</td></tr>
            <tr><td>担当トレーナーとの相性</td><td>専属トレーナーが一貫して担当し、レッスンは所属店舗で受けます。返金保証の例に「トレーナーと気が合わない・楽しくない」も挙がっています。会則では、トレーナーの病気などやむを得ない事情で担当が変わることがあり、決まった段階で会員に知らせるとされています</td><td>30日以内に相性を判断できる回数を受けられるか（週2回推奨）</td></tr>
            <tr><td>成果が出るか</td><td>公式の「92%が100切り」は、レッスン前スコア100〜135の体験者13人の2ヶ月の実績（2020年11月・日本臨床試験協会調べ）です。飛距離アッププログラムでは、体験者27人（12〜79歳）のうち、2ヶ月後にドライバーの飛距離が伸びた割合が96.3%とされています（2023年2月・日本臨床試験協会調べ・インドアのシミュレーターで計測）。公式はどちらにも、結果には個人差があり効果を保証しないと書いています。公式トップの「レッスン満足度98.9%」は、2022年6月に来店した入会者のうち任意アンケートに答えた268人の回答です（RIZAP GOLF調べ）</td><td>自分のスコアが対象の範囲か、自主練習の時間を取れるか</td></tr>
            <tr><td>入会の勧誘</td><td>よくある質問に「無理な勧誘は一切いたしません」とあり、体験レッスンだけの参加もできます</td><td>その場で決めない場合は、総額と返金の条件を聞いて持ち帰る</td></tr>
            <tr><td>通えなくなったとき</td><td>初回利用日から30日間は自己都合でも全額返金（来店・書面）。30日を過ぎると中途解約で、未消化分から10%か20,000円の低いほうを引いて返還。入会金は返還なし</td><td>入会金も返金の対象か（料金ページは「コース代金」、会則第26条は「支払い済みの諸費用の全額」）、30日の起算日（初回利用日）、期限の延長手続き（会則第20条）</td></tr>
            <tr><td>予約のキャンセル</td><td>公式サイトに「当社規定料金を請求する場合がございます」とあり、金額は記載なし。会則では無断で3回以上休むと除名の対象になります。PRIMEプランの月額コースは12時間前が締切です</td><td>BASICプランのキャンセルの締切と料金（店舗で確認）</td></tr>
          </tbody>
        </table>
      </div>
      <p className="source">
        出典：<a href={R.plan_url} target="_blank" rel="noopener noreferrer">公式「プラン・料金」</a>・<a href={FAQ_URL} target="_blank" rel="noopener noreferrer">公式「よくある質問」</a>・<a href={NOTE_URL} target="_blank" rel="noopener noreferrer">公式「体験者の数値統計処理結果の詳細」</a>・<a href={TOP_URL} target="_blank" rel="noopener noreferrer">公式トップページ</a>・<a href={KIYAKU_URL} target="_blank" rel="noopener noreferrer">RIZAP GOLF 会則（2019年7月15日版・公式サイトのフッターから掲載）</a>（いずれも{checked}確認）。
        92%の根拠は、実際のラウンドで計測した体験者13人（レッスン前計測スコア100〜135・2ヶ月）の統計処理結果で、2ヶ月後のスコア変化は−24〜−8（四分位法）と記載されています。
        飛距離アッププログラムの27人は平均年齢51.8歳で、2ヶ月後の変化は＋6.50〜＋82.50ヤード（四分位法）と記載されています。
      </p>

      <h2>向いている人・向いていない人</h2>
      <p>公式の条件から当サイトが整理したものです。</p>
      <ul>
        <li><strong>向いている人</strong>：2ヶ月など期限を決めてスコアの目標がある／週2回のレッスンと、空き時間の自主練習（1日50分まで）に通える／総額40万円台からの費用を出せる／毎回同じトレーナーに見てほしい</li>
        <li><strong>向いていない人</strong>：月会費制で気軽に打ちたい（当サイトの<Link href="/guide/golf-subscription/">月額制のゴルフ練習場</Link>のほうが合います）／友人と一緒にレッスンを受けたい（マンツーマンのみ）／通う時間をあまり取れず自主練習もしない</li>
      </ul>

      <h2>体験（ゴルフ力診断）から入会までの流れ</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>段階</th><th>公式の案内</th></tr></thead>
          <tbody>
            <tr><td>1. 申込み</td><td>WEBまたは電話（{R.phone}）。初回限定・非会員のみ。過去に利用したことがある人は対象外になる場合があります</td></tr>
            <tr><td>2. 当日（60分・税込{yen(R.diagnosis.inc)}）</td><td>ショット診断＋体験レッスン＋スコアアップカウンセリング。持ち物はグローブのみ（クラブ・シューズ・ウェアは無料レンタル）。支払いはクレジットカード・デビットカード・交通系電子マネーのみ</td></tr>
            <tr><td>3. プランの提案</td><td>実力・目標・生活リズムに合わせて提案。無理な勧誘はしないと案内されており、入会は必須ではありません</td></tr>
            <tr><td>4. 入会</td><td>入会金とコース料金（または分割）。入会時に使える支払い方法は公式サイトに記載がないため、診断のときに確認してください。未成年は親権者の同意が必要で、妊娠中の人は入会できません（会則第5・6条）。30日間の返金保証は「初回利用日」から数えます</td></tr>
          </tbody>
        </table>
      </div>

      <h2>ほかのシミュレーター併設スクールとの料金の形の違い</h2>
      <p>
        当サイトに掲載しているステップゴルフ・ZEN GOLF・インザゴルフなどのスクールは、月会費を払って通う形です。
        ライザップゴルフのBASICプランは回数を決めて申し込むコース制、PRIMEプランは登録料を払って回数制の月額コースを契約する形で、料金の比べ方が異なります。
        スクールごとの体験料金と料金の形は、<Link href="/lesson/beginner/">ゴルフ初心者のレッスン選び（スクール9ブランドの体験と料金の形）</Link>にまとめています。
      </p>

      <h2>店舗一覧（全{R.stores.length}店舗）</h2>
      <p>{R.official_count.text}（<a href={R.official_count.url} target="_blank" rel="noopener noreferrer">出典</a>）。各店舗の公式の店舗ページで{ymd(STORES_CHECKED)}に確認した内容です。</p>
      <div className="tablewrap">
        <table>
          <thead><tr><th>店舗</th><th>所在地</th><th>営業時間</th><th>最寄り駅（公式の記載の1行目）</th></tr></thead>
          <tbody>
            {R.stores.map((s) => (
              <tr key={s.id}>
                <td>
                  {s.area ? <Link href={`/brand/rizapgolf/${s.area}/`}>{s.name}</Link> : s.name}
                  <br /><a className="sub" href={s.source_url} target="_blank" rel="noopener noreferrer">公式の店舗ページ</a>
                </td>
                <td>〒{s.zip} {s.address}</td>
                <td>{s.hours}</td>
                <td>{s.stations[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="source">
        営業時間は、公式サイトに「従業員の稼働状況により、営業時間が短縮となる場合があります」と記載されています。
        立川店のみ営業時間が異なります（平日祝 10:00～23:00、土日 8:00～19:00）。
      </p>

      <h2>地域別のページ</h2>
      <div className="chips">
        {Object.entries(RIZAP_AREAS).map(([k, a]) => (
          <Link key={k} href={`/brand/rizapgolf/${k}/`}>ライザップゴルフ {a.label}</Link>
        ))}
      </div>

      <h2>よくある質問</h2>
      <dl className="spec">
        {faq.map((x) => (
          <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>
        ))}
      </dl>

      <p className="source">
        当サイトは口コミ・評価点を掲載していません。料金・会則などは{checked}、店舗の情報は{ymd(STORES_CHECKED)}、PRIMEプランの会員規約は{ymd(PRIME_CHECKED)}に確認した公式サイトの記載にもとづいています。
        ライザップゴルフの店舗は、当サイトの施設データベース（エリア・条件からの検索）には現在含めていません。
      </p>
    </main>
  )
}
