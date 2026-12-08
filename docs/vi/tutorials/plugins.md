---
source: fdb8ac772423
---

# Sử dụng plugin

Plugin bổ sung các phần tử do người khác tạo ra: biểu đồ, mô phỏng, sơ đồ. Mỗi plugin đến từ một kho GitHub công khai, và quản trị viên xem xét từng phiên bản trước khi đưa vào danh sách. Bạn có thể duyệt plugin trong [thư viện plugin](https://parallax-presentations.com/plugins), nơi mỗi plugin chạy trực tiếp trên trang riêng của nó, hoặc ngay trong trình soạn thảo.

## Cài đặt plugin

Trong trình soạn thảo, mở **Chèn** trên thanh công cụ và, trong mục **Plugin**, chọn **Duyệt plugin…** (hoặc **Công cụ › Plugin › Duyệt plugin…**). Trong thẻ **Duyệt**, tìm kiếm hoặc cuộn, rồi chọn **Cài đặt**. Trên trang của một plugin trong thư viện, nút **Cài đặt trong Parallax** cũng làm điều tương tự, và sẽ yêu cầu bạn đăng nhập trước nếu cần.

Các phần tử của plugin đã cài đặt nằm trong mục **Plugin** của menu **Chèn** trên thanh công cụ, ở mọi bài trình chiếu. Việc cài đặt chỉ áp dụng cho tài khoản của bạn; nó không thay đổi menu của người khác.

## Sử dụng phần tử của plugin

Chèn phần tử từ **Chèn › Plugin**, rồi di chuyển và thay đổi kích thước như mọi phần tử khác. Để tương tác với phần tử trên khung vẽ, hãy chọn nó trước: phần tử của plugin chỉ nhận thao tác nhấp và di chuột khi đang được chọn. Hầu hết plugin đặt phần cài đặt bên trong phần tử, chẳng hạn một nút cài đặt ở góc.

Khi phần tử được chọn, bảng thuộc tính sẽ cho biết đó là plugin nào, phiên bản của nó và liên kết đến trang của nó trong thư viện.

Phần tử của plugin trông và hoạt động giống hệt khi bạn trình chiếu, chia sẻ liên kết hoặc xuất. Nó có thể đọc các bộ dữ liệu của bài trình chiếu; xem [Bộ dữ liệu trực tiếp](./live-datasets.md#datasets-in-html-p5-and-plugin-elements).

## Phiên bản và cập nhật

Mỗi phần tử giữ nguyên phiên bản plugin tại thời điểm được chèn, nên phiên bản mới sẽ không bao giờ làm thay đổi bài trình chiếu bạn đã tạo.

Khi có phiên bản mới hơn được đưa vào danh sách, trình soạn thảo sẽ thông báo phía trên khung vẽ, và bảng thuộc tính cũng đề xuất phiên bản đó. **Cập nhật lên** chuyển mọi phần tử của plugin đó trong bài trình chiếu sang phiên bản mới. Cài đặt của các phần tử được giữ nguyên, và **Hoàn tác** sẽ đảo ngược thao tác này. **Để sau** ẩn đề xuất cho đến khi bạn mở lại bài trình chiếu.

Nếu một phiên bản bị rút lại, các phần tử của phiên bản đó sẽ hiển thị "Plugin này không khả dụng", và trình soạn thảo sẽ đề xuất một phiên bản có thể dùng thay thế.

## Gỡ cài đặt

Trong **Duyệt plugin…**, chọn **Đã cài đặt** trên plugin. Plugin sẽ không còn trong **Chèn › Plugin**. Các phần tử của plugin đã có trong bài trình chiếu vẫn hiển thị, với bạn và với mọi người mở những bài trình chiếu đó: bài trình chiếu luôn hiển thị các plugin của nó, dù người xem đã cài đặt chúng hay chưa.

## Plugin có thể truy cập những gì

Plugin chạy trong môi trường hộp cát. Plugin không thể thấy tài khoản của bạn, phần còn lại của bài trình chiếu hay trang xung quanh. Plugin chỉ thấy phần cài đặt của chính phần tử của nó và, khi yêu cầu, các bộ dữ liệu của bài trình chiếu.

Plugin chỉ có thể truy cập các trang web được liệt kê trong mục **Truy cập** trên trang của nó trong thư viện. Hầu hết plugin không truy cập trang web nào, và vẫn hoạt động khi ngoại tuyến cũng như trong bài trình chiếu đã xuất.

## Xuất bản plugin của riêng bạn

Xem [Viết plugin](./writing-plugins.md).
