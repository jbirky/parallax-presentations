---
source: a1524ba1be90
---

# 安装和自行托管

Parallax 可以通过 Docker 运行，也可以作为桌面应用运行，或直接用 Node.js 从源码运行。

## 方式一：Docker（推荐）

Docker 是将 Parallax 作为常驻服务器运行的最简单方式。

### 前提条件

- 已安装 [Docker](https://docs.docker.com/get-docker/) 和 Docker Compose

### 步骤

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

然后在浏览器中打开 **http://localhost:3002**。

只有本机可以打开它，因为自行托管的编辑器没有登录：任何能访问它的人都可以阅读和修改所有演示文稿，并使用你已连接的 GitHub 和 Zotero 账户。如果仍要向你的网络开放，请在 `docker-compose.yml` 中：

1. 把 `"127.0.0.1:3002:3002"` 改为 `"3002:3002"`。
2. 取消其下方 `environment` 几行的注释，并在 `PARALLAX_ALLOWED_HOSTS` 中列出人们访问它时会输入的名称或地址（例如 `localhost,192.168.1.20`）。服务器会拒绝其他任何名称，从而防止其他网站通过你的浏览器访问它。

### 常用 Docker 命令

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

### 数据持久化

| 容器内路径 | Docker 卷 | 存储内容 |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | 演示文稿、模板、版本历史和设置 |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | 上传的图片、视频和其他文件 |

停止或重新构建容器时，这些卷都会保留，包括使用 `docker compose down` 时；但 `docker compose down -v` 会删除它们。

---

## 方式二：桌面应用（Electron）

桌面应用把编辑器和服务器打包成一个独立应用，无需 Docker 或 Node.js。

### Linux：用包管理器安装

以这种方式安装后，Parallax 会随系统其余部分一起更新。

**Ubuntu、Debian、Linux Mint**（Ubuntu 22.04 或 Debian 12 及更高版本）：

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

**Arch Linux**：暂无软件包，请使用 [AppImage](#linux-appimage)。它需要 FUSE 2：

```bash
sudo pacman -S fuse2
```

要更新 AppImage，请从 Releases 页面下载新版本。

APT 和 RPM 软件源使用密钥 `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE`（Parallax Packages）签名。APT 源文件中已包含该密钥；dnf 和 zypper 会在首次安装时显示它，并请你信任它。

### 下载

前往 [Releases 页面](https://github.com/jbirky/parallax-presentations/releases)，下载适用于你平台的安装程序：

| 平台 | 文件 |
|---|---|
| Linux（Debian/Ubuntu） | `parallax_x.x.x_amd64.deb` |
| Linux（Fedora/openSUSE） | `parallax-x.x.x.x86_64.rpm` |
| Linux（AppImage） | `Parallax-x.x.x-x86_64.AppImage` |
| macOS（Apple 芯片） | `Parallax-x.x.x-arm64.dmg` |
| Windows | `Parallax.Setup.x.x.x.exe` |

### Linux .deb

```bash
sudo apt install ./parallax_*.deb
# Then launch from your application menu or run:
parallax
```

软件包名为 `parallax`，因此 `sudo apt remove parallax` 即可卸载。它会取代早期版本安装的 `revealjs-editor` 软件包，并保留你的演示文稿。

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 及更高版本
由于演示文稿可以运行其作者的代码，该应用会在 Chromium 的沙盒中运行每个页面。在 Ubuntu 24.04 及更高版本上，沙盒需要一个 AppArmor 配置文件；.deb 会安装它，而 AppImage 无法安装，因此 AppImage 在这些系统上会在启动时停止。请改为安装 .deb。
:::

### macOS

打开 .dmg，把 Parallax 拖到“应用程序”文件夹。该应用尚未使用 Apple Developer ID 签名，因此首次打开时，macOS 会提示无法检查其是否包含恶意软件。点击 **Done**，然后打开 **System Settings → Privacy & Security**，向下滚动到关于 Parallax 的提示，点击 **Open Anyway**。之后即可正常打开。

该下载适用于搭载 Apple 芯片（M1 及更新）的 Mac。

### Windows

运行安装程序。它尚未使用代码签名证书签名，因此 Windows SmartScreen 可能会提示无法识别该应用：点击 **More info**，然后点击 **Run anyway**。

::: tip
首次启动时，桌面应用会同时打开编辑器窗口和端口 3002 上的本地服务器。你也可以在浏览器中通过 `http://localhost:3002` 访问编辑器。
:::

---

## 方式三：用 Node.js 从源码运行

适合开发者，或任何想要自定义编辑器的人。

### 前提条件

- Node.js 22 和 npm

### 步骤

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### 开发模式（热重载）

```bash
npm run dev
```

在 `http://localhost:5173` 打开编辑器，并启用 Vite HMR。

### 生产模式

```bash
npm run build
npm start
```

在 `http://localhost:3002` 提供构建好的应用，仅限本机访问。要向你的网络开放，请设置 `PARALLAX_HOST=0.0.0.0`，并在 `PARALLAX_ALLOWED_HOSTS` 中填写人们将使用的名称或地址（例如 `localhost,192.168.1.20`）。请注意，任何能访问它的人都可以在其中执行任何操作。

### 数据持久化

演示文稿保存在 `server/data/`，上传的文件保存在 `server/uploads/`。

::: warning
从源码运行时，请务必备份 `server/data/` 和 `server/uploads/`。两者都不受 git 跟踪。
:::
