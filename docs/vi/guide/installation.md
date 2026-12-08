---
source: a1524ba1be90
---

# Cài đặt và tự lưu trữ

Bạn có thể chạy Parallax qua Docker, dưới dạng ứng dụng máy tính hoặc trực tiếp từ mã nguồn bằng Node.js.

## Cách 1: Docker (khuyên dùng)

Docker là cách dễ nhất để chạy Parallax như một máy chủ hoạt động liên tục.

### Yêu cầu

- Đã cài [Docker](https://docs.docker.com/get-docker/) và Docker Compose

### Các bước

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
docker compose up -d
```

Sau đó mở **http://localhost:3002** trong trình duyệt.

Chỉ máy tính này mới mở được trình soạn thảo, vì bản tự lưu trữ không có đăng nhập: bất kỳ ai truy cập được đều có thể đọc và sửa mọi bài trình chiếu, cũng như dùng các tài khoản GitHub và Zotero mà bạn đã kết nối. Nếu vẫn muốn mở cho mạng của bạn, hãy sửa trong `docker-compose.yml`:

1. Đổi `"127.0.0.1:3002:3002"` thành `"3002:3002"`.
2. Bỏ chú thích các dòng `environment` bên dưới, rồi liệt kê trong `PARALLAX_ALLOWED_HOSTS` các tên hoặc địa chỉ mà mọi người sẽ gõ để truy cập (ví dụ `localhost,192.168.1.20`). Máy chủ sẽ từ chối mọi tên khác, nhờ đó các trang web khác không thể truy cập nó thông qua trình duyệt của bạn.

### Các lệnh Docker hữu ích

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

### Lưu trữ dữ liệu

| Đường dẫn trong container | Volume Docker | Nội dung lưu trữ |
|---|---|---|
| `/app/server/data` | `parallax-selfhosted-data` | Bài trình chiếu, mẫu, lịch sử phiên bản và cài đặt |
| `/app/server/uploads` | `parallax-selfhosted-uploads` | Hình ảnh, video và các tệp khác đã tải lên |

Các volume vẫn được giữ lại khi bạn dừng hoặc dựng lại container, kể cả với `docker compose down`, nhưng `docker compose down -v` sẽ xóa chúng.

---

## Cách 2: Ứng dụng máy tính (Electron)

Ứng dụng máy tính gói trình soạn thảo và máy chủ thành một ứng dụng độc lập, không cần Docker hay Node.js.

### Linux: cài bằng trình quản lý gói

Khi cài theo cách này, Parallax sẽ được cập nhật cùng với phần còn lại của hệ thống.

**Ubuntu, Debian, Linux Mint** (Ubuntu 22.04 hoặc Debian 12 trở lên):

```bash
sudo curl -fsSLo /etc/apt/sources.list.d/parallax.sources https://pkg.parallax-presentations.com/apt/parallax.sources
sudo apt update
sudo apt install parallax
```

**Fedora, RHEL:**

```bash
sudo curl -fsSLo /etc/yum.repos.d/parallax.repo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo dnf install parallax
```

**openSUSE:**

```bash
sudo zypper addrepo https://pkg.parallax-presentations.com/rpm/parallax.repo
sudo zypper install parallax
```

**Arch Linux:** hiện chưa có gói, vì vậy hãy dùng [AppImage](#linux-appimage). AppImage cần FUSE 2:

```bash
sudo pacman -S fuse2
```

Để cập nhật AppImage, hãy tải bản mới từ trang Releases.

Các kho APT và RPM được ký bằng khóa `DB2A DD58 7A04 3936 5354 2FDE 33AC 80B1 6F45 03EE` (Parallax Packages). Tệp nguồn APT đã chứa sẵn khóa này; dnf và zypper sẽ hiển thị khóa ở lần cài đầu tiên và hỏi bạn có tin cậy nó không.

### Tải xuống

Truy cập [trang Releases](https://github.com/jbirky/parallax-presentations/releases) và tải bộ cài cho nền tảng của bạn:

| Nền tảng | Tệp |
|---|---|
| Linux (Debian/Ubuntu) | `parallax_x.x.x_amd64.deb` |
| Linux (Fedora/openSUSE) | `parallax-x.x.x.x86_64.rpm` |
| Linux (AppImage) | `Parallax-x.x.x-x86_64.AppImage` |
| macOS (Apple silicon) | `Parallax-x.x.x-arm64.dmg` |
| Windows | `Parallax.Setup.x.x.x.exe` |

### Linux .deb

```bash
sudo apt install ./parallax_*.deb
# Then launch from your application menu or run:
parallax
```

Gói có tên là `parallax`, vì vậy `sudo apt remove parallax` sẽ gỡ cài đặt nó. Gói này thay thế gói `revealjs-editor` mà các phiên bản trước đã cài, và giữ nguyên các bài trình chiếu của bạn.

### Linux AppImage

```bash
chmod +x Parallax-*.AppImage
./Parallax-*.AppImage
```

::: warning Ubuntu 24.04 trở lên
Ứng dụng chạy mọi trang trong sandbox của Chromium, vì một bài trình chiếu có thể chạy mã của tác giả. Trên Ubuntu 24.04 trở lên, sandbox cần một hồ sơ AppArmor; gói .deb sẽ cài hồ sơ này còn AppImage thì không, nên trên các phiên bản đó AppImage sẽ dừng ngay khi khởi động. Hãy cài gói .deb thay thế.
:::

### macOS

Mở tệp .dmg và kéo Parallax vào Applications. Ứng dụng hiện chưa được ký bằng Apple Developer ID, nên lần đầu mở, macOS sẽ báo không thể kiểm tra phần mềm độc hại. Nhấn **Xong**, sau đó mở **Cài đặt hệ thống → Quyền riêng tư & Bảo mật**, cuộn xuống thông báo về Parallax và nhấn **Vẫn mở**. Từ đó trở đi, ứng dụng sẽ mở bình thường.

Bản tải xuống dành cho máy Mac dùng Apple silicon (M1 trở lên).

### Windows

Chạy bộ cài. Bộ cài hiện chưa được ký bằng chứng chỉ ký mã, nên Windows SmartScreen có thể cảnh báo rằng không nhận ra ứng dụng: nhấn **Thông tin khác**, rồi **Vẫn chạy**.

::: tip
Ở lần khởi chạy đầu tiên, ứng dụng máy tính sẽ mở cả cửa sổ trình soạn thảo và một máy chủ cục bộ trên cổng 3002. Bạn cũng có thể truy cập trình soạn thảo từ trình duyệt tại `http://localhost:3002`.
:::

---

## Cách 3: Node.js từ mã nguồn

Dành cho nhà phát triển hoặc bất kỳ ai muốn tùy chỉnh trình soạn thảo.

### Yêu cầu

- Node.js 22 và npm

### Các bước

```bash
git clone https://github.com/jbirky/parallax-presentations.git
cd parallax-presentations
npm install
```

### Chế độ phát triển (tải lại nóng)

```bash
npm run dev
```

Mở trình soạn thảo tại `http://localhost:5173` với Vite HMR.

### Chế độ production

```bash
npm run build
npm start
```

Phục vụ ứng dụng đã dựng tại `http://localhost:3002`, chỉ cho máy tính này. Để mở cho mạng của bạn, hãy đặt `PARALLAX_HOST=0.0.0.0` và đặt `PARALLAX_ALLOWED_HOSTS` thành các tên hoặc địa chỉ mà mọi người sẽ dùng (ví dụ `localhost,192.168.1.20`), lưu ý rằng bất kỳ ai truy cập được đều có thể làm mọi thứ trong đó.

### Lưu trữ dữ liệu

Bài trình chiếu được lưu vào `server/data/` và tệp tải lên được lưu vào `server/uploads/`.

::: warning
Khi chạy từ mã nguồn, hãy nhớ sao lưu `server/data/` và `server/uploads/`. Cả hai thư mục đều không được git theo dõi.
:::
