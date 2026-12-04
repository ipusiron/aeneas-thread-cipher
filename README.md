<!--
---
id: day132
slug: aeneas-thread-cipher
title: "Aeneas Thread Cipher"
subtitle_ja: "糸を通し、ほどいて古代の暗号を学ぶ"
subtitle_en: "Learn an ancient cipher by threading and unthreading a disk"
description_ja: "アイネイアスの暗号円盤で、文字に対応する穴へ糸を通し、最後からほどくと逆順になる仕組みを体験します。入力整理、補助穴、シフト暗号との組み合わせ、史料と復元の違いを学べます。"
description_en: "Use the Aeneas disk to thread character holes and see why unthreading reads a message in reverse. Explore input preparation, auxiliary holes, added shifts, and the distinction between historical sources and reconstructions."
category_ja:
  - 古典暗号
  - 符号化
category_en:
  - Classical Cryptography
  - Encoding
difficulty: 1
tags:
  - aeneas
  - classical-cipher
  - thread
  - greek-alphabet
  - reverse-text
  - caesar-cipher
repo_url: "https://github.com/ipusiron/aeneas-thread-cipher"
demo_url: "https://ipusiron.github.io/aeneas-thread-cipher/"
hub: true
---
-->

[English](README.en.md) · 日本語

# Aeneas Thread Cipher - 糸を通し、ほどいて古代の暗号を学ぶ

