---
source: 669f5967a6f3
---

# Hình dạng và vẽ

Trang này giới thiệu các phần tử hình dạng, biểu tượng, chú thích đánh số, vẽ tự do, bố cục phi hình tượng và lưới mô-đun, cũng như cách di chuyển, sắp xếp và nhóm mọi thứ trên trang chiếu.

## Chèn hình dạng

1. Nhấp **Hình dạng** trên thanh công cụ.
2. Chọn một trong các hình: **Hình chữ nhật**, **Hình chữ nhật bo góc**, **Hình tròn**, **Tam giác**, **Hình thoi**, **Mũi tên**, **Ngôi sao** hoặc **Đường thẳng**.
3. Hình xuất hiện trên trang chiếu. Kéo để đổi vị trí, kéo các tay nắm để đổi kích thước.

## Thuộc tính hình dạng

Chọn một hình để thiết lập trong bảng bên phải:

- **Tô màu**: bộ chọn màu, hoặc "không" để trong suốt
- **Viền**: màu và độ dày đường viền
- **Độ mờ đục**: từ 0 (trong suốt) đến 1 (hoàn toàn mờ đục)
- **Văn bản**: thêm nhãn bên trong hình
- **Bo góc**: bán kính góc cho hình chữ nhật

### Kết quả mẫu

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/shapes.html" style="width:100%;height:140px;border:none"></iframe>
</div>

## Biểu tượng

1. Nhấp **Hình dạng** trên thanh công cụ. Trong mục **Biểu tượng**, nhập vào ô **Tìm biểu tượng...** để thu hẹp danh sách (`arrow`, `star`, `user`).
2. Nhấp vào một biểu tượng để đặt nó lên trang chiếu.

Chọn biểu tượng để đặt **Màu** và **Nét** (độ dày đường) trong bảng bên phải. Biểu tượng được vẽ bằng đường nét nên luôn sắc nét ở mọi kích thước: kéo một góc để đổi kích thước.

## Chú thích

Chú thích là một hình tròn có đánh số, dùng để chỉ vào các phần của hình minh họa ("1", "2", "3") và lần lượt giải thích từng phần.

1. Mở **Chèn** trên thanh công cụ và trong mục **Hình dạng và bố cục**, nhấp **Chú thích**.
2. Mỗi chú thích mới nhận số tiếp theo trên trang chiếu. Kéo nó đến phần hình minh họa mà nó đánh dấu.

Chọn một chú thích để đổi **Số**, **Cỡ chữ**, **Màu chữ** và **Màu** của hình tròn trong bảng bên phải. Để hiện từng chú thích một, hãy gán phân đoạn cho chúng (xem [Hiệu ứng động và phân đoạn](./animations.md)).

## Vẽ tự do

1. Mở **Chèn** trên thanh công cụ và trong mục **Hình dạng và bố cục**, nhấp **Vẽ**.
2. Chọn màu và độ dày nét trên thanh công cụ; thanh công cụ hiển thị thiết lập của bút trong khi bạn vẽ.
3. Vẽ trực tiếp lên trang chiếu.
4. Nhấp **Xong** (hoặc nhấn `Escape`) để dừng vẽ.

Các nét vẽ là phần tử SVG, có thể chọn, di chuyển và xóa như mọi phần tử khác.

## Bố cục phi hình tượng

Lấy cảm hứng từ Bauhaus và De Stijl: đường thẳng, hình tròn và khối sắc độ để bố cục trang chiếu.

1. Mở **Chèn** trên thanh công cụ và trong mục **Hình dạng và bố cục**, mở **Đường và vạch kẻ**.
2. Chọn một đường thẳng, hình tròn hoặc khối sắc độ. Nó sẽ xuất hiện trên trang chiếu.
3. Mỗi phần tử có thể được chọn, di chuyển và chỉnh sửa như mọi hình dạng.

## Lưới mô-đun

Tạo một lưới gồm các hình giống hệt nhau làm khung cấu trúc.

1. Mở **Chèn** trên thanh công cụ và trong mục **Hình dạng và bố cục**, mở **Lưới mô-đun**.
2. Chọn một lưới: 2 × 2 hình vuông, 3 × 2 hoặc 4 × 3 hình chữ nhật, 3 × 3 hình tròn, 4 × 2 thẻ, hoặc dải 6 × 1.
3. Các hình của lưới được đặt lên trang chiếu theo hàng và cột.
4. Đặt nội dung vào từng ô khi cần.

## Di chuyển, đổi kích thước và xoay

Các thao tác này áp dụng cho mọi phần tử, không chỉ hình dạng:

- **Kéo** một phần tử để di chuyển; các phím mũi tên dịch nó 1 px, hoặc 10 px khi giữ `Shift`.
- **Kéo một tay nắm** để đổi kích thước. Giữ `Shift` khi kéo tay nắm ở góc để giữ nguyên tỷ lệ.
- **Kéo tay nắm xoay** để xoay. Giữ `Shift` để xoay theo từng bước 15°.
- Để nhập giá trị chính xác, thẻ **Định dạng** của bảng thuộc tính có vị trí, kích thước và góc xoay trong mục **Sắp xếp**.

## Lớp

Khi các phần tử chồng lên nhau, nhấp chuột phải vào một phần tử, hoặc chọn **Định dạng › Sắp xếp**, để dùng **Đưa lên trên cùng**, **Đưa lên một lớp**, **Đưa xuống một lớp** và **Đưa xuống dưới cùng**.

## Nhóm

Chọn nhiều phần tử (`Shift`-nhấp vào chúng) và nhấn `Ctrl+G` để nhóm lại, giúp chúng di chuyển và đổi kích thước cùng nhau. `Ctrl+Shift+G` sẽ rã nhóm. Cả hai lệnh cũng có trong menu chuột phải và trên thanh công cụ.
