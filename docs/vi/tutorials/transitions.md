---
source: 4980981207e9
---

# Hiệu ứng chuyển trang

Điều khiển cách các trang chiếu chuyển đổi trong khi trình chiếu.

## Hiệu ứng chuyển trang có sẵn

Đặt hiệu ứng chuyển trang cho cả bài trình chiếu trong phần cài đặt bài trình chiếu (nút **Settings** ở góc trên bên phải) tại mục **Transition**, và hiệu ứng riêng cho từng trang chiếu trong thẻ **Animate** của bảng thuộc tính (hoặc **Slide › Transition…**):

| Hiệu ứng | Mô tả |
|-----------|-------------|
| None | Chuyển ngay lập tức |
| Fade | Mờ dần chồng giữa các trang chiếu |
| Slide | Các trang chiếu trượt theo chiều ngang |
| Convex | Xoay lồi 3D |
| Concave | Xoay lõm 3D |
| Zoom | Phóng to/thu nhỏ |

Bạn cũng có thể đặt **hiệu ứng chuyển trang riêng cho từng trang chiếu** trong thẻ **Animate** của bảng thuộc tính tại mục **Transition**, thay cho thiết lập mặc định chung.

## Differential Rotation

Một hiệu ứng chuyển trang tùy chỉnh lấy cảm hứng từ vật lý, trong đó các dải ngang lướt qua với tốc độ khác nhau — nhanh ở giữa (xích đạo), chậm ở hai rìa (hai cực) — mô phỏng cách các ngôi sao quay.

1. Đặt hiệu ứng chuyển trang thành **Differential Rotation** (cho toàn bộ hoặc cho từng trang chiếu).
2. Ở chế độ trình chiếu, khi chuyển sang trang chiếu tiếp theo, hiệu ứng trượt cắt sẽ được kích hoạt.

### Cách hoạt động

16 dải ngang phủ kín màn hình, mỗi dải trượt ra ngoài với vận tốc không đổi tỉ lệ với cos²(vĩ độ). Các đường phân cách mảnh mang màu cơ bản kiểu Bauhaus (đỏ, xanh lam, vàng) đánh dấu ranh giới giữa các dải. Hiệu ứng kéo dài khoảng 1,4 giây đối với dải chậm nhất.

### Kết quả mẫu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/dr-transition.html" style="width:100%;height:240px;border:none"></iframe>
</div>

## Tốc độ chuyển trang

Với bất kỳ hiệu ứng chuyển trang nào, bạn có thể đặt tốc độ trong thẻ **Animate** của bảng thuộc tính:

- **Fast** — chuyển trang nhanh, phù hợp với nhịp trình bày khẩn trương
- **Default** — tốc độ tiêu chuẩn
- **Slow** — chuyển trang chậm rãi, tạo ấn tượng mạnh

## Auto-animate

Để tạo hiệu ứng biến hình giữa các trang chiếu:

1. Trong thẻ **Animate** của bảng thuộc tính, bật **Auto-Animate** cho trang chiếu.
2. Nhân bản trang chiếu và sắp xếp lại các phần tử.
3. Các phần tử có cùng `data-id` (được gán tự động) sẽ biến đổi mượt mà về vị trí, kích thước và kiểu dáng.
