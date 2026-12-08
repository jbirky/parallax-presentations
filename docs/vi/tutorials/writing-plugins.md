---
source: 59fa89d5418e
---

# Viết plugin

Plugin là một trang web vẽ một loại phần tử trang chiếu. Parallax hiển thị trang đó trong một khung sandbox, truyền cho nó thiết lập của phần tử và lưu những thiết lập mà nó thay đổi. Bạn lưu plugin trong một repo GitHub công khai; Parallax nhập một phiên bản từ một tag, và quản trị viên sẽ duyệt phiên bản đó trước khi plugin được đưa vào [thư viện](https://parallax-presentations.com/plugins).

Hãy bắt đầu từ [mẫu plugin](https://github.com/jbirky/parallax-plugin-template): chọn **Use this template**, và ở lần push đầu tiên, repo mới sẽ tự đặt tên plugin theo tên repo. Mẫu có sẵn một ví dụ chạy được, một bản build không cần thư viện phụ thuộc, các bài kiểm thử và lệnh `npm run check` để kiểm tra các quy tắc trong trang này. [Exoplanet plot](https://github.com/jbirky/parallax-exoplanets) là một plugin lớn hơn được làm theo cùng cách.

## Repo

Tại tag bạn phát hành, repo chứa:

```
parallax-plugin.json   the manifest
README.md              shown on the plugin's page in the gallery
dist/
  sandbox.html         the element's page
  icon.svg             optional: an .svg or .png
```

Hãy commit các tệp đã build trong `dist/`. Parallax nhập những gì có trong repo tại tag đó, đối chiếu từng tệp với commit, và không bao giờ build hay chạy bất cứ thứ gì trong repo. Mỗi phiên bản có tối đa 40 tệp trong `dist/`, tổng dung lượng 2 MB, mỗi tệp tối đa 1 MB, và không được có liên kết tượng trưng (symbolic link).

## Manifest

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

| Trường | Quy tắc |
| --- | --- |
| `id` | Dạng DNS đảo ngược, chữ thường, ví dụ `io.github.you.orbits`. Các bản trình chiếu tìm plugin theo id, nên id không thể thay đổi sau khi repo của bạn đã dùng nó, và không repo nào khác được dùng lại. Các id bắt đầu bằng `com.parallax.` được dành riêng cho Parallax. |
| `version` | Theo semver, trùng với tag: tag `v1.2.0` hoặc `1.2.0` cần `"version": "1.2.0"` |
| `name`, `description` | Bắt buộc, tối đa lần lượt 60 và 300 ký tự |
| `license` | Bắt buộc: một mã SPDX, ví dụ `MIT` |
| `sandbox` | Bắt buộc: trang của phần tử, một tệp `.html` trong `dist/` |
| `icon` | Không bắt buộc: một tệp `.svg` hoặc `.png` trong `dist/`, hiển thị trong thư viện |
| `homepage`, `author` | Không bắt buộc; liên kết phải dùng `https` |
| `categories` | Không bắt buộc, tối đa 3 mục trong số: math, physics, chemistry, biology, astronomy, data, computer science, teaching, other |
| `keywords` | Không bắt buộc, tối đa 10 từ khóa, mỗi từ khóa tối đa 30 ký tự; chức năng tìm kiếm của thư viện sẽ dùng chúng |
| `permissions` | Các máy chủ mà trang được phép truy cập, mỗi mục có dạng `network:<host>`, ví dụ `network:cdn.jsdelivr.net` hoặc `network:*.example.org`. Tối đa 20 mục. |
| `contributes.elementTypes` | Từ 1 đến 10 loại phần tử. `type` gồm chữ thường, chữ số và dấu gạch ngang, tối đa 40 ký tự, và không được trùng với loại mà plugin khác đã dùng. `label` là bắt buộc, tối đa 60 ký tự. `defaultSize` từ 20 đến 4.000 pixel mỗi chiều. `defaultData`, tối đa 64 KB, là thiết lập ban đầu của một phần tử mới. |

Plugin cộng đồng không được có `main`, tức một script chạy ngay bên trong trình soạn thảo, cũng như các phần đóng góp cần đến nó (`toolbarItems`, `propertyPanels`, `exportHooks`, `dataProcessors`). Lần nhập nào chứa chúng sẽ bị từ chối, kèm theo quy tắc bị vi phạm.

## Trang của phần tử

`sandbox.html` là một trang độc lập. Parallax ghi trực tiếp trang này vào khung, nên liên kết đến các tệp khác trong `dist/` sẽ không dẫn đến đâu cả. Hãy đặt script, style và dữ liệu ngay trong trang, hoặc tải thư viện từ một máy chủ có trong danh sách `permissions`.

Khung có kích thước bằng phần tử, vì vậy hãy đặt kích thước trang theo `window.innerWidth` và `window.innerHeight`, và vẽ lại khi có sự kiện `resize`. Để nền trang trong suốt nếu muốn trang chiếu hiện ra phía sau, hoặc cung cấp một thiết lập cho nền.

Trong trình soạn thảo, phần tử chỉ nhận thao tác nhấp và di chuột khi đang được chọn. Khi bản trình chiếu được trình chiếu, phần tử luôn nhận các thao tác này.

## Giao tiếp với Parallax

Parallax đặt `window.parallax` vào trang trước khi các script của trang chạy.

| Lệnh | Chức năng |
| --- | --- |
| `parallax.data` | Thiết lập của phần tử: một bản sao, khởi đầu từ `defaultData` |
| `parallax.onDataChanged(fn)` | Gọi `fn` với thiết lập mỗi khi chúng thay đổi: khi trình soạn thảo gửi lần đầu, sau khi **Hoàn tác**, hoặc khi người cùng chỉnh sửa với bạn thay đổi chúng |
| `parallax.updateData(patch)` | Gộp `patch` vào thiết lập. Trong trình soạn thảo, thay đổi được lưu và có thể hoàn tác. Khi trình chiếu, thay đổi chỉ có hiệu lực trong buổi trình bày. |
| `parallax.width`, `parallax.height`, `parallax.onResize(fn)` | Kích thước của phần tử |
| `parallax.datasets` | Các tập dữ liệu của bản trình chiếu: `list()`, `schema(name)`, `query(name, { columns, limit, offset })` và `load(name)`, như mô tả trong [Tập dữ liệu trực tiếp](./live-datasets.md#datasets-in-html-p5-and-plugin-elements) |
| `parallax.fetch(url, options)` | `fetch`, dành cho các máy chủ có trong danh sách `permissions` |
| `parallax.reportError(message)` | Ghi thông báo vào bảng điều khiển của trình soạn thảo |

Trong trình soạn thảo, `parallax.data` trống cho đến khi trình soạn thảo gửi thiết lập, ngay sau khi trang tải xong. Hãy vẽ từ dữ liệu này, và vẽ lại mỗi khi nó thay đổi:

```js
function draw(settings) {
  // …
}
draw(parallax.data)
parallax.onDataChanged(draw)
```

Một bản trình chiếu khi trình chiếu chỉ mang theo những tập dữ liệu mà các phần tử của nó nêu tên. Tên tập dữ liệu trong thiết lập của phần tử cũng được tính, nên hãy giữ tên mà người dùng đã chọn trong dữ liệu của phần tử, vì `parallax.datasets.query` cần đến tên đó.

## Phạm vi truy cập của trang

Trang chạy trong một sandbox có origin riêng. Trang không thể đọc cookie hay phần còn lại của Parallax, và `localStorage` sẽ báo lỗi, nên hãy lưu mọi thứ cần giữ lại trong thiết lập của phần tử.

Trang chỉ có thể tải và fetch từ các máy chủ có trong danh sách `permissions`, qua `https`. Script và style nội tuyến, địa chỉ `data:` và `blob:` đều hoạt động; mọi thứ khác đều bị chặn, kể cả hình ảnh và phông chữ từ trang web khác. Plugin không khai báo máy chủ nào sẽ hoạt động được khi ngoại tuyến và trong bản trình chiếu đã xuất.

## Chạy thử

Mở riêng `dist/sandbox.html` trong trình duyệt. Khi đó không có `window.parallax`, nên hãy dùng giá trị mặc định của bạn khi thiếu nó, như Exoplanet plot đã làm. Hãy kiểm thử những gì có thể dưới dạng hàm thuần; các bài kiểm thử của Exoplanet plot còn đối chiếu `dist/` với mã nguồn và kiểm tra manifest theo các quy tắc này.

## Phát hành

1. Gắn tag phiên bản cho commit, ví dụ `v1.0.0`, rồi push tag.
2. Trong trình soạn thảo, mở **Plugin › Duyệt plugin… › Xuất bản**. Dán địa chỉ repo, chọn **Tra cứu**, chọn tag rồi chọn **Nhập**. Nếu plugin vi phạm quy tắc, lần nhập sẽ bị từ chối và từng quy tắc bị vi phạm sẽ được liệt kê.
3. Quản trị viên duyệt phiên bản. Họ xem commit, các máy chủ mà plugin có thể truy cập, các tệp, những thay đổi so với phiên bản được duyệt gần nhất, và plugin chạy với thiết lập mặc định. Mục **Các lần nhập của bạn**, trong **Xuất bản**, hiển thị trạng thái và mọi ghi chú họ để lại.

Sau khi một phiên bản được duyệt, plugin sẽ xuất hiện trong thư viện và trong mục **Duyệt**.

## Phiên bản mới

Đổi phiên bản trong `parallax-plugin.json`, build, commit, gắn tag và push tag. Mỗi đêm, Parallax tìm các tag phiên bản mới trong repo của các plugin đã được liệt kê và nhập chúng để duyệt; nếu muốn được duyệt sớm hơn, hãy tự nhập phiên bản đó trong **Xuất bản**.

Các bản trình chiếu giữ nguyên phiên bản đã dùng khi chèn phần tử. Khi một phiên bản mới hơn được duyệt, trình soạn thảo sẽ đề xuất phiên bản đó cho người mở bản trình chiếu có dùng plugin, vì vậy hãy đảm bảo phiên bản sau đọc được thiết lập của phiên bản trước: thêm thiết lập mới kèm giá trị mặc định thay vì đổi tên thiết lập cũ.
