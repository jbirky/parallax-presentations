---
source: c458b0c9a219
---

# Trình chỉnh sửa sơ đồ

Trình chỉnh sửa sơ đồ giúp bạn tạo lưu đồ, sơ đồ hệ thống và các hình minh họa dạng giản đồ khác ngay trong Parallax mà không cần công cụ bên ngoài.

## Mở trình chỉnh sửa sơ đồ

1. Mở **Sơ đồ** trên thanh công cụ (hoặc **Chèn › Sơ đồ** trên thanh menu).
2. Chọn **Sơ đồ cơ bản**.

Cũng trong menu này có các công cụ sơ đồ khác:

- **Sơ đồ TikZ**, cho các sơ đồ mà bạn cũng muốn có dưới dạng mã TikZ
- **Giản đồ Feynman** (xem [Giản đồ Feynman](/tutorials/feynman-diagrams))
- **Sơ đồ mạch điện** (xem [Sơ đồ mạch điện](/tutorials/circuit-diagrams))
- **Sơ đồ logic** (xem [Sơ đồ logic](/tutorials/logic-diagrams))
- **Sơ đồ lực** (xem [Sơ đồ lực](/tutorials/free-body-diagrams))
- **Biểu đồ Venn**, tô các vùng ứng với một biểu thức tập hợp (xem [Biểu đồ Venn](/tutorials/venn-diagrams))
- **Giản đồ thời gian**, dạng sóng và trường thanh ghi do WaveDrom vẽ (xem [Giản đồ thời gian](/tutorials/timing-diagrams))
- **Sơ đồ tia sáng**, thấu kính, gương, lăng kính và thủy tinh, với mọi tia sáng được dựng và ảnh được xác định (xem [Sơ đồ tia sáng](/tutorials/ray-diagrams))
- **Mạng nơ-ron**, các lớp được viết dưới dạng văn bản và vẽ thành khối, tensor, nơ-ron hoặc bảng, với mọi kích thước và tham số được tính sẵn, và có thể nhấp để phóng to đến từng đơn vị (xem [Mạng nơ-ron](/tutorials/neural-networks))
- **Biểu đồ cột**, **Biểu đồ đường**, **Biểu đồ thác nước** và **Biểu đồ tròn**, giá trị của các hạng mục được nhập hoặc dán từ bảng tính (xem [Biểu đồ](/tutorials/charts))
- **Biểu đồ Gantt**, các công việc trên dòng thời gian với mốc và phụ thuộc, theo cú pháp gantt của Mermaid (xem [Biểu đồ Gantt](/tutorials/gantt-charts))
- **Ký hiệu âm nhạc**, khuông nhạc và nốt nhạc viết bằng ký hiệu ABC, dựng dần từng ô nhịp và có thể phát (xem [Ký hiệu âm nhạc](/tutorials/music-notation))
- **Hình học**, các phép dựng hình bằng thước và compa với các điểm có thể kéo (xem [Dựng hình hình học](/tutorials/geometry-constructions))
- **Phân tử**, cấu trúc 3D có thể xoay trong khi trình chiếu (xem [Phân tử](/tutorials/molecules))
- **Bảng tuần hoàn**, hiển thị thông tin và electron của từng nguyên tố khi bạn trỏ vào (xem [Bảng tuần hoàn](/tutorials/periodic-table))
- **Hàm điều hòa cầu**, vẽ dưới dạng thùy, mặt cầu tô màu, hình dao động, bản đồ bầu trời hoặc bảng, có thể xoay trong khi trình chiếu (xem [Hàm điều hòa cầu](/tutorials/spherical-harmonics))

Trình chỉnh sửa sơ đồ mở ra dưới dạng hộp thoại toàn màn hình với khung vẽ nền tối và bảng công cụ ở bên trái.

## Thêm hình

1. Nhấp vào một công cụ hình trong bảng bên trái: **Hình chữ nhật**, **Hình chữ nhật bo góc**, **Hình tròn** hoặc **Hình thoi**.
2. Nhấp vào bất kỳ vị trí nào trên khung vẽ để đặt hình.
3. Sau khi đặt hình, công cụ tự động chuyển về **Chọn / Di chuyển**.

## Thêm nhãn văn bản

- **Nhấp đúp** vào một hình để nhập nhãn ngay trên khung vẽ.
- Hoặc chọn một hình rồi nhập vào trường **Nhãn** trong bảng bên trái.

Nhấn Enter hoặc nhấp ra ngoài để xác nhận.

## Nối các hình bằng mũi tên

1. Nhấp vào công cụ **Mũi tên** trong bảng bên trái.
2. Nhấp vào hình **nguồn** (hình được tô sáng màu trắng).
3. Nhấp vào hình **đích**.

Một mũi tên được vẽ giữa hai hình. Mũi tên tự động nối với cạnh gần nhất của mỗi hình và cập nhật khi các hình được di chuyển.

## Định kiểu hình

Trước khi đặt hình, hãy chọn màu trong mục **Kiểu**:

- **Tô**: màu nền của hình (nhấp vào nút gạch chéo để không tô)
- **Viền**: màu đường viền của hình

Để đổi kiểu cho một hình đã có, hãy chọn hình đó rồi nhấp **Áp dụng màu** trong mục Đã chọn.

## Di chuyển và chỉnh sửa hình

- Nhấp vào một hình để chọn (tô sáng màu trắng)
- Kéo để di chuyển
- Nhấp đúp để sửa nhãn
- Nhấp **Xóa** trong bảng bên trái để xóa hình

## Chèn sơ đồ

Nhấp **Chèn sơ đồ** ở góc trên bên phải. Sơ đồ được chèn vào trang chiếu hiện tại dưới dạng phần tử SVG. Bạn có thể thay đổi kích thước và vị trí của sơ đồ như mọi phần tử khác.

::: tip
SVG được xuất có nền trong suốt nên phù hợp với mọi màu nền trang chiếu. Màu của các hình được giữ nguyên đúng như bạn đã đặt.
:::

## Ví dụ sử dụng

- Sơ đồ kiến trúc phần mềm
- Lưu đồ quy trình
- Cây quyết định
- Sơ đồ cấu trúc mạng
- Bản đồ khái niệm
