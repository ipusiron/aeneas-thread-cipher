/* Learning text based on the research record reviewed on 2026-12-04. */
/* Render these strings as text, never as HTML. Card numbers come from array order. */
(function (global) {
  'use strict';

  const primary = {
    ja: {
      title: 'アイネイアス『攻城論』31.16–22（英訳）',
      url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.16',
    },
    en: {
      title: 'Aeneas Tacticus, chapter 31.16–22 (English translation)',
      url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.16',
    },
  };
  const greek = {
    ja: {
      title: '原典31.21–22のギリシャ語本文',
      url: 'https://penelope.uchicago.edu/Thayer/H/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.21',
    },
    en: {
      title: 'Greek text of chapter 31.21–22',
      url: 'https://penelope.uchicago.edu/Thayer/H/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.21',
    },
  };
  const collard = {
    ja: {
      title: 'Collard：古代の秘密通信とセマグラム（2004年公開）',
      url: 'https://bcs.fltr.ucl.ac.be/FE/08/stegano.htm',
    },
    en: {
      title: 'Collard: secret communication and semagrams (published online in 2004)',
      url: 'https://bcs.fltr.ucl.ac.be/FE/08/stegano.htm',
    },
  };
  const hnf = {
    ja: {
      title: 'HNF博物館：アイネイアスの暗号（2023年）',
      url: 'https://blog.hnf.de/aeneas-tacticus-der-erste-kryptologe/',
    },
    en: {
      title: 'HNF museum: Aeneas Tacticus (2023)',
      url: 'https://blog.hnf.de/aeneas-tacticus-der-erste-kryptologe/',
    },
  };
  const reconstruction = {
    ja: {
      title: 'Kotsanas博物館の復元円盤',
      url: 'https://kotsanas.com/exhibits/cryptography/aeneas-cryptographic-disc/',
    },
    en: {
      title: 'Kotsanas museum reconstruction',
      url: 'https://kotsanas.com/exhibits/cryptography/aeneas-cryptographic-disc/',
    },
  };
  const product = {
    ja: {
      title: 'Kotsanas公式ストアの現代の教材',
      url: 'https://kotsanasmuseumshop.com/products/the-cryptographic-disc-of-aeneas-4th-century-bc',
    },
    en: {
      title: 'Modern teaching model in the Kotsanas official store',
      url: 'https://kotsanasmuseumshop.com/products/the-cryptographic-disc-of-aeneas-4th-century-bc',
    },
  };
  const diepenbroek2022 = {
    ja: {
      title: 'Diepenbroek：古代ギリシャの攻城術と秘密通信（2022年、円盤はpp.158–159）',
      url: 'https://www.ancienthistorybulletin.org/subscribed-users-area/wp-content/uploads/2022/12/Diepenbroek.pdf#page=14',
    },
    en: {
      title: 'Diepenbroek: Hiding Secrets in Greek Siegecraft (2022; disc on pp.158–159)',
      url: 'https://www.ancienthistorybulletin.org/subscribed-users-area/wp-content/uploads/2022/12/Diepenbroek.pdf#page=14',
    },
  };

  global.AeneasContent = {
    researchDate: '2026-12-04',
    theory: {
      ja: [
        {
          title: '文字を穴と糸で記録する',
          answer:
            '学ぶ中心は古代の秘密通信です。糸は、文字の順序を穴の通過順として記録する媒体です。',
          paragraphs: [
            'HならHの穴、EならEの穴へ糸を通します。文字列を穴の通過順へ写し、受け手は穴から糸を抜きながら文字を記録します。結び目の形を文字として読む仕組みではありません。',
            '「文字を穴へ対応させる」「糸をたどって読む」「何を秘密にするか」を分けて考えましょう。標準の円盤では、対応と読み方を知っている人は文を読み取れます。',
          ],
          questions: [
            {
              q: '本質は紐の使い方？ それとも古典暗号？',
              a:
                '中心は古代の秘密通信です。紐は文字の順序を相手へ運ぶために使います。Collardの研究は、物の配置で意味を伝える方法として分類しています。糸の配置がメッセージだと気付かれにくくする使い方も考えられま' +
                'すが、必ず通信の存在を隠せたという実績が確認されたわけではありません。',
            },
          ],
          sources: [primary.ja, collard.ja],
        },
        {
          title: '円盤の図の読み方',
          answer: '文字を読むのは文字穴です。補助穴と、糸どうしの交差には文字がありません。',
          paragraphs: [
            '外周には文字穴、中央には補助穴があります。文字は穴との対応を示す学習用ラベルです。古代の円盤に刻まれていた文字を再現したものではありません。',
            '穴を1回通るたびに糸は反対の面へ出ます。図の実線・破線は、いま見ている面と反対の面を区別します。交差して見える線を、別の文字穴として数えないでください。',
            '通し始めの端と通し終わりの端を区別します。基本の復号は通し終わりの端から行います。裏面へ切り替えても、穴と文字の対応や通した順は変わりません。',
            'この教材では補助穴を1個にし、穴を等間隔に置きます。中央穴の個数や正確な位置、最初の面は、原典から一意に決まる設計図としては示していません。基準穴と読み始める端の違いはカード8で扱います。',
          ],
          questions: [],
          sources: [primary.ja, greek.ja],
        },
        {
          title: '同じ文字が続くとき',
          answer:
            '同じ文字が続いたら、補助穴を経由して同じ文字穴へ戻ります。補助穴は文字を増やしません。',
          paragraphs: [
            'AAは「A → 補助穴 → A」の3手、AAAは「A → 補助穴 → A → 補助穴 → A」の5手です。ABAは文字が連続しないので「A → B → A」の3手で記録できます。',
            'HELLOは「H → E → L → 補助穴 → L → O」の6手です。文字は5個でも、補助穴を通る1手が加わります。ほどくときにも補助穴を外す手がありますが、読み取り結果には何も加えません。',
            '同じ文字が続くかは、入力の整理と追加シフトを済ませた列で判定します。A AやA-1Aを英字標準版で整理するとAAになるので、補助穴が必要です。2本へ分ける発展案では、分けた後の各列で判定します。',
          ],
          questions: [],
          sources: [primary.ja],
        },
        {
          title: 'ほどくと逆順になる理由',
          answer:
            '最後に通したところから外すため、まず逆順の文字列を得ます。順序を戻す操作は、その後に行います。',
          paragraphs: [
            'HELLOを記録した円盤を末尾からほどくと、O → L → 補助穴 → L → E → Hの順になります。文字だけを記録したOLLEHを逆順に並べ直すとHELLOです。',
            '発展の+3では、HELLO → KHOOR → 糸 → ROOHK → KHOOR → HELLOと進みます。ROOHKはシフト暗号文を逆順に読んだ列です。順序を戻したKHOORにも、シフトを戻す操作が残っています。',
            '逆順で読めること自体を暗号の強さとは考えません。このツールは「ほどいた順」と「文字順を戻した結果」を両方残し、工程の違いを見せます。シフトとの組合せは現代の発展教材です。',
          ],
          questions: [
            {
              q: 'ほどいたら、すぐに平文になる？',
              a:
                '末尾から抜いた穴の文字を順に書くと、まず逆順の列が得られます。完全に抜いた紐だけに文字が残るわけではないので、ほどきながら穴を読んで記録します。シフトを加えた場合は、文字順を戻した後にシフトも戻します' +
                '。補助穴から抜く手では文字を追加しません。',
            },
            {
              q: '空白・記号・数字を除いたら、復号で戻せる？',
              a:
                '記録する前に除いた情報は、糸だけからは戻せません。英字標準版でHello, 2026!をHELLOへ整理した場合、戻るのはHELLOです。空白、数字、句読点、小文字の区別まで復元したことにはなりません' +
                '。カスタム円盤に登録した数字や記号は残します。入力の整理は記録可能な文字に合わせる教材の規則で、暗号を強くする処理ではありません。',
            },
          ],
          sources: [primary.ja],
        },
        {
          title: '他の古典暗号との違い',
          answer:
            'この円盤の特徴は、文字列を穴と糸の経路へ写す点です。文字の置換、順序の変更、伝える媒体を分けて比べます。',
          paragraphs: [
            'シーザー暗号は文字を一定数ずらした別の文字へ置き換えます。ポリュビオスの方法は文字を表の位置に対応させ、2組の松明で伝えます。公開された固定表で位置へ変換するだけでは、秘密の鍵は生まれません。',
            'スキュタレーの通常の復元モデルは、棒に巻いた帯へ書き、外すと文字の位置関係が変わります。現代の教材では転置の例として扱われますが、古代の実態には研究上の議論があります。復元モデルをそのまま実証済みの運用と考えないようにします。',
            'これらは学習のための現代的な分類です。古代の著者が同じ分類を用いたという意味ではありません。アイネイアスの円盤は、二重の円盤を回して文字対応を変える方式とも異なります。',
          ],
          questions: [
            {
              q: '他の古典暗号とは何が違う？',
              a:
                '標準の円盤は、文字を糸の経路として記録する媒体に特徴があります。対応と読み方が既知なら読めます。シーザー暗号は文字の置換、スキュタレーの通常の教材モデルは文字順の並べ替えと比較できます。このツールでは' +
                '文字のシフトを別の処理として加え、糸での記録と区別します。',
            },
          ],
          sources: [
            {
              title: 'スエトニウス『カエサル伝』56.6',
              url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Suetonius/12Caesars/Julius%2A.html#56',
            },
            {
              title: 'ポリュビオス『歴史』10.45–46',
              url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Polybius/10%2A.html#45',
            },
            {
              title: 'プルタルコス『リュサンドロス伝』19.5–7',
              url: 'https://lexundria.com/plut_lys/19/prr',
            },
            diepenbroek2022.ja,
          ],
        },
        {
          title: '何を秘密にしているのか',
          answer:
            '基本の円盤には独立した秘密鍵を設定していません。穴の対応と読み方が分かれば読めます。',
          paragraphs: [
            '符号化は表し方を変えること、秘密の対応を使う暗号化は読み取るための情報を制限すること、通信の存在を隠す工夫はメッセージだと気付かれにくくすることです。同じ道具でも、何を共有し、何を隠すかで役割が変わります。',
            'ラベルを消す操作、円盤を見る面を変える操作、記録前に文字をシフトする操作は別です。画面のラベルを隠しても、ページが持つ対応データを秘密にはできません。',
            '通常順でAの位置だけが不明なら英字版は26候補、方向も不明なら最大52候補です。穴番号h、基準位置b、方向s（+1か−1）を使うと、文字番号はp = s(h − b) mod ' +
              'N。追加シフトkを戻すならp = s(h − b) − k mod Nです。方向が固定なら基準位置とシフトは定数部分にまとまり、26 × 26種類の異なる変換にはなりません。',
          ],
          questions: [
            {
              q: '文字が書かれていない円盤なら、実質的にシフト暗号？',
              a:
                '通常の文字順、読む方向、糸の通過順が分かり、Aの基準位置だけが分からないなら、未知の対応を巡回シフトとして考えられます。英字26字なら26候補です。方向も未知なら逆方向も調べます。これは条件を置いた数' +
                '学的な整理で、無表示の円盤すべてに当てはまる説明ではありません。正当な受け手にも対応の共有が必要です。',
            },
            {
              q: 'バラバラの対応を二人だけで共有すれば、強くなる？',
              a:
                '既知のN文字をN穴へ自由に割り当てる配列はN!通りあり、基準位置だけが不明な場合より候補は増えます。ただし、頻度や同じ並びの繰り返しは残ります。通過順を読める相手には固定の秘密配列は単一換字として分析' +
                'できます。候補数の多さだけで現代的な安全性は得られません。秘密配列は本ツールの拡張で、原典の方式ではありません。',
            },
            {
              q: '色の違う紐を2本用意すると、何ができる？',
              a:
                '発展案として、奇数番と偶数番の文字を分けられます。HELLOはHLOとEL、ほどくとOLHとLEです。それぞれ逆順に戻し、交互に合わせればHELLOになります。AABAはABとAAになり、2本目で補助' +
                '穴が必要です。独立した2文やシフト前後の比較にも使えます。片方からも文字が分かるので秘密分散とは呼ばず、同じ文の照合も改ざんを防ぐ認証ではありません。色だけで強度が増すわけでもありません。2本の実操作' +
                'はこの版では提供していません。原典で2色の方式を確認したわけではなく、商品写真の色違いの紐も別々の暗号経路だとは確認できませんでした。',
            },
          ],
          sources: [primary.ja, collard.ja, product.ja],
        },
        {
          title: '原典と復元、実物で試す',
          answer:
            '古代の円盤に文字の刻印があったか、なかったかは、今回の調査では確定できませんでした。画面の文字は学習用ラベルです。',
          paragraphs: [
            '調査の基準日は2026年12月4日です。原典31.21–22は、24文字に対応する穴、通常の文字順、連続同字の通し方を説明します。31.22は、この説明で「文字」と呼ぶものが穴を指すと補足します。字形' +
              'を刻むことを独立した製作手順として指示してはいません。',
            '前段31.18の骨の道具には、英訳によって「書かれた文字」という表現があります。骨についての記述を円盤へ移したり、「書かれた」を「刻まれた」と読み替えたりはできません。別訳には文字順を覚える趣旨のもの' +
              'もあります。Hunter／Handford訳のウェブ転記は原本未照合、Whitehead訳は公開OCRを確認し版面画像は未確認です。',
            'HNF博物館は実用時に文字を明記しないと説明しますが、古代出土品での確定とは区別します。Collardの無表示の説明は直接には骨型を対象とします。Dielsの1914年の木製模型の図では文字が円盤の輪' +
              '郭の外にあり、古代の刻印を写した図とはいえません。',
            'Diepenbroekの2022年論文は異なる復元図を比較し、首飾りに見せる可能性も論じます。図は古代出土品ではなく、首飾りとしての使用も仮説です。同著者の2025年巻・2026年公開論文の円盤説明に' +
              'も、刻印を確定する新しい実物証拠はありません。同じ著者や同じ復元図への依拠を、独立した証拠として重複して数えていません。',
            '今回、暗号用の古代円盤と同定された実物の発掘報告や収蔵番号は確認できませんでした。「実物は絶対に存在しない」「当時使われなかった」という結論ではありません。Welskopfの原本は未閲覧、Leight' +
              'onの論文本文は未取得で、刻印の結論には使っていません。現代の商品写真の文字も、古代の加工方法の証拠にはなりません。',
          ],
          questions: [
            {
              q: 'オリジナルの円盤にも文字が刻印されていた？ 商品や論文から分かる？',
              a:
                '有無は未確定です。原典は穴と文字の対応を説明しますが、円盤への刻字を明示した製作手順ではありません。現代の無表示運用の解説、後世の復元図、現在の教材の商品写真を区別します。今回確認した範囲では、刻印の' +
                '有無を古代の実物から判断できる資料に到達していません。そのため、このツールでは文字を「穴との対応を示す学習用ラベル」とします。',
            },
            {
              q: '3Dプリンターでも作れそう？',
              a:
                '平たい円盤に文字穴と補助穴を設け、別に用意した糸を通す教材は、構造上は製作できると考えられます。ただし印刷データ作成、印刷、実物での通し方の検証は行っていません。穴の縁の引っ掛かり、同じ穴に複数回通せ' +
                'る余裕、表裏と糸の端の見分けやすさを試作で確かめる必要があります。寸法と糸の太さも試作で決める事項です。STL出力機能はなく、古代の寸法や加工法の復元とも呼びません。',
            },
          ],
          sources: [
            primary.ja,
            greek.ja,
            hnf.ja,
            collard.ja,
            {
              title: 'Diels『Antike Technik』（1914年、pp.67–68・図31）',
              url: 'https://digital.ub.uni-paderborn.de/download/pdf/7286347.pdf#page=94',
            },
            diepenbroek2022.ja,
            {
              title:
                'Diepenbroek：Deception, Communication and Military Manuals（2025年巻・2026年公開、p.74）',
              url: 'https://akroterion.journals.ac.za/pub/article/download/1074/1090',
            },
            {
              title: 'Hunter／Handford訳のウェブ転記（原本未照合）',
              url: 'https://www.historyofinformation.com/detail.php?id=4201',
            },
            {
              title: 'Whitehead訳の公開OCR（版面画像は未確認）',
              url: 'https://www.scribd.com/document/770237882/Aineias-the-Tactician-How-to-Survive-Under-Siege',
            },
            product.ja,
          ],
        },
        {
          title: '文字配列と読み始める場所',
          answer:
            '文字の対応、配列の基準穴、読む方向と面、糸を読む端を共有すると、同じ規則で読み戻せます。',
          paragraphs: [
            'Aの位置は文字配列の基準です。メッセージの最初の文字が通る穴とは限りません。秘密の任意配列では位置0の印があっても、その穴の文字は配列を知らなければ決まりません。',
            'HNF博物館は送り手と受け手がアルファベットの開始位置を決める運用を説明し、Kotsanas博物館の復元にはA位置を識別する穴があります。いずれも現代の解説・復元で具体化された方法として紹介します。',
            'ギリシャ24字の通常順は原典に基づきます。英字26字、手動交換、任意の文字集合、可変穴数、追加シフトは現代の教材として加えたものです。画面上の等間隔・時計回りの配置を、古代の唯一の設計図とはしていません。',
          ],
          questions: [
            {
              q: '穴と文字の対応は、普通の順番？ バラバラ？',
              a: '原典の円盤は24文字の通常順で、秘密のバラバラな対応表を指定していません。このツールはギリシャ24字と英字26字の通常順を用意し、発展として手動の交換も扱います。英字版や任意配列は現代の拡張です。',
            },
            {
              q: 'スタート地点を共有する？ 自然な文になれば正解？',
              a:
                '正確に受け渡すには、文字集合と穴の対応、配列の基準穴、見る面と数える方向、読む糸の端を共有します。自然な文になる候補探しは解読の手掛かりですが、短文、固有名詞、数字だけの文などでは候補が一つに決まらな' +
                'いことがあります。文章らしさは、正しい復号や改ざんされていないことの証明にはなりません。',
            },
            {
              q: 'アルファベット以外でも使える？ 必要な文字だけなら穴を減らせる？',
              a:
                '対応を共有すれば、数字や他の言語にも同じ考え方を使えます。HELLOならH・E・L・Oの4文字穴、2026なら0・2・6の3文字穴で記録でき、同じ穴を再利用します。補助穴は文字穴数に含めません。この可' +
                '変穴数は現代の拡張です。文字集合を変えても、英字向けシフトや外部ツールがその文字に対応するとは限りません。',
            },
          ],
          sources: [primary.ja, hnf.ja, reconstruction.ja],
        },
      ],
      en: [
        {
          title: 'Recording letters with holes and thread',
          answer:
            'The subject is ancient secret communication. Thread records letter order as an ordered sequence of ' +
            'visits to holes.',
          paragraphs: [
            'Pass through the H hole for H and the E hole for E. The receiver records letters while pulling the ' +
              'thread out of the holes. Letters are not represented by the shapes of knots.',
            'Separate three ideas: assigning letters to holes, following the thread, and deciding what to keep ' +
              'secret. Anyone who knows the standard mapping and reading procedure can read the message.',
          ],
          questions: [
            {
              q: 'Is this essentially about thread, or about a classical cipher?',
              a:
                'It is about ancient secret communication. Thread carries the order of the letters. Collard ' +
                'classifies this as conveying meaning through the arrangement of objects. Such an arrangement might ' +
                'also make a message less noticeable, but this does not establish that it reliably concealed the ' +
                'existence of communication.',
            },
          ],
          sources: [primary.en, collard.en],
        },
        {
          title: 'Reading the disc diagram',
          answer:
            'Read letters at letter holes. The auxiliary hole and crossings between strands do not represent letters.',
          paragraphs: [
            'Letter holes sit around the edge, with an auxiliary hole in the centre. Letters on this diagram are ' +
              'learning labels showing the mapping. They do not reproduce lettering known to have been engraved on ' +
              'an ancient disc.',
            'Every passage through a hole takes the thread to the opposite face. Solid and dashed lines ' +
              'distinguish the face you are viewing from the other face. A crossing between drawn lines is not an ' +
              'extra letter hole.',
            'Distinguish the starting end from the finishing end of the thread. Basic decoding starts at the ' +
              'finishing end. Viewing the back does not change the letter assignments or the recorded order.',
            'This teaching model uses one auxiliary hole and evenly spaced letter holes. The number and exact ' +
              'positions of central holes, and the starting face, are not presented as a unique design specified ' +
              'by the ancient text. Card 8 distinguishes the reference hole from the end used for reading.',
          ],
          questions: [],
          sources: [primary.en, greek.en],
        },
        {
          title: 'When the same letter repeats',
          answer:
            'For consecutive identical letters, visit the auxiliary hole before returning to the same letter ' +
            'hole. The auxiliary visit adds no letter.',
          paragraphs: [
            'AA takes three steps: A → auxiliary → A. AAA takes five: A → auxiliary → A → auxiliary → A. ABA ' +
              'needs only A → B → A, because the identical letters are not consecutive.',
            'HELLO takes six steps: H → E → L → auxiliary → L → O. There are five letters plus one auxiliary ' +
              'visit. Removing thread from the auxiliary hole also takes a step, but it adds nothing to the ' +
              'collected text.',
            'Check for repetition after preparing the input and applying any extra shift. In the standard Latin ' +
              'preset, A A and A-1A both become AA and need an auxiliary visit. In the two-thread extension idea, ' +
              'check each resulting sequence separately.',
          ],
          questions: [],
          sources: [primary.en],
        },
        {
          title: 'Why unthreading gives reversed text',
          answer:
            'The last passage is removed first, so letters are collected in reverse order. Restoring their order ' +
            'is a separate step.',
          paragraphs: [
            'Unthreading HELLO from the finishing end visits O → L → auxiliary → L → E → H. Recording only ' +
              'letters gives OLLEH. Reversing that sequence gives HELLO.',
            'With an extra shift of +3, the stages are HELLO → KHOOR → thread → ROOHK → KHOOR → HELLO. ROOHK is ' +
              'the shift ciphertext read backwards. After restoring its order, KHOOR still needs its shift undone.',
            'Reversed reading is not itself a measure of security. This tool keeps both the collected sequence ' +
              'and the restored sequence visible. Combining the thread method with a shift is a modern teaching ' +
              'extension.',
          ],
          questions: [
            {
              q: 'Does simply unthreading reveal the plaintext?',
              a:
                'Reading the holes as you remove the thread from its finishing end first gives a reversed sequence. ' +
                'The fully removed thread does not retain written letters: record them while unthreading. If a shift ' +
                'was added, undo it after restoring letter order. An auxiliary removal adds no letter.',
            },
            {
              q: 'Can decoding recover spaces, punctuation and digits that were removed?',
              a:
                'Information removed before recording cannot be recovered from the thread alone. If the standard ' +
                'Latin preset prepares Hello, 2026! as HELLO, the recovered text is HELLO. It does not recover the ' +
                'original spaces, digits, punctuation or case. Digits and symbols registered on a custom disc are ' +
                'retained. Input preparation adapts text to the available letters; it is a teaching rule, not a ' +
                'process that strengthens encryption.',
            },
          ],
          sources: [primary.en],
        },
        {
          title: 'Comparison with other classical methods',
          answer:
            'This disc represents a text as a route through holes. Compare changes to letters, changes to order, ' +
            'and changes to the medium separately.',
          paragraphs: [
            'A Caesar cipher replaces each letter with one a fixed distance away. Polybius maps letters to ' +
              'positions in a table and transmits them using two groups of torches. A public, fixed coordinate ' +
              'table alone does not create a secret key.',
            'In the usual reconstruction of a scytale, text is written on a strip wrapped around a rod; removing ' +
              'the strip changes the spatial arrangement. Modern teaching often presents this as transposition, ' +
              'but the ancient practice is debated. A reconstruction should not be treated as verified ancient ' +
              'operation.',
            'These are modern categories used for comparison, not categories attributed to the ancient authors. ' +
              'Aeneas’ disc is also different from a pair of rotating discs used to change letter mappings.',
          ],
          questions: [
            {
              q: 'How does it differ from other classical ciphers?',
              a:
                'The standard disc is distinctive as a medium: it records text in a thread path. It can be read when ' +
                'the mapping and procedure are known. Compare Caesar substitution with the letter rearrangement in ' +
                'the usual scytale teaching model. Here, an optional letter shift is a separate operation from ' +
                'recording with thread.',
            },
          ],
          sources: [
            {
              title: 'Suetonius, Life of Julius Caesar 56.6',
              url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Suetonius/12Caesars/Julius%2A.html#56',
            },
            {
              title: 'Polybius, Histories 10.45–46',
              url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Polybius/10%2A.html#45',
            },
            {
              title: 'Plutarch, Life of Lysander 19.5–7',
              url: 'https://lexundria.com/plut_lys/19/prr',
            },
            diepenbroek2022.en,
          ],
        },
        {
          title: 'What is being kept secret?',
          answer:
            'The basic disc has no independently chosen secret key. Knowing the hole mapping and reading ' +
            'procedure is enough to read it.',
          paragraphs: [
            'Encoding changes representation. Encryption using a secret mapping restricts the information needed ' +
              'to read it. Concealment aims to make the presence of a message less noticeable. What is shared and ' +
              'what is hidden determines the role of the same object.',
            'Hiding labels, viewing a different face, and shifting letters before recording are separate ' +
              'operations. Hiding labels on screen does not hide the mapping data held by the page.',
            'With ordinary alphabetical order, an unknown A position gives 26 candidates for the Latin preset; ' +
              'an unknown direction gives at most 52. For hole index h, reference position b and direction s (+1 ' +
              'or −1), the letter index is p = s(h − b) mod N. Undo an extra shift k with p = s(h − b) − k mod N. ' +
              'With direction fixed, the reference offset and shift combine into one constant: they do not give 26 ' +
              '× 26 distinct transformations.',
          ],
          questions: [
            {
              q: 'Is an unlabelled disc effectively a shift cipher?',
              a:
                'If ordinary letter order, direction and thread traversal order are known, and only the A position ' +
                'is unknown, the missing mapping can be modelled as a cyclic shift. For 26 Latin letters there are ' +
                '26 candidates. If direction is unknown, also consider the reverse direction. This is a conditional ' +
                'mathematical model, not a claim about every unlabelled disc. The legitimate receiver also needs the ' +
                'mapping.',
            },
            {
              q: 'Is it stronger if only the sender and receiver know a shuffled mapping?',
              a:
                'Assigning N known letters freely to N holes gives N! arrangements, more candidates than an unknown ' +
                'reference position alone. However, frequencies and repeated patterns remain. To someone who can ' +
                'read the traversal order, a fixed secret mapping can be analysed as monoalphabetic substitution. A ' +
                'large candidate count alone does not provide modern security. Secret permutations are this tool’s ' +
                'extension, not a feature established by the ancient text.',
            },
            {
              q: 'What could two differently coloured threads do?',
              a:
                'One extension idea separates odd and even positions. HELLO becomes HLO and EL; unthreading gives ' +
                'OLH and LE. Reverse each and interleave to recover HELLO. AABA splits into AB and AA, so the second ' +
                'thread needs an auxiliary visit. Other ideas include independent messages or a before-and-after ' +
                'shift comparison. Either part reveals letters, so this is not secret sharing. Comparing duplicate ' +
                'messages is not authentication against tampering, and colour alone does not add security. ' +
                'Two-thread operation is not provided in this version. The ancient text has not been shown to ' +
                'describe a two-colour method, and different colours in product photos do not establish two ' +
                'independent cipher paths.',
            },
          ],
          sources: [primary.en, collard.en, product.en],
        },
        {
          title: 'Ancient text, reconstructions and physical models',
          answer:
            'This investigation did not establish whether ancient discs had engraved letters. The on-screen ' +
            'letters are learning labels.',
          paragraphs: [
            'The research cutoff is 4 December 2026. Chapter 31.21–22 describes holes for 24 letters, ordinary ' +
              'letter order and repeated-letter handling. Section 31.22 clarifies that “letters” here means holes. ' +
              'It does not separately instruct the maker to engrave letter shapes.',
            'Some English wording in the preceding bone-device section, 31.18, refers to written letters. That ' +
              'description cannot simply be transferred to the disc, and written does not necessarily mean ' +
              'engraved. Other translations refer to remembering letter order. The online Hunter/Handford ' +
              'transcription was not checked against the original edition; the Whitehead translation was consulted ' +
              'as public OCR, without checking page images.',
            'HNF explains use without explicit lettering, which is distinct from proof based on an ancient find. ' +
              'Collard’s direct discussion of missing labels concerns the bone device. Letters in Diels’ 1914 ' +
              'drawing sit outside the wooden model’s outline; the drawing is not evidence of ancient engraving.',
            'Diepenbroek’s 2022 article compares reconstructions and proposes possible disguise as a necklace. ' +
              'These are not drawings of ancient excavated discs, and the necklace use is a hypothesis. The disc ' +
              'discussion in the same author’s volume dated 2025 and published in 2026 adds no new physical ' +
              'evidence settling engraving. Repeated use of the same author or reconstruction is not counted as ' +
              'independent evidence.',
            'This investigation did not locate an excavation report or museum accession number for an ancient ' +
              'object identified as a cipher disc. That does not establish that none exists or that the method was ' +
              'never used. Welskopf’s original was not consulted and Leighton’s article text was not obtained; ' +
              'neither was used to settle engraving. Lettering on a modern product also cannot establish ancient ' +
              'manufacture.',
          ],
          questions: [
            {
              q: 'Were letters engraved on the original disc? Can products or papers settle this?',
              a:
                'It remains unresolved. The ancient description explains the mapping between holes and letters, but ' +
                'gives no separate instruction to engrave the disc. Modern explanations of unlabelled use, later ' +
                'reconstructions and current product photographs must be distinguished. The material checked did not ' +
                'provide ancient physical evidence settling the question. This tool therefore calls its letters ' +
                'learning labels showing the hole mapping.',
            },
            {
              q: 'Could it be made with a 3D printer?',
              a:
                'A flat teaching disc with letter holes, an auxiliary hole and separately supplied thread appears ' +
                'structurally feasible. This project has not created print files, printed a model or verified ' +
                'physical threading. Prototypes would need to check snagging at hole edges, room for repeated ' +
                'passages, and clear identification of faces and thread ends. Dimensions and thread thickness also ' +
                'need trials. No STL export is provided, and this is not a reconstruction of ancient dimensions or ' +
                'manufacturing methods.',
            },
          ],
          sources: [
            primary.en,
            greek.en,
            hnf.en,
            collard.en,
            {
              title: 'Diels, Antike Technik (1914, pp.67–68, fig.31)',
              url: 'https://digital.ub.uni-paderborn.de/download/pdf/7286347.pdf#page=94',
            },
            diepenbroek2022.en,
            {
              title:
                'Diepenbroek: Deception, Communication and Military Manuals (2025 volume, published 2026; p.74)',
              url: 'https://akroterion.journals.ac.za/pub/article/download/1074/1090',
            },
            {
              title: 'Online Hunter/Handford transcription (not checked against the original)',
              url: 'https://www.historyofinformation.com/detail.php?id=4201',
            },
            {
              title: 'Public OCR of Whitehead’s translation (page images not checked)',
              url: 'https://www.scribd.com/document/770237882/Aineias-the-Tactician-How-to-Survive-Under-Siege',
            },
            product.en,
          ],
        },
        {
          title: 'Letter order and where to start reading',
          answer:
            'Share the mapping, reference hole, viewing face and direction, and the thread end to read. These ' +
            'are different pieces of information.',
          paragraphs: [
            'The A position is the reference for letter order. It need not be the hole for the first letter of ' +
              'the message. With a secret permutation, a position-zero mark can align the disc without revealing ' +
              'that hole’s letter.',
            'HNF describes agreeing on the alphabet’s starting position. The Kotsanas reconstruction has a hole ' +
              'identifying the A position. These are presented as details in modern explanations and ' +
              'reconstructions.',
            'The ordinary order of 24 Greek letters comes from the ancient text. The 26-letter Latin preset, ' +
              'manual exchanges, custom alphabets, variable hole counts and extra shifts are modern teaching ' +
              'extensions. Equal spacing and clockwise layout on screen are not presented as the single ancient ' +
              'design.',
          ],
          questions: [
            {
              q: 'Are letters assigned in ordinary order or shuffled?',
              a:
                'The ancient disc description uses 24 letters in ordinary order; it does not prescribe a secret ' +
                'shuffled table. This tool supplies Greek and Latin presets in ordinary order, plus manual exchanges ' +
                'as an extension. The Latin preset and arbitrary arrangements are modern adaptations.',
            },
            {
              q: 'Should the starting point be shared, or is a natural-looking sentence enough?',
              a:
                'For exact communication, share the character set and hole mapping, reference hole, viewing face and ' +
                'counting direction, and thread end to read. Looking for natural text can aid cryptanalysis, but ' +
                'short messages, names and digit-only messages may leave several candidates. Plausibility does not ' +
                'prove correct decoding or freedom from tampering.',
            },
            {
              q: 'Can it use other scripts, or fewer holes for only the characters needed?',
              a:
                'Yes, if both people share the mapping. HELLO needs just four letter holes, H, E, L and O; 2026 ' +
                'needs three, 0, 2 and 6. Holes are reused. The auxiliary hole is not included in the letter-hole ' +
                'count. Variable counts are a modern extension. Changing the character set does not make a ' +
                'Latin-only shift or an external tool support those characters.',
            },
          ],
          sources: [primary.en, hnf.en, reconstruction.en],
        },
      ],
    },
    help: {
      ja: [
        {
          title: 'まずHELLOで試す',
          ordered: true,
          items: [
            '暗号化タブの「再生」で糸を通します。「1手進む」なら穴1個ずつ確認できます。',
            '最後まで通したら「完成した円盤を復号タブに適用」を押します。',
            '復号タブで糸を外すとOLLEHになります。「文字順を戻す」でHELLOに戻ります。',
          ],
        },
        {
          title: '円盤の見方',
          items: [
            '実線は手前、破線は向こう側の糸です。「始」は通し始めた端、「端」は動かす端です。線の交差は文字穴ではありません。',
            '同じ文字が続くと中央の補助穴を経由します。HELLOは5文字・6手。補助穴を外しても文字は増えません。',
            '文字は学習用ラベルです。古代の刻印に関する調査と未確認事項は、座学の「7. 原典と復元、実物で試す」で読めます。',
          ],
        },
        {
          title: '発展タブでできること',
          items: [
            '英字26字ではシフト暗号を組み合わせられます。+3ならHELLOをKHOORにしてから通します。',
            '「円盤の文字・配置を編集する」で文字を交換したり、数字や他言語を登録したりできます。変更は「この配置を使う」で確定します。',
            '他ツールの結果を貼り付けるときは、済んでいる処理と鍵を指定します。貼り付けだけでは現在の作業は変わりません。',
          ],
        },
        {
          title: '入力の整理と上限',
          items: [
            '整理で除いた空白・数字・記号や、変換前の文字の形は復号しても戻りません。カスタム円盤に登録した数字や記号は残ります。',
            '文字穴は1〜64個、整理後の本文は見た目の100文字まで。最初は20文字以内で試してください。',
          ],
        },
        {
          title: '再生とキーボード操作',
          items: [
            'タブの移動やヘルプの表示で再生を止め、途中の位置を保ちます。言語・明暗・表裏を替えても位置は変わりません。',
            'Tabキーで操作へ移動し、EnterまたはSpaceで実行できます。タブ内では左右矢印で移動します。ヘルプは右上の×またはEscキーで閉じます。',
          ],
        },
        {
          title: 'データと教材の範囲',
          items: [
            '本文と糸の記録はページ内で処理します。他ツールへは連携操作をしたときだけ渡します。保存する設定は言語・明暗・ラベル表示です。',
            '動きは通し方を示す模式図です。2本の糸は座学で紹介し、実操作や3D印刷用ファイルの出力は提供していません。',
          ],
        },
      ],
      en: [
        {
          title: 'Try HELLO first',
          ordered: true,
          items: [
            'In Encrypt, choose Play to thread the disk, or Next step to follow one hole at a time.',
            'When all steps are complete, choose Apply completed disk to Decrypt.',
            'Unthread in Decrypt to collect OLLEH. Choose Restore text order to get HELLO.',
          ],
        },
        {
          title: 'Read the disk',
          items: [
            'Solid lines are on the near face; dashed lines show the far face. S marks the starting end; E is ' +
              'the moving end. Crossings are not letter holes.',
            'Repeated letters use the central auxiliary hole. HELLO has five letters and six steps. Removing an ' +
              'auxiliary passage adds no letter.',
            'Letters are learning labels. Theory card 7, Ancient text, reconstructions and physical models, ' +
              'explains the evidence and uncertainty about engravings.',
          ],
        },
        {
          title: 'Explore the Advanced tab',
          items: [
            'Combine a letter shift with Latin 26. A +3 shift turns HELLO into KHOOR before threading.',
            'Edit disk characters and layout lets you swap letters or register digits and other scripts. Choose ' +
              'Apply this layout to confirm.',
            'When importing from another tool, select the completed stage and key. Pasting alone does not change ' +
              'your current work.',
          ],
        },
        {
          title: 'Input preparation and limits',
          items: [
            'Removed spaces, digits and punctuation, and original character forms cannot be recovered. Digits ' +
              'and symbols registered on a custom disk are retained.',
            'Use 1–64 letter holes and up to 100 visible characters after preparation. Start with 20 or fewer.',
          ],
        },
        {
          title: 'Playback and keyboard controls',
          items: [
            'Changing tabs or opening Help pauses playback and keeps its position. Language, theme and viewing ' +
              'face do not change that position.',
            'Use Tab to reach controls, then Enter or Space to activate them. Use left/right arrows within the ' +
              'tabs. Close Help with the top-right × or Escape.',
          ],
        },
        {
          title: 'Data and learning scope',
          items: [
            'Messages and thread records stay on this page unless you choose a transfer action. Only language, ' +
              'theme and label visibility preferences are saved.',
            'The motion is a schematic demonstration. Two-thread ideas appear in Theory; two-thread operation ' +
              'and 3D print-file export are not provided.',
          ],
        },
      ],
    },
  };
})(globalThis);
