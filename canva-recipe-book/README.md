## 現行の6レシピ構成

新しいページは `lesson01.html`〜`lesson06.html` です。旧 `recipe01.html`〜`recipe13.html` は公開済み・未公開の番号を含め、対応する現行ページへ案内します。既存のワークへのアンカーも保持します。

進捗は現行6レシピを分母に集計します。新01は旧01・02の両ワーク、新02は旧03・04の両ワークの完了条件を使います。新03は参考画像をもとにAIで制作案を生成・修正し、Canvaで仕上げる実践レッスンです。新04は作品整理とプロフィール作成、Canvaでの仕上げを扱います。新05は案件分析、応募文作成、営業記録を扱います。新06は架空案件と実案件を切り替え、ヒアリングから納品・継続相談の記録を作成します。

ブラウザ内の保存キーと形式は従来どおりです。新ページを開くだけで登録済みの保存値を書き換える処理はありません。HOMEの「保存データをバックアップ」から、存在する各レシピの文章データをJSONで書き出せます。ファイル自体の取込機能はありません。新03の参考画像ファイルはIndexedDBに保存され、JSONに含まれません。

新RECIPE05は `shiori-canva-recipe-book:sales:v1` に保存します。応募文のスタイル別下書き、確認済みの項目、最大100件の営業記録、振り返りをブラウザ内に保持します。営業記録はUTF-8 BOM付きのCSVで書き出せます。

新RECIPE06は `shiori-canva-recipe-book:client-work:v1` に保存します。架空案件と実案件の入力、チェック、メッセージは独立しています。5項目をいずれか一方のモードで満たすと完了です。

RECIPE02のカレンダー出力は、週間予定と30日プランからiCalendar（.ics）を生成します。書き出し用の時刻・タイムゾーン・確認状態は `shiori-canva-recipe-book:calendar-export:v1` に保存します。Googleカレンダーへの読み込みは利用者が行います。

以下は再編前の実装を追跡するための記録です。

# しおりのCanva副業レシピBOOK

HOMEとRECIPE01「Canvaのお仕事ガイド」を収録した静的Web教材です。13大特典の既存の教材やNotionとは独立しています。

## ローカルで見る

Node.js 20以降とPython 3を使います。依存パッケージのインストールは不要です。

