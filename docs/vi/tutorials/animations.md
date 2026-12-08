---
source: 64c951c08098
---

# Hiệu ứng động và phân đoạn

## Hiệu ứng xuất hiện

Cho các thành phần xuất hiện kèm hiệu ứng khi một trang chiếu được mở.

1. Chọn một thành phần.
2. Trong bảng thuộc tính bên phải, mở thẻ **Hiệu ứng** và tìm mục **Hiệu ứng xuất hiện, khi trang chiếu mở ra**.
3. Chọn một mẫu có sẵn:

| Hiệu ứng | Mô tả |
|-----------|-------------|
| Hiện dần | Hiện dần đơn giản theo độ mờ |
| Hiện dần lên/xuống/trái/phải | Hiện dần kèm trượt theo hướng |
| Phóng to / Thu nhỏ | Co giãn từ kích thước nhỏ hơn/lớn hơn |
| Trượt lên/xuống/trái/phải | Trượt hẳn vào từ ngoài màn hình |
| Lật X / Lật Y | Lật xoay 3D |

4. Đặt **Thời lượng** (ms) và **Độ trễ** (ms).

### Ví dụ kết quả

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/animations.html" style="width:100%;height:200px;border:none"></iframe>
</div>

## Dòng thời gian hiệu ứng

Để kiểm soát chi tiết thứ tự hiệu ứng:

1. Chọn **Xem › Dòng thời gian hiệu ứng**.
2. Một bảng dòng thời gian mở ra ở phía dưới, hiển thị tất cả các thành phần có hiệu ứng.
3. Kéo các thành phần để sắp xếp lại thứ tự.
4. Điều chỉnh độ trễ để các thành phần xuất hiện lần lượt.

## Phân đoạn

Phân đoạn cho phép bạn hiện từng thành phần một trong cùng một trang chiếu (chuyển tiếp bằng phím mũi tên hoặc nhấp chuột).

1. Chọn một thành phần.
2. Trong thẻ **Hiệu ứng** của bảng thuộc tính, đánh dấu **Xuất hiện khi nhấp** (một fragment của reveal.js).
3. Chọn hiệu ứng phân đoạn: fade-in, fade-up, highlight, v.v.
4. Đặt **chỉ số phân đoạn** để điều khiển thứ tự hiện (số nhỏ hơn hiện trước).

Ở chế độ trình chiếu, mỗi lần nhấp hoặc nhấn phím mũi tên sẽ hiện phân đoạn tiếp theo trước khi chuyển sang trang chiếu kế tiếp.

::: tip
Kết hợp phân đoạn với hiệu ứng xuất hiện để đạt hiệu quả tối đa: phân đoạn quyết định *khi nào* thành phần xuất hiện, còn hiệu ứng xuất hiện quyết định thành phần xuất hiện *như thế nào*.
:::