![GitHub Repo stars](https://img.shields.io/github/stars/ipusiron/aeneas-thread-cipher?style=social)
![GitHub forks](https://img.shields.io/github/forks/ipusiron/aeneas-thread-cipher?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/ipusiron/aeneas-thread-cipher)
![GitHub license](https://img.shields.io/github/license/ipusiron/aeneas-thread-cipher)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/aeneas-thread-cipher/)

**Day132 - 生成AIで作るセキュリティツール200**

アイネイアスの暗号円盤を題材に、文字の順序を穴と糸で記録する仕組みを学びます。
糸を通す動きと外す動きを1手ずつ進め、逆順の中間状態から元の文字列を復元できます。
標準の円盤、任意の文字配置、シフト暗号の追加を比較し、何を秘密にするかを考えられます。

## 🌐 デモページ

[デモページを開く](https://ipusiron.github.io/aeneas-thread-cipher/) · [GitHubリポジトリー](https://github.com/ipusiron/aeneas-thread-cipher)
ローカルでは、このフォルダーの[index.html](index.html)をブラウザーで開いて使用できます。

## 📸 スクリーンショット

![HELLOを円盤に記録した暗号化画面](assets/screenshot.png)

> *HELLOを記録した完成円盤。連続するLの間で中央の補助穴を経由します。*

![ほどいた順のOLLEHと復元したHELLOを示す復号画面](assets/screenshot-decrypt.png)

> *復号では、ほどいた順のOLLEHと、文字順を戻したHELLOを別々に残します。*

画面右上の月アイコンでダークモード、太陽アイコンでライトモードへ切り替えられます。

## ✨ 機能

| タブ | 操作と学べる内容 |
|---|---|
| 暗号化 | 入力の整理前後を確認し、文字穴へ糸を通す。完成した円盤を復号タブへ適用できる |
| 復号 | 最後の穴から1手ずつ糸を外し、逆順の文字列を読み取る。その後に文字順を戻す |
| 発展 | 英字のシフト、手動配置、文字集合の変更、配列JSONの受け渡し、他ツールとの連携 |
| 座学 | 8枚のカードと12の疑問で、穴の読み方、同字、逆順、古典暗号、史料と復元を学ぶ |

- 再生、一時停止、途中からの再開、1手進む、1手戻る、最初と最後への移動
- 再生速度0.5倍、1倍、2倍と、移動アニメーションを省く設定
- 円盤の表裏、文字ラベル、対応一覧、通過記録の表示
- 通常順の英字26字とギリシャ24字、1〜64文字のカスタム円盤
- 日本語と英語、ライトモードとダークモード、キーボード操作

## 📖 使い方

画面右上の「ヘルプ」には、手順、図の読み方、発展、入力、操作、データの扱いを見出しごとにまとめています。
ヘルプは右上の×ボタンまたはEscキーで閉じられます。

### 最初のHELLOを記録して読む

1. 「暗号化」タブで初期入力の`HELLO`を確認する。
2. 「1手進む」または「再生」で糸を通す。`H → E → L → 補助穴 → L → O`の6手になる。
3. 完了後、「完成した円盤を復号タブに適用」を押す。
4. 「復号」タブで1手ずつ外す。補助穴は文字を追加しないため、6手後の回収文字列は`OLLEH`になる。
5. 「文字順を戻す」を押し、`HELLO`を得る。中間状態の`OLLEH`も残る。

復号へ渡すのは、完成時の文字配置と実際の通過記録のコピーです。
その後に暗号化側の入力や配置を変えても、再び適用するまで復号対象は変わりません。
途中の円盤を適用したい場合は、先に「最後まで」で完成させます。

### 入力の整理を確認する

英字版は小文字を大文字へ変換し、空白、未登録の数字、記号を除きます。
`A-1A`は`AA`になり、数字1文字と記号1文字を除いたことが表示されます。
この例の通過は`A → 補助穴 → A`の3手です。
除いた情報は糸に記録されないため、復号しても`-1`は戻りません。

ギリシャ版では小文字と語末のシグマを対応する大文字に変換し、対応する文字のアクセントと分音記号を整理します。
未登録の文字はエラーとして示し、別の文字へ自動で翻字しません。
カスタム円盤では登録した数字や記号も記録できます。
ギリシャ版の例文`ΑΛΛΑ`は補助穴を含め5手で記録され、回収した文字列も`ΑΛΛΑ`になります。

### 文字集合と配置を変える

「発展」の「円盤の文字・配置を編集する」で編集案を作ります。
カスタム文字は1行に1文字を入力し、2つの穴の文字を交換するか「配置を混ぜる」で配置を変えます。
「この配置を使う」で確定するまで、使用中の円盤は変わりません。
現在の文に必要な文字が新しい集合に含まれない場合は、確定を止めて不足する文字を知らせます。

「適用済みの配列をコピー」で共有するJSONには、文字集合と穴の対応が入ります。
本文と糸の通過記録は含まれません。
受け手はJSONを貼り付け、検証済みの編集案として読み込んでから適用します。

### シフトを追加して工程を分ける

「発展」で英字版の`HELLO`にシフト`+3`を加えると、糸へ記録する文は`KHOOR`になります。
復号では、回収順`ROOHK`、文字順の復元`KHOOR`、逆シフト後の`HELLO`を分けて確認できます。
シフトの基準はA〜Zで、円盤上の配置を混ぜても変わりません。
シフトの追加は現代の発展教材です。

| 工程 | 基本の円盤 | +3のシフトを追加 |
|---|---|---|
| 整理後の平文 | HELLO | HELLO |
| 糸に記録する文 | HELLO | KHOOR |
| 通過手数 | 6 | 6 |
| ほどいた順 | OLLEH | ROOHK |
| 文字順を戻した文 | HELLO | KHOOR |
| シフトを戻した文 | 不要 | HELLO |

### 操作の途中状態を保つ

言語、明暗、文字ラベル、見る面を変えても、入力と現在の手順位置を保ちます。
タブ移動やページが非表示になったときは再生を一時停止します。
「最初へ」は手順を戻す操作であり、入力や表示設定は保ちます。
手順を戻したときは、その手順より後の復元結果を消し、現在の進捗に合わせます。

## 🎯 ユースケース

**このツールならではの使い方**

1. 取り出す順を変えて、後入れ先出しを学ぶ。 プログラミングの学習者が`HELLO`を6手で記録し、外すと`OLLEH`になる過程を追う。スタックの取り出し順を物理的な手順に対応させられるが、文字を表さない補助穴の1手は別に数える。
2. 記録前の整理によって何が失われるかを確かめる。 データ入力の設計者が`A-1A`を英字版へ入れ、`AA`へ変わる過程を確認する。数字1文字と記号1文字を除いた後は復元できず、入力整理と可逆変換の違いがわかる。
3. 連続と再登場を区別する。 謎解き制作者が`AA`の`A → 補助穴 → A`と、`ABA`の`A → B → A`を比べる。どちらも3手だが、同じ文字穴を再訪するすべての場面で補助穴が必要なわけではないとわかる。
4. 伝えたい文から必要な文字集合を決める。 工作の授業や家庭で、H、E、L、Oの4文字穴と補助穴1個を設ける案を作る。この集合でも`HELLO`は6手で記録できる。Web表示は穴径や糸の摩擦を検証しないため、実物の寸法は別に試す必要がある。
5. 元に戻す順序と処理段階を説明する。 研修の担当者が`HELLO → KHOOR → ROOHK → KHOOR → HELLO`を追い、受け渡す文字列がどの段階かを確認する。シフト済みの文を取り込むときに再びシフトしない操作を試し、工程を二重に適用する間違いを考えられる。

歴史の授業では、通常順のギリシャ24字と、現代の英字26字版を切り替えて、史料の記述と教材の設計を比べられます。
自習では、短い文を予想してから1手ずつ外し、予想した回収順を確かめられます。
創作では、文字対応や読み始める端の手掛かりを謎解きへ使えますが、実用的な秘密保護を目的とした暗号には適しません。

## 🔄 他ツールとの連携

| ツール | 渡せるものと操作 |
|---|---|
| [Mirror CipherLab](https://ipusiron.github.io/mirror-cipherlab/) | 完成した回収文字列を「逆順ツールで開く」で渡す。全文の文字順を反転し、鏡文字変換は指定しない |
| [Caesar Cipher Wheel Tool](https://ipusiron.github.io/caesar-cipher-wheel/) | 英字の整理後の文やシフト済みの文をコピーし、別タブで貼り付ける。処理と鍵は相手側でも選ぶ |

「他ツールの結果を使う」では、貼り付けた文が平文、シフト済み、文字順を戻した文、逆シフト済みのいずれかを指定します。
段階を指定して適用するため、終了した処理を重ねずに続けられます。
別ツールからの自動返送はありません。

Mirrorへの直接連携は、文字の区切りを保って連結できる1コードポイントずつの文字に限定します。
URLが長い場合は通常リンクと手動コピーを案内します。
連結で書記素の区切りが変わる場合は、コピーや直接連携を止め、本ツール内で文字ごとに表示します。
関連する題材として、経路を扱う[Zigzag CipherLab](https://ipusiron.github.io/zigzag-cipherlab/)と、ロープの重なりを扱う[Ropework Crossing Trainer](https://ipusiron.github.io/ropework-crossing-trainer/)もあります。

## 🔬 史料と教材の規則

アイネイアス『攻城論』31.16–22は、骨の道具、木片、木製円盤を使う方法を説明しています。
円盤の記述には、24文字に対応する通常順の穴、中央の追加穴、同字が続くときの中央穴経由、逆順の読み戻しがあります。
[原典の英訳](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.16)と[ギリシャ語本文](https://penelope.uchicago.edu/Thayer/H/Roman/Texts/Aeneas_Tacticus/E%2A.html#31.21)を参照できます。

本ツールでは中央の補助穴を1個とし、周縁の穴を等間隔に配置します。
英字版、カスタム文字集合、任意配列、追加シフト、入力整理は教材として加えた規則です。
盤面の文字は、穴との対応を学ぶためのラベルです。
古代円盤の刻印を再現したものではありません。

2026年12月4日を基準とする調査では、古代円盤の刻字の有無を実物で確定できる資料は確認できませんでした。
[HNF博物館の解説](https://blog.hnf.de/aeneas-tacticus-der-erste-kryptologe/)は文字を明記しない運用を説明していますが、その解釈と古代の実物の証拠を区別しています。
[Collardの研究](https://bcs.fltr.ucl.ac.be/FE/08/stegano.htm)、[Dielsの復元図](https://digital.ub.uni-paderborn.de/download/pdf/7286347.pdf#page=94)、[Diepenbroekの研究](https://www.ancienthistorybulletin.org/subscribed-users-area/wp-content/uploads/2022/12/Diepenbroek.pdf)、[Kotsanas博物館の復元](https://kotsanas.com/exhibits/cryptography/aeneas-cryptographic-disc/)も、対象と根拠の範囲を分けて座学で紹介します。

座学では、文字の並び、表示のない円盤とシフトの関係、秘密配列、読み始める端、任意の文字体系、2色の紐、3Dプリンターでの製作など、開発時に出た12の疑問を扱います。
2本の紐を操作する機能とSTL出力は実装していません。

## 🔒 データの扱いと限界

本文、配列、通過記録の計算はブラウザー内で行い、外部APIへ送信しません。
自動保存するのは言語、明暗、ラベル表示の設定です。
本文と配列を次回用に自動保存しないため、必要な結果は明示的にコピーしてください。
コピーではOSのクリップボードを使います。

外部リンクは操作したときに別タブで開きます。
Mirrorへの連携URLは中間文字列を含み、URLや閲覧履歴、リンクを共有した相手に内容が残ります。
URLのfragmentを使うことは、入力を秘密に保つ保証ではありません。

| 項目 | 上限と扱い |
|---|---|
| 文字穴 | 1〜64個。これとは別に補助穴1個 |
| 整理後の文 | 1〜100書記素 |
| 糸の手数 | 最大199手 |
| 整理前の入力 | 2,000 UTF-16コード単位 |
| 配列の1文字 | 1書記素、最大32コードポイント |
| 配列JSON | 30,000 UTF-16コード単位 |

上限超過や未登録文字では入力を残し、記録を開始しません。
Unicodeの複合文字は`Intl.Segmenter`で区切り、対応しないブラウザーではカスタム円盤を使えません。
空白や制御文字を文字穴へ登録することもできません。

標準の円盤は文字と穴の対応や読み方がわかれば読めます。
文字ラベルを隠す設定は観察用であり、配列を秘密にする機能ではありません。
任意配列やシフトを追加しても、現代の機密情報を保護する暗号としての安全性は保証しません。
アニメーションは表裏と穴の通過を説明する模式図で、糸の張力、摩擦、絡まりを計算する物理シミュレーションではありません。

## 📁 ディレクトリー構造

```text
aeneas-thread-cipher/                      # 製品フォルダー
├── .gitattributes                         # 改行の扱い
├── .gitignore                             # Gitの除外設定
├── .nojekyll                              # GitHub PagesのJekyll処理を無効化
├── .github/                               # GitHubの自動処理
│   └── workflows/                         # ワークフロー定義
│       └── test.yml                       # pushとPRでテストを実行
├── index.html                             # ページと読み込み定義
├── style.css                              # 表示、明暗、画面幅への対応
├── app.js                                 # 操作と状態管理
├── core.js                                # 入力整理と暗号処理
├── disk.js                                # 円盤と糸のアニメーション
├── content.js                             # 日英の座学とヘルプ
├── diagrams.js                            # 座学の図解
├── package.json                           # 依存なしのテストコマンド
├── tests/                                 # Node組み込みテスト
│   ├── core.test.cjs                      # 入力、配列、往復の検査
│   ├── motion.test.cjs                    # 描画座標と遷移の検査
│   ├── html.test.cjs                      # ページ構造と安全化の検査
│   ├── contrast.test.cjs                  # 配色のコントラスト検査
│   ├── readme.test.cjs                    # READMEの例と参照の検査
│   └── format.test.cjs                    # 書式の検査
├── assets/                                # 日本語画面の画像
│   ├── screenshot.png                     # 暗号化の完成画面
│   ├── screenshot-decrypt.png             # 逆順と復元結果
│   └── en/                                # 英語画面の画像
│       ├── screenshot.png                 # 英語の暗号化画面
│       └── screenshot-decrypt.png         # 英語の復号画面
├── README.md                              # 日本語の使い方と制限
├── README.en.md                           # 英語の使い方と制限
├── VALIDATION.md                          # 確認範囲と未確認事項
├── CLAUDE.md                              # 開発時に維持する仕様
└── LICENSE                                # MITライセンス
```

## 💻 動作環境と検証

JavaScriptとCanvas 2Dに対応したブラウザーで動作します。
ブラウザー実行にビルドやパッケージのインストールは不要です。
Node.js 22以上では、依存パッケージなしでテストを実行できます。
Nodeの自動テストは29件すべて成功しています。

```sh
npm test
```

ローカルのHTTP配信を使う場合は、Pythonのある環境でこのフォルダーから実行できます。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

その後、ブラウザーで`http://127.0.0.1:8000/`を開きます。
`index.html`を直接開く方法でも、基本操作を確認しています。

Chromium、WebKit、Firefoxの3エンジンで、320px、390px、1280pxの表示を日本語と英語、ライトとダークの各組み合わせで確認しています。
36条件の4タブ、計144の表示で横はみ出しはなく、通常の操作検証でJavaScript例外とコンソールエラーは0件でした。
3エンジンの各幅で、アニメーションの停止と再開、補助穴、基本と発展の往復を確認し、ファイルを直接開く動作も各エンジンで確認しています。
カスタム円盤、100文字と199手、動きを減らす設定もChromiumで確認しています。

公開中のMirror CipherLabとCaesar Cipher Wheel Toolとの受け渡しを、日本語320pxと英語1280pxで確認しています。
`OLLEH → HELLO`の逆順復元に加え、`HELLO → KHOOR → ROOHK → KHOOR → HELLO`の往復と、処理済み段階を再適用しない操作を確認しました。
初回リリース前に行ったローカル検証の範囲と制約は[VALIDATION.md](VALIDATION.md)に記録しています。

## 📄 ライセンス

ソースコードと本ツール独自の図はMITライセンスです。
詳細は[LICENSE](LICENSE)を参照してください。
外部ライブラリーへの依存はありません。
出典リンク先の文章、図、商品写真は各権利者の資料であり、本ツールのMITライセンスの対象には含めません。

## 🛠️ このツールについて

本ツールは、「生成AIで作るセキュリティツール200」プロジェクトの一環として開発されました。
このプロジェクトでは、AIの支援を活用しながら、セキュリティに関連するさまざまなツールを100日間にわたり制作・公開していく取り組みを行っています。

プロジェクトの詳細やほかのツールについては、[プロジェクト紹介ページ](https://akademeia.info/?page_id=44607)をご覧ください。
関連ツールは[ハッキング・ラボ・オンライン](https://hackinglab.online/)でも探せます。
このツールの進捗は、[ハッキング・ラボ・オンラインのこのツールのカード](https://hackinglab.online/#day132)で付けられます。
