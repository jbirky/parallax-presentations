---
source: 54986a179d9b
---

# 画像

このチュートリアルでは、画像の挿入と、クリックで拡大やポップアップテキストといったインタラクティブな機能について説明します。

## 画像を挿入する

**URL から：**
1. ツールバーの **画像** をクリックし、**URL から画像…** を選びます。
2. 表示された入力欄に画像の URL を貼り付けて、OK をクリックします。

**アップロードして：**
1. ツールバーの **画像** をクリックして **画像をアップロード…** を選ぶか、`Ctrl+V` で画像を貼り付けるか、スライドにファイルをドロップします。
2. コンピューターからファイルを選びます。ファイルはサーバーにアップロードされ、スライドに挿入されます。

## 画像を調整する

画像を選択すると、右パネルにそのプロパティが表示されます。

- **Object Fit** — `contain`（レターボックス）、`cover`（塗りつぶしてトリミング）、`fill`（引き伸ばし）、`none`（元のサイズ）
- **Brightness / Contrast / Grayscale** — フィルターのスライダー
- **Round Corners** — 角の丸みを調整
- **トリミング** — 画像をダブルクリックするとトリミングモードになります。ハンドルをドラッグしてトリミングします

プレゼンテーション中に画像を拡大したり、2 枚を比較したりするには、[画像ビューアー](/tutorials/image-viewer)を使います。

## クリックで拡大

この機能を使うと、プレゼンテーション中に聴衆が画像をクリックして、画面いっぱいのサイズで表示できます。

1. 画像要素を選択します。
2. 右パネルで **Click to expand in present mode** にチェックを入れます。
3. 発表モードでは、画像にカーソルを合わせると控えめなインディゴ色の枠線が表示されます。クリックすると全画面のライトボックスが開きます。
4. 画像の外側をクリックするか、`Escape` を押すと閉じます。

### 表示例

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/expand-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>

## ポップアップテキスト

プレゼンテーション中に画像をクリックすると、テキストのツールチップを表示します。

1. 画像要素を選択します。
2. 右パネルで **Pop-up text (present mode)** を見つけ、キャプションを入力します。
3. **Position**（Below、Centered、Side）と **フォントサイズ** を選びます。
4. 発表モードで画像をクリックすると、テキストボックスが表示されます。ほかの場所をクリックするか、`Escape` を押すと閉じます。

::: tip
同じ画像で、クリックで拡大とポップアップテキストの**両方**を有効にできます。クリックすると画像が画面いっぱいに拡大され、その横にポップアップテキストが表示されます。
:::

### 表示例

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/popup-image.html" style="width:100%;height:260px;border:none"></iframe>
</div>
