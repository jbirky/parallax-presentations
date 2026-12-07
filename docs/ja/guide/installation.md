---
source: a1524ba1be90
---

# インストールとセルフホスティング

Parallax は、Docker、デスクトップアプリ、または Node.js を使ってソースから直接実行できます。

## 方法 1：Docker（推奨）

Parallax を常時稼働のサーバーとして実行するには、Docker が最も簡単です。

### 前提条件

- [Docker](https://docs.docker.com/get-docker/) と Docker Compose がインストールされていること

### 手順

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

ブラウザで **http://localhost:3002** を開きます。

セルフホスト版のエディターにはサインインがないため、開けるのはこのコンピューターからだけです。アクセスできる人は誰でも、すべてのプレゼンテーションを閲覧・変更でき、接続済みの GitHub や Zotero のアカウントも使えてしまいます。それでもネットワークに公開する場合は、`docker-compose.yml` で次のようにします。

1. `"127.0.0.1:3002:3002"` を `"3002:3002"` に変更します。
2. その下の `environment` の行のコメントを外し、`PARALLAX_ALLOWED_HOSTS` に、アクセスする人が入力する名前またはアドレスを列挙します（例：`localhost,192.168.1.20`）。サーバーはそれ以外の名前を拒否するため、他のウェブサイトがブラウザ経由でサーバーにアクセスすることを防げます。

### 便利な Docker コマンド

```bash
# Start in background
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down

# Rebuild after pulling updates
git pull
docker compose up -d --build
```

### データの保存

| コンテナ内のパス | Docker ボリューム | 保存される内容 |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | プレゼンテーション、テンプレート、バージョン履歴、設定 |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | アップロードした画像、動画、その他のファイル |

ボリュームは、`docker compose down` を含め、コンテナを停止または再ビルドしても保持されます。ただし、`docker compose down -v` を実行すると削除されます。

---

## 方法 2：デスクトップアプリ（Electron）

デスクトップアプリは、エディターとサーバーをひとつのスタンドアロンアプリケーションにまとめたものです。Docker や Node.js は必要ありません。

### Linux：パッケージマネージャーでインストール

この方法でインストールすると、Parallax はシステムのほかの部分と一緒に更新されます。

**Ubuntu、Debian、Linux Mint**（Ubuntu 22.04 または Debian 12 以降）：

```bash
sudo curl -fsSLo /etc/apt/sources.list.d/parallax.sources https://pkg.parallax-presentations.com/apt/parallax.sources
sudo apt update
sudo apt install parallax
```

**Fedora、RHEL：**

```bash
sudo curl -fsSLo /etc/yum.repos.d/parallax.repo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo dnf install parallax
```

**openSUSE：**

```bash
sudo zypper addrepo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo zypper install parallax
```

**Arch Linux：** まだパッケージがないため、[AppImage](#linux-appimage) を使ってください。FUSE 2 が必要です。

```bash
sudo pacman -S fuse2
```

AppImage を更新するには、Releases ページから新しいものをダウンロードします。

APT と RPM のリポジトリは、鍵 `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE`（Parallax Packages）で署名されています。APT のソースファイルにはこの鍵が含まれています。dnf と zypper では、初回インストール時に鍵が表示され、信頼するかどうかを確認されます。

### ダウンロード

[Releases ページ](https://github.com/jbirky/parallax-presentations/releases)から、お使いのプラットフォーム用のインストーラーをダウンロードします。

| プラットフォーム | ファイル |
|---|---|
| Linux（Debian/Ubuntu） | `parallax_x.x.x_amd64.deb` |
| Linux（Fedora/openSUSE） | `parallax-x.x.x.x86_64.rpm` |
| Linux（AppImage） | `Parallax-x.x.x-x86_64.AppImage` |
| macOS（Apple シリコン） | `Parallax-x.x.x-arm64.dmg` |
| Windows | `Parallax.Setup.x.x.x.exe` |

### Linux .deb

```bash
sudo apt install ./parallax_*.deb
# Then launch from your application menu or run:
parallax
```

パッケージ名は `parallax` なので、`sudo apt remove parallax` でアンインストールできます。このパッケージは、以前のバージョンでインストールされた `revealjs-editor` パッケージを置き換え、プレゼンテーションはそのまま保持されます。

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 以降
プレゼンテーションは作成者のコードを実行できるため、アプリはすべてのページを Chromium のサンドボックス内で実行します。Ubuntu 24.04 以降では、このサンドボックスに AppArmor プロファイルが必要です。.deb はこれをインストールしますが、AppImage ではインストールできないため、AppImage は起動時に停止します。代わりに .deb をインストールしてください。
:::

### macOS

.dmg を開き、Parallax を「アプリケーション」にドラッグします。このアプリはまだ Apple Developer ID で署名されていないため、初めて開くと、macOS はマルウェアかどうかを確認できないと表示します。**完了** をクリックしてから **システム設定 → プライバシーとセキュリティ** を開き、下にスクロールして Parallax に関するメッセージを探し、**このまま開く** をクリックします。以降は通常どおり開きます。

ダウンロードできるのは Apple シリコン（M1 以降）搭載の Mac 用です。

### Windows

インストーラーを実行します。まだコード署名証明書で署名されていないため、Windows SmartScreen がアプリを認識できないと警告する場合があります。その場合は **詳細情報** をクリックしてから **実行** をクリックします。

::: tip
初回起動時、デスクトップアプリはエディターのウィンドウと、ポート 3002 のローカルサーバーの両方を起動します。ブラウザから `http://localhost:3002` でエディターにアクセスすることもできます。
:::

---

## 方法 3：Node.js でソースから実行

開発者や、エディターをカスタマイズしたい方向けです。

### 前提条件

- Node.js 22 と npm

### 手順

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### 開発モード（ホットリロード）

```bash
npm run dev
```

Vite HMR を有効にした状態で、`http://localhost:5173` でエディターが開きます。

### 本番モード

```bash
npm run build
npm start
```

ビルドしたアプリを `http://localhost:3002` で提供します。アクセスできるのはこのコンピューターからだけです。ネットワークに公開するには、`PARALLAX_HOST=0.0.0.0` を設定し、`PARALLAX_ALLOWED_HOSTS` にアクセスする人が使う名前またはアドレスを設定します（例：`localhost,192.168.1.20`）。ただし、アクセスできる人は誰でもエディター内であらゆる操作ができることに注意してください。

### データの保存

プレゼンテーションは `server/data/` に、アップロードは `server/uploads/` に保存されます。

::: warning
ソースから実行する場合は、`server/data/` と `server/uploads/` を必ずバックアップしてください。どちらも git では管理されていません。
:::