```sh
cd canva-recipe-book
node --test tests/state.test.mjs
node scripts/build.mjs
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

ブラウザで [ローカルのHOME](http://127.0.0.1:4173/) を開きます。RECIPE01はHOMEの「レシピを始める」から進めます。停止するときはターミナルで Ctrl+C を押します。

HTML、CSS、JavaScriptモジュールで構成し、ビルドで静的ファイルを `dist/` にまとめます。フォントはNoto Serif JP、Noto Sans JP、Cormorant Garamondを優先し、端末にない場合は明朝体、ゴシック体、セリフ体に切り替わります。外部フォントの取得はありません。

## どこを編集するか

| ファイル | 用途 |
| --- | --- |
| `index.html`、`src/home.mjs` | HOMEの入口と画面 |
| `recipe01.html`、`src/recipe01.mjs` | RECIPE01の入口、カード、記入欄、チェック |
| `src/components.mjs`、`src/style.css` | 共通ヘッダー・フッター・アイコン・見出し・配色 |
| `src/recipes.mjs` | 13レシピ、5ステージ、キャラクターの画像パス、相談リンク |
| `src/jobs.mjs` | 10種類の仕事内容と練習課題。特典01の完成稿をもとに整理 |
| `src/state.mjs` | 入力、選択、完了チェックの保存と復元 |

- **【しおりが入力】** 無料個別相談の正式URLを `src/recipes.mjs` の `consultationUrl` に設定します。空欄の場合はHOMEでボタンが無効になります。
- **【しおりが入力】** キャラクターを本人用のイラストに差し替える場合は、掲載できる画像を `assets/` に置き、`illustration` のパスを更新します。必要なら `src/components.mjs` の画像寸法も実画像に合わせます。
- 現在の仮キャラクターは `assets/shiori.webp` です。ImageGenで、淡いピンクとセージ色の水彩・色鉛筆風の架空の女性を、ノートやノートパソコンのある机で描きました。透過画像をWebPに変換しています。

## 実装済み・今後の実装

**実装済み**　HOME、13レシピの一覧と進捗、RECIPE01の10職種、詳細の開閉、最大3件の候補選択、経験ワーク、候補の中から1件選ぶ操作、完了チェック、再読み込み後の復元。

**今後の実装**　RECIPE03〜13の各ページと進捗連携。追加時は `src/recipes.mjs` の該当レシピに完成ページの相対パスを指定し、そのページをビルド対象に追加します。HOMEの完了集計と保存データをレシピID単位に拡張し、RECIPE01の既存データを引き継ぎます。

回答と進捗は `localStorage` に保存します。同じサイト、端末、ブラウザで再開できます。サイトデータを削除すると記録が消えます。外部APIやアカウントは使いません。

## GitHub Pagesで公開する場合

今回はローカル制作までです。以下は公開するときの手順です。

1. `node --test tests/state.test.mjs` と `node scripts/build.mjs` を実行します。
2. 公開用リポジトリの専用ブランチに **distの中身** を配置します。ブランチのルートに `index.html`、`recipe01.html`、`assets/`、`src/`、`.nojekyll` がそろうようにします。
3. GitHubのリポジトリ設定で **Pages → Build and deployment → Deploy from a branch** を選び、公開用ブランチの `/ (root)` を指定します。
4. 公開URLから両画面、画像、再読み込み後の入力・進捗を確認します。ページ間のリンクと画像は相対パスのため、リポジトリ名のサブパスで動作します。

既存プロジェクトには内部資料や公開確認前の画像もあるため、Web教材の配布元には生成した `dist/` の内容だけを配置してください。

## 参照した教材

特典01の完成稿から仕事内容と練習課題、特典02の記入ガイドから募集案件を探して比べる流れを参照しました。Web版の練習課題は架空と表示しています。

## 動作確認

Node.jsのテスト4件と静的ビルドが成功しました。Chromeでは、PC幅1440pxとスマートフォン相当の幅390pxで2画面と画像を確認しました。サブパス配下での移動、キーボードでのカード開閉、候補3件の上限、回答・選択・チェックの再読み込み復元、HOMEへの進捗反映、ローカルホスト外へのリクエストが発生しないことを確認しました。

スマートフォン実機、Safariでの動作、GitHub Pagesでの実際の公開動作は未確認です。

## 仮キャラクターの生成指示

ImageGenの内蔵ツールで生成しました。

> Original Japanese editorial illustration for a cozy work-from-home recipe book website. A friendly fictional Japanese woman around 35 with shoulder-length dark brown hair, natural smile, oatmeal cardigan over ivory top, seated at her warm wooden desk with small muted-pink laptop, lined notebook, pencil, white mug and tiny leafy sprig. Waist-up, entire desk vignette contained with clear margins, centered. Sophisticated modern Japanese lifestyle magazine watercolor and colored pencil, warm paper grain, dusty blush, sage, ochre and chocolate outlines. Gentle and credible for adult women. Isolated on genuinely transparent outside silhouette. No text, lettering, logos, photo likeness, watermark, border, or large background shape.

## RECIPE01の架空サンプルと保存の互換性

お仕事カードで拡大できる写真入りの制作サンプルを中心に、10種類・16枚を収録しています。[制作サンプル一覧・素材・差し替え方法](design/SAMPLES.md) を参照してください。

保存キーと既存の回答・候補・記入欄は維持し、詳細を開いたWORK番号の履歴を `openedJobs` に追加しました。以前の手動チェックは履歴として残し、新しい完了条件には詳細を開いた履歴と現在の回答・選択を使います。旧版で開いた詳細の履歴は記録されていなかったため、必要に応じてカードを開き直してください。

RECIPE02は、保存済み状態を `recipe02Handoff(state)` に渡すことで、仕事のID・名前・選んだ理由・練習したい制作物・調べたいことを取得できます。仕事名は、保存されている仕事IDを図鑑データと照合して取得します。

RECIPE01の結果コピーは、入力済みの項目を端末のクリップボードにまとめます。ブラウザが自動コピーを許可しない場合は、選択できるテキストを表示します。コピーは完了条件に含めません。

## RECIPE02 案件リサーチ入門

HOMEのRECIPE02カード、またはRECIPE01の「RECIPE02へ進む」から開けます。RECIPE01が完了済みの場合、仕事のIDをもとに仕事名を表示し、理由・練習したい制作物・調べたいことも引き継ぎます。

- `recipe02.html` と `src/recipe02.mjs` は、検索、募集文の読み方、3件のフォーム、比較、練習ワークの画面です。
- `src/research.mjs` はフォーム定義、URL形式の確認、保存、完了判定、コピー用テキストを管理します。
- RECIPE02の下書きは `shiori-canva-recipe-book:recipe02:v1`、RECIPE01は従来通り `shiori-canva-recipe-book:v1` に保存します。以前の回答を移動・上書きする処理はありません。
- 完了には、2つの確認チェック、主要項目を記録した異なるURLの募集3件、比較での1件選択とその理由、練習する制作物と最初の30分の入力が必要です。URLは形式のみを確認します。募集の実在性や掲載状況は各ページで確認してください。
- 結果は端末のクリップボードへ。自動コピーに対応しない環境では手動コピー用のテキストを表示します。外部サイトは利用者がリンクを開く場合に限り、別タブで表示します。
- RECIPE03〜13は準備中です。GitHub Pages用に配布する場合は、ビルドした `dist/` に `recipe02.html` が含まれていることも確認してください。

## RECIPE03 副業時間のつくり方

HOMEのRECIPE03カード、またはRECIPE02の末尾から開けます。普段の1日、集中しやすい時間、週間予定、最初の作業を記録し、結果をメモやカレンダーへコピーできます。

保存先は `shiori-canva-recipe-book:recipe03:v1` です。RECIPE01・02の保存データは参照し、RECIPE02の最初の作業はRECIPE03の記録がないときに初期値として表示します。

終了が開始より早い時刻の予定は翌日までとして集計します。重複する時間帯は合計に一度だけ含めます。日曜深夜に設定した翌日分は月曜の同じ時間帯と重複を確認します。開始と終了が同時刻の予定や、内容・時刻が未入力の行は集計対象から外れます。予定のない時間帯は起床から就寝までの範囲で表示します。

### RECIPE04｜30日間アクションプラン

- RECIPE01〜03を読み取り、練習する制作物や、週間の作業枠などを表示します。曜日別の作業時間はRECIPE03の作業枠を初期値に使い、重複する時間は一度だけ数えます。
- 目標と作業時間に応じて30暦日を生成します。休息日・予備日には新規タスクを自動配置せず、収まらないタスクは未配置にします。再生成ではプレビューを確認してから適用します。
- 保存キーは `shiori-canva-recipe-book:recipe04:v1` です。計画・タスク・週間振り返りをブラウザ内に保存します。学習完了は計画作成・確認で判定し、タスクの実行率は別に表示します。
- テキストのコピーと、UTF-8 BOM付きのCSV出力に対応します。

### RECIPE05｜Canva制作実践レッスン

架空のベーカリーのInstagram投稿3枚を制作します。回答・制作記録・チェックは `shiori-canva-recipe-book:recipe05:v1` に保持し、完成画像のプレビューは現在のページ内だけで表示します。

サイトから取り下げた制作サンプルの写真（`assets/recipe05/new-breads.jpg` と `lineup-*.jpg`）は制作素材として保存しています。外部のストック素材や実店舗の写真・ロゴは使っていません。利用条件は [OpenAI利用規約](https://openai.com/policies/row-terms-of-use/) のコンテンツに関する条項を参照してください。

RECIPE06〜13は準備中です。

## GitHub Pagesで公開・更新する

### 初回の公開

1. 既存の公開先があれば、そのリポジトリのURLを確認します。新規の場合は、本人がGitHubにログインし、右上の「＋」から「New repository」を開きます。所有者・リポジトリ名・公開範囲を選びます。GitHub Freeでは原則として公開リポジトリが必要です。
2. リポジトリの公開範囲と、サイトが一般公開されることを確認します。通常のプロジェクトサイトの公開URLは `https://所有者.github.io/リポジトリ名/` です。カスタムドメインがある場合は Pages の設定を優先します。
3. リポジトリには、教材サイトのソースとルートにある `.github/workflows/deploy.yml` を反映します。教材のソースは現在の `canva-recipe-book/` 階層を保ちます。管理用の資料があるため、プロジェクト親フォルダをまとめてアップロードせず、サイトのファイルだけを選びます。具体的には `canva-recipe-book/` 内の `package.json`、HTML、`src/`、`assets/shiori.webp`、`assets/samples/`、`scripts/`、`tests/`、`.gitignore`、`README.md` が対象です。
4. リポジトリの「Settings → Pages」で公開ソースを「GitHub Actions」にします。「Actions」から「Publish recipe book to GitHub Pages」を選び、既定ブランチで「Run workflow」を実行します。
5. 実行結果に表示された公開URLを開き、HOME・全6レシピ・画像・無料個別相談の表示を確認します。

