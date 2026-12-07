---
source: 3eb440adbca5
---

# HTML 埋め込みと p5.js

D3 による可視化、canvas アニメーション、任意の HTML、p5.js スケッチなど、独自のインタラクティブなコンテンツをスライドに直接埋め込めます。

## HTML / D3 の埋め込み

1. ツールバーの **挿入** を開き、**埋め込み** の下にある **D3** をクリックします（空のページから始める場合は **HTML**）。
2. D3 の散布図のサンプルが入ったコードエディターが開きます。
3. 有効な HTML なら何でも書けます。内容はサンドボックス化された iframe 内に表示されます。
4. **適用** をクリックして挿入します。要素はスライド上でライブプレビューされます。

埋め込んだ HTML は完全に自己完結しています。プレゼンテーションモード、エクスポートしたファイル、共有リンクのいずれでも動作します。外部スクリプト（D3、Three.js など）は CDN から読み込めます。

### 出力例

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### 編集可能なコンテンツ

埋め込みでは、文言や数値をスクリプトの中ではなく JSON のブロックに持たせることができます。Parallax はそのブロックをフォームとして表示するので、コードを読まなくても誰でもテキストを変更できます。デザインレビューのテンプレートの埋め込みはこの仕組みを使っています。

```html
<script type="application/json" data-parallax-content>
{
  "caption": "Parts list",
  "parts": [
    { "item": 1, "description": "Payload fairing" },
    { "item": 2, "description": "Upper stage" }
  ]
}
</script>
<table id="parts"><caption></caption><tbody></tbody></table>
<script>
  const content = JSON.parse(document.querySelector('[data-parallax-content]').textContent)
  document.querySelector('#parts caption').textContent = content.caption
  for (const p of content.parts) {
    const row = document.querySelector('#parts tbody').insertRow()
    row.insertCell().textContent = p.item
    row.insertCell().textContent = p.description
  }
</script>
```

コンテンツブロックを持つ埋め込みをダブルクリックするか、右パネルの **内容を編集…** をクリックすると、埋め込みのプレビューの横にフォームが開きます。**コード** タブには引き続きページ全体が表示されます。フォームの表示は次のとおりです。

- 単語や文はテキストボックス、数値は数値ボックス、true / false はチェックボックスとして表示されます。
- 単語や数値のリストは、1 行に 1 項目ずつ表示されます。
- 上の `parts` のようなレコードのリストは表として表示されます。フィールドごとに 1 列で、行の追加・移動・削除ボタンが付きます。
- フィールドのグループ `{ … }` は、そのフィールドがインデントされて表示されます。

2 つの任意のキーでフォームを調整できます。`$` で始まるキーはフィールドとして表示されません。

- `"$labels": { "dv": "Δv (km/s)" }` はフィールドに名前を付けます。ラベルがない場合、`altitudeKm` は「Altitude km」と表示されます。
- `"$choices": { "status": ["Open", "In work", "Closed"] }` は、そのフィールドが現れるすべての場所でメニューにします。

テキストは `innerHTML` ではなく `textContent` で設定してください。そうすれば、フォームに入力した `<` がそのまま表示されます。

### クリックごとに組み立てる

Parallax 自身の図と同じように、埋め込みもスライドをクリックで進めるにつれて組み立てていけます。右パネルで **ステップ** にクリック数を設定し、スライド上のほかの要素が先に表示される場合は **スライドの何ステップ目から開始** も設定します。スクリプトは `parallax` を通じてクリックを受け取ります。

```html
<script>
  parallax.onStep((step, from) => {
    // 0 before the first click, up to the number of steps
    document.querySelector('#tangent').style.opacity = step >= 1 ? 1 : 0
  })
  parallax.onShow(() => startMoving())   // its slide came up
  parallax.onHide(() => stopMoving())    // its slide was left
</script>
```

- 直前がどのステップであっても、各ステップの見た目を描画してください。前のスライドに戻ると、そのスライドの最後のステップに直接移動します。
- プレゼンテーションは開いた時点ですべてのスライドの埋め込みを読み込むため、アニメーションはページの読み込み時ではなく `onShow` で開始してください。
- エディターでは、埋め込みは最後のステップの状態で表示されます。
- `parallax.step`、`parallax.steps`、`parallax.shown` で現在の状態がわかります。

## p5.js スケッチ

1. ツールバーの **挿入** を開き、**埋め込み** の下にある **p5.js** をクリックします。
2. p5.js ライブラリが読み込まれた状態でコードエディターが開きます。
3. `setup()` と `draw()` を使って p5.js スケッチを書きます。
4. **適用** をクリックします。スケッチがスライド上でライブ表示されます。

### 出力例

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## ヒント

- HTML 埋め込みには JavaScript のグローバル変数として `EMBED_WIDTH` と `EMBED_HEIGHT` が渡されます。canvas のサイズをレスポンシブに合わせるのに使えます。
- 右パネルの **スライドをプレビュー** ボタンを押すと、プレゼンテーション全体を順に進めなくても、プレゼンテーションモードで埋め込みをテストできます。
- 埋め込みはプレゼンテーションモードでマウス操作に対応しています。ホバー効果、クリックハンドラー、スクロールはすべて iframe 内で動作します。
- 埋め込みが空白の場合、たいていはスクリプトが失敗しています。ブラウザーのコンソールに原因が表示されます。AI エージェントの `render_slide` は、エラーとその行、読み込めなかったライブラリを一覧表示します。
- HTML 埋め込みと p5 スケッチは、エディターでもプレゼンテーション時でも、`parallax.datasets.query("name")` でプレゼンテーションのデータセットを読み取れます。[ライブデータセット](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) を参照してください。
