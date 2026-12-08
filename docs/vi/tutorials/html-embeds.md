---
source: 3eb440adbca5
---

# Nhúng HTML và p5.js

Nhúng nội dung tương tác tùy chỉnh trực tiếp vào trang chiếu: hình trực quan hóa D3, hoạt ảnh canvas, HTML tùy ý hoặc sketch p5.js.

## Nhúng HTML / D3

1. Mở **Chèn** trên thanh công cụ và trong mục **Nhúng**, nhấp **D3** (hoặc **HTML** để có một trang trống).
2. Một trình soạn mã sẽ mở ra với biểu đồ phân tán D3 mẫu.
3. Viết bất kỳ HTML hợp lệ nào. Nội dung được hiển thị bên trong một iframe hộp cát (sandbox).
4. Nhấp **Áp dụng** để chèn. Phần tử được xem trước trực tiếp trên trang chiếu.

HTML được nhúng hoàn toàn độc lập. Nó hoạt động ở chế độ trình chiếu, trong các tệp đã xuất và các liên kết chia sẻ. Có thể tải các script bên ngoài (D3, Three.js, v.v.) qua CDN.

### Kết quả mẫu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/d3-scatter.html" style="width:100%;height:220px;border:none"></iframe>
</div>

### Nội dung có thể chỉnh sửa

Một phần nhúng có thể giữ chữ và số của nó trong một khối JSON thay vì trong script. Khi đó Parallax hiển thị khối này dưới dạng biểu mẫu, nên ai cũng có thể thay đổi văn bản mà không cần đọc mã. Các phần nhúng của mẫu Design review hoạt động theo cách này.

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

Nhấp đúp vào một phần nhúng có khối nội dung, hoặc nhấp **Sửa nội dung…** ở bảng bên phải, để mở biểu mẫu bên cạnh bản xem trước của phần nhúng. Thẻ **Mã** vẫn chứa toàn bộ trang. Biểu mẫu hiển thị:

- mỗi từ hoặc câu dưới dạng ô văn bản, mỗi số dưới dạng ô số, và mỗi giá trị đúng hoặc sai dưới dạng hộp kiểm;
- một danh sách từ hoặc số với mỗi mục trên một dòng;
- một danh sách bản ghi, như `parts` ở trên, dưới dạng bảng: mỗi trường một cột, kèm các nút để thêm, di chuyển và xóa hàng;
- một nhóm trường, `{ … }`, dưới dạng các trường của nó, được thụt lề.

Hai khóa tùy chọn giúp điều chỉnh biểu mẫu. Các khóa bắt đầu bằng `$` không được hiển thị thành trường:

- `"$labels": { "dv": "Δv (km/s)" }` đặt tên cho một trường. Nếu không có nhãn, `altitudeKm` sẽ hiển thị là "Altitude km".
- `"$choices": { "status": ["Open", "In work", "Closed"] }` biến một trường thành menu ở bất cứ nơi nào nó xuất hiện.

Đặt văn bản bằng `textContent`, không dùng `innerHTML`, để ký tự `<` gõ vào biểu mẫu hiển thị đúng như nó là.

### Xây dựng theo từng lần nhấp

Một phần nhúng có thể hiện dần lên khi bạn nhấp qua trang chiếu của nó, giống như các sơ đồ của chính Parallax. Ở bảng bên phải, đặt **Số bước** bằng số lần nhấp cần thiết, và **Bước đầu tiên tại bước của trang chiếu** nếu có những thứ khác trên trang chiếu xuất hiện trước. Script của nó nhận các lần nhấp thông qua `parallax`:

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

- Vẽ trạng thái của từng bước bất kể bước trước đó là gì: khi lùi lại về một trang chiếu, trang chiếu sẽ nhảy thẳng đến bước cuối cùng của nó.
- Bài trình chiếu tải phần nhúng của mọi trang chiếu ngay khi mở, vì vậy hãy bắt đầu hoạt ảnh trong `onShow`, không phải khi trang được tải.
- Trong trình chỉnh sửa, phần nhúng được hiển thị ở bước cuối cùng.
- `parallax.step`, `parallax.steps` và `parallax.shown` cho biết vị trí hiện tại của nó.

## Sketch p5.js

1. Mở **Chèn** trên thanh công cụ và trong mục **Nhúng**, nhấp **p5.js**.
2. Một trình soạn mã sẽ mở ra với thư viện p5.js đã được tải sẵn.
3. Viết sketch p5.js của bạn bằng `setup()` và `draw()`.
4. Nhấp **Áp dụng**. Sketch được hiển thị trực tiếp trên trang chiếu.

### Kết quả mẫu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/p5-stars.html" style="width:100%;height:220px;border:none"></iframe>
</div>

## Mẹo

- Phần nhúng HTML nhận `EMBED_WIDTH` và `EMBED_HEIGHT` dưới dạng biến toàn cục JavaScript. Hãy dùng chúng để định kích thước canvas một cách linh hoạt.
- Nhấn nút **Xem trước trang chiếu** ở bảng bên phải để thử phần nhúng ở chế độ trình chiếu mà không cần đi qua toàn bộ bài trình chiếu.
- Phần nhúng hỗ trợ tương tác chuột ở chế độ trình chiếu: hiệu ứng di chuột, trình xử lý nhấp chuột và cuộn đều hoạt động bên trong iframe.
- Phần nhúng trống thường có nghĩa là script của nó bị lỗi. Bảng điều khiển (console) của trình duyệt sẽ cho biết lý do, và `render_slide` của tác nhân AI sẽ liệt kê các lỗi cùng số dòng, cũng như mọi thư viện không tải được.
- Phần nhúng HTML và sketch p5 có thể đọc các tập dữ liệu của bài trình chiếu bằng `parallax.datasets.query("name")`, cả trong trình chỉnh sửa lẫn khi trình chiếu. Xem [Tập dữ liệu trực tiếp](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).