ビルドは依存パッケージのない `npm run build` です。公開成果物は `canva-recipe-book/dist/` の中身です。URLの末尾に `/dist/` を付ける必要はありません。HTML・画像・ページ遷移は相対パスを使います。RECIPE02の `.ics` 出力は、静的ホスティングではブラウザ側で生成します。

### ローカルで入力したデータ

保存内容は、ブラウザ・端末・サイトのURLのオリジン（ホスト名など）ごとに管理されます。公開サイトを開くと、公開サイト側で新しい保存領域を使用します。ローカル版の進捗や入力内容はローカル版に残ります。

必要な文章はローカル版HOMEの「保存データをバックアップ」でJSONに控え、公開サイトで必要な欄に転記してください。JSONを一括で復元する機能はありません。参考画像とポートフォリオにアップロードした画像はIndexedDBに保存され、JSONに含まれません。元画像を手元に残し、必要に応じて公開サイト側で登録し直してください。ChatGPT連携の任意チェックも個別の保存領域にあり、JSONには含まれません。

### 公開後の変更

- **無料個別相談を開始する**　`src/recipes.mjs` の `consultationUrl: ''` の引用符の間に、確定したURLを入れます。URLが空の間は「準備中」で、ボタンは無効です。
- **文章を変える**　HOMEは `src/home.mjs`、レシピ名は `src/recipes.mjs`、各レシピの内容は `src/` の該当モジュールを編集します。現在の入口は `lesson01.html`〜`lesson06.html` です。
- **画像を差し替える**　掲載許可を確認した画像を `assets/` に置き、キャラクターは `src/recipes.mjs`、仕事のサンプルは `src/samples.mjs` でパス・代替テキスト・寸法を更新します。
- **変更を公開する**　ローカルで `npm test` と `npm run build` を実行し、プレビューを確認します。変更を既定ブランチに反映し、「Actions」から手動で再実行して公開URLで確認します。
- **公開を止める**　「Settings → Pages」で公開サイトのメニューを開き、「Unpublish site」を選びます。再公開するときは、公開する範囲を確認してからワークフローを実行します。

公式手順は [公開ソースの設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)、[カスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)、[公開停止](https://docs.github.com/en/pages/getting-started-with-github-pages/unpublishing-a-github-pages-site) を参照してください。
