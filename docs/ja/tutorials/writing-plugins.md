---
source: 59fa89d5418e
---

# プラグインの作成

プラグインは、1 種類のスライド要素を描画するウェブページです。Parallax はこのページをサンドボックス化されたフレームに表示して要素の設定を渡し、ページが変更した設定を保存します。プラグインは公開の GitHub リポジトリで管理します。Parallax はタグからバージョンをインポートし、管理者が審査したうえで[ギャラリー](https://parallax-presentations.com/plugins)に掲載します。

まずは[プラグインテンプレート](https://github.com/jbirky/parallax-plugin-template)から始めましょう。**Use this template** を選ぶと、最初のプッシュで新しいリポジトリの名前がプラグイン名に設定されます。テンプレートには、動作するサンプル、依存関係のないビルド、テスト、そしてこのページのルールを適用する `npm run check` が含まれています。[Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) は、同じ方法で作られたより大きなプラグインです。

## リポジトリ

公開するタグの時点で、リポジトリには次のファイルが含まれている必要があります。

```
parallax-plugin.json   the manifest
README.md              shown on the plugin's page in the gallery
dist/
  sandbox.html         the element's page
  icon.svg             optional: an .svg or .png
```

ビルド済みのファイルを `dist/` にコミットしてください。Parallax はタグの時点でリポジトリにあるものをインポートし、各ファイルをコミットと照合します。リポジトリ内で何かをビルドしたり実行したりすることはありません。1 つのバージョンの `dist/` に置けるファイルは最大 40 個、合計 2 MB、1 ファイルあたり 1 MB までで、シンボリックリンクは使えません。

## マニフェスト

```json
{
  "id": "io.github.you.orbits",
  "name": "Orbits",
  "version": "1.0.0",
  "description": "Kepler orbits you can drag, with the areas swept out in equal times.",
  "license": "MIT",
  "author": { "name": "Your Name", "url": "https://github.com/you" },
  "homepage": "https://github.com/you/parallax-orbits",
  "sandbox": "./sandbox.html",
  "icon": "./icon.svg",
  "categories": ["physics", "astronomy"],
  "keywords": ["Kepler", "orbits"],
  "permissions": [],
  "contributes": {
    "elementTypes": [
      {
        "type": "kepler-orbits",
        "label": "Kepler orbits",
        "defaultSize": { "width": 640, "height": 420 },
        "defaultData": { "eccentricity": 0.5 }
      }
    ]
  }
}
```

| フィールド | ルール |
| --- | --- |
| `id` | `io.github.you.orbits` のような小文字の逆 DNS 形式。プレゼンテーションは id でプラグインを見つけるため、リポジトリで一度使った id は変更できず、ほかのリポジトリが使うこともできません。`com.parallax.` で始まる id は Parallax 用に予約されています。 |
| `version` | セマンティックバージョニングで、タグと同じ値。タグが `v1.2.0` または `1.2.0` なら `"version": "1.2.0"` が必要です |
| `name`、`description` | 必須。それぞれ最大 60 文字、300 文字 |
| `license` | 必須。`MIT` などの SPDX id |
| `sandbox` | 必須。ページとなる `dist/` 内の `.html` ファイル |
| `icon` | 任意。`dist/` 内の `.svg` または `.png` で、ギャラリーに表示されます |
| `homepage`、`author` | 任意。リンクは `https` である必要があります |
| `categories` | 任意。math、physics、chemistry、biology、astronomy、data、computer science、teaching、other から最大 3 つ |
| `keywords` | 任意。最大 10 個、各 30 文字まで。ギャラリーの検索で使われます |
| `permissions` | ページがアクセスできるホスト。`network:cdn.jsdelivr.net` や `network:*.example.org` のように、それぞれ `network:<host>` の形式で指定します。最大 20 個。 |
| `contributes.elementTypes` | 1～10 個の要素タイプ。`type` は小文字の英字、数字、ハイフンで最大 40 文字。ほかのプラグインがすでに使っているものは使えません。`label` は必須で最大 60 文字。`defaultSize` は縦横それぞれ 20～4,000 ピクセル。`defaultData` は最大 64 KB で、新しい要素の設定の初期値になります。 |

コミュニティプラグインには、エディター自体の中で実行されるスクリプトである `main` や、それを必要とする機能（`toolbarItems`、`propertyPanels`、`exportHooks`、`dataProcessors`）を含められません。これらを含むインポートは、違反したルールとともに拒否されます。

## ページ

`sandbox.html` は、それだけで完結する 1 つのページです。Parallax はこれをフレームに直接書き込むため、`dist/` 内のほかのファイルへのリンクはどこにもつながりません。スクリプト、スタイル、データはページ内に含めるか、`permissions` に記載したホストからライブラリを読み込んでください。

フレームは要素と同じサイズなので、ページを `window.innerWidth` と `window.innerHeight` に合わせ、`resize` で再描画してください。ページの背景を透明にしておくとスライドが透けて見えます。背景を設定で選べるようにしてもかまいません。

エディターでは、要素は選択されている間だけクリックやホバーを受け付けます。プレゼンテーションの発表中は常に受け付けます。

## Parallax とのやり取り

Parallax は、ページ自身のスクリプトが実行される前に `window.parallax` をページに追加します。

| 呼び出し | 動作 |
| --- | --- |
| `parallax.data` | 要素の設定のコピー。初期値は `defaultData` です |
| `parallax.onDataChanged(fn)` | 設定が変わったときに設定を渡して `fn` を呼び出します。エディターが最初に設定を送ったとき、**元に戻す**の後、共同編集者が設定を変更したときに呼ばれます |
| `parallax.updateData(patch)` | `patch` を設定にマージします。エディターでは変更が保存され、元に戻せます。発表中のプレゼンテーションでは、発表が終わるまで保持されます。 |
| `parallax.width`、`parallax.height`、`parallax.onResize(fn)` | 要素のサイズ |
| `parallax.datasets` | プレゼンテーションのデータセット。[ライブデータセット](./live-datasets.md#datasets-in-html-p5-and-plugin-elements)で説明している `list()`、`schema(name)`、`query(name, { columns, limit, offset })`、`load(name)` を使えます |
| `parallax.fetch(url, options)` | `permissions` に記載したホスト向けの `fetch` |
| `parallax.reportError(message)` | エディターのコンソールにメッセージを書き込みます |

エディターでは、ページの読み込みから少し遅れてエディターが設定を送るまで、`parallax.data` は空です。まずそれを使って描画し、変更されるたびに再描画してください。

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

発表用のプレゼンテーションには、要素が名前を指定したデータセットだけが含まれます。要素の設定に含まれるデータセット名も対象になるので、ユーザーが選んだ名前を要素のデータに保持しておいてください。`parallax.datasets.query` でその名前が必要になります。

## ページがアクセスできる範囲

ページは独自のオリジンを持つサンドボックス内で実行されます。Cookie や Parallax のほかの部分は読み取れず、`localStorage` は例外を投げます。保持したいものは要素の設定に保存してください。

読み込みや取得ができるのは、`permissions` に記載したホストからの `https` 通信だけです。インラインのスクリプトとスタイル、`data:` と `blob:` のアドレスは使えますが、ほかのサイトの画像やフォントを含め、それ以外はすべてブロックされます。ホストを 1 つも記載しないプラグインは、オフラインでもエクスポートしたプレゼンテーションでも動作します。

## 試してみる

`dist/sandbox.html` を単体でブラウザで開きます。この場合 `window.parallax` は存在しないので、Exoplanet plot のように、存在しないときはデフォルト値から始めるようにしてください。テストできる部分は通常の関数としてテストしましょう。Exoplanet plot のテストでは、`dist/` がソースと一致しているか、マニフェストがこれらのルールに沿っているかも確認しています。

## 公開

1. `v1.0.0` のようにバージョンでコミットにタグを付け、タグをプッシュします。
2. エディターで **プラグイン › プラグインを参照… › 公開** を開きます。リポジトリのアドレスを貼り付けて **検索** を選び、タグを選んで **インポート** を選びます。プラグインがルールに違反している場合、インポートは拒否され、違反した各ルールが一覧表示されます。
3. 管理者がバージョンを審査します。管理者は、コミット、アクセスできるホスト、ファイル、前回承認されたバージョンからの変更点、デフォルト設定で動作するプラグインを確認します。**公開** の下にある **自分のインポート** に、審査状況と管理者が残したメモが表示されます。

バージョンが承認されると、プラグインがギャラリーと **参照** に掲載されます。

## 新しいバージョン

`parallax-plugin.json` のバージョンを変更し、ビルド、コミット、タグ付けを行ってタグをプッシュします。Parallax は毎晩、掲載中のプラグインのリポジトリで新しいバージョンタグを探し、審査用にインポートします。早く審査を受けたい場合は、**公開** から自分でインポートしてください。

プレゼンテーションは、要素を挿入したときのバージョンを使い続けます。新しいバージョンが承認されると、エディターはそのプラグインを使うプレゼンテーションを開いた人に新しいバージョンを提案します。そのため、あるバージョンの設定を次のバージョンでも読めるようにしてください。古い設定の名前を変えるのではなく、デフォルト値付きで新しい設定を追加しましょう。
