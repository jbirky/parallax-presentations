---
source: b7dcd62db6c5
---

# Biểu đồ cột, đường, thác nước và tròn

Vẽ biểu đồ cho vài con số mà không cần rời khỏi trang chiếu: nhập một bảng nhỏ hoặc dán các ô từ bảng tính, Parallax sẽ vẽ thành biểu đồ cột, đường, thác nước hoặc tròn. Mỗi loại có công cụ riêng trong **Biểu đồ** trên thanh công cụ, và tất cả đều dùng cùng một kiểu bảng. Khi trình chiếu, biểu đồ có thể hiện dần từng danh mục, từng điểm, từng lát hoặc từng chuỗi.

Với các con số theo trục x (số đo, các hàng của một tập dữ liệu, một hàm số), hãy dùng [đồ thị](./graphs.md).

## Biểu đồ cột

1. Mở **Biểu đồ** trên thanh công cụ và nhấp **Biểu đồ cột**.
2. Trình chỉnh sửa mở ra với một ví dụ: số giờ sử dụng kính thiên văn theo từng thiết bị qua bốn học kỳ. Sửa bảng ở bên trái, hoặc chọn ví dụ khác trong **Bắt đầu từ…**: các cột nhóm từ một khảo sát, câu trả lời của một khảo sát dưới dạng thanh 100%, hoặc một chuỗi dưới dạng cột.
3. Nhấp **Chèn**.

Biểu đồ được vẽ lại ngay khi bạn nhập. Nếu không đọc được bảng, ô bên dưới sẽ cho biết lý do. Để thay đổi sau này, nhấp đúp vào biểu đồ hoặc chọn biểu đồ rồi nhấp **Sửa biểu đồ cột…** trong bảng bên phải.

### Bảng

Hàng đầu tiên là tiêu đề: tên cho các danh mục, sau đó là tên của từng chuỗi. Mỗi hàng tiếp theo là một danh mục: tên của danh mục, sau đó là các giá trị.

```
title Cost per user, per month
format $0.00
colors #2B5CFF, #8DB0FF, #EE2B2B
Plan, Servers and database, File storage, Card fees, Note
Free, 0.075, 0.005, 0, no revenue
"Pro, monthly", 0.08, 0.02, 0.65, of $10 · 92% margin
"Pro, yearly", 0.08, 0.02, 0.31, of $8 · 95% margin
Team seat, 0.08, 0.03, 0.53, of $12 · 95% margin
```

- Phân tách các ô bằng dấu phẩy hoặc dấu tab (các ô sao chép từ bảng tính sẽ có sẵn dấu tab). Đặt tên có chứa dấu phẩy trong dấu ngoặc kép.
- Có thể viết số theo cách thông thường: `$1,200`, `45%`, `−3`. Ô trống được tính là 0.
- Cột có tên **Note**, hoặc bất kỳ cột nào chứa chữ, sẽ là một dòng văn bản dưới tổng của mỗi danh mục, hiển thị bằng màu nhấn.

Các dòng phía trên hàng tiêu đề thiết lập những phần còn lại:

| Dòng | Tác dụng |
| --- | --- |
| `title Text` | Tiêu đề phía trên biểu đồ. |
| `format $0.00` | Cách hiển thị số: phần đứng trước số, số chữ số thập phân, phần đứng sau (`0%`, `0.0 kg`, `$#,##0` có phân tách hàng nghìn). Nếu không có dòng này, giá trị sẽ hiển thị số chữ số thập phân như trong bảng, tối đa hai chữ số. |
| `colors #2B5CFF, #EE2B2B` | Màu của các chuỗi, theo thứ tự. Các màu còn lại lấy từ bảng màu của biểu đồ. |
| `max 1` | Điểm kết thúc tối thiểu của trục giá trị, để nhiều biểu đồ có thể dùng chung thang đo. |

### Giao diện

Trong bảng bên phải:

- **Màu sắc**: cho trang chiếu nền tối hoặc nền sáng.
- **Thanh**: **Ngang** (mỗi thanh một hàng, tên ở bên trái, như ví dụ trên) hoặc **Dọc** (dạng cột). Khi có nhiều chuỗi, **Xếp chồng** đặt chúng nối tiếp nhau, **Cạnh nhau** cho mỗi chuỗi một thanh riêng, còn **100%** làm mọi thanh dài bằng nhau, các phần thể hiện tỷ lệ trong thanh (tỷ lệ được ghi bên trong mỗi phần nếu vừa).
- **Tổng ở cuối, kèm ghi chú**: tổng của mỗi chồng và ghi chú của nó (với kiểu cạnh nhau: giá trị của mỗi thanh).
- **Chú thích các chuỗi**, ở phía trên.

Giá trị âm hướng về phía ngược lại so với số 0.

## Biểu đồ đường

1. Mở **Biểu đồ** trên thanh công cụ và nhấp **Biểu đồ đường**.
2. Trình chỉnh sửa mở ra với số bài báo mỗi năm trong ba lĩnh vực, mỗi đường có nhãn ở điểm cuối. **Bắt đầu từ…** còn có một đường được tô bóng với giá trị tại mỗi điểm.
3. Nhấp **Chèn**.

Bảng giống như của biểu đồ cột: các danh mục (năm, tháng, điều kiện) nằm ở cột đầu tiên, và mỗi đường một cột. Các danh mục được đặt cách đều theo thứ tự trong bảng. Để trống một ô để tạo khoảng ngắt trên đường đó. Trục giá trị bắt đầu từ 0, trừ khi tất cả giá trị đều nằm cao hơn hẳn.

Trong bảng bên phải, **Đường** hiển thị giá trị cuối cùng của mỗi đường ở điểm cuối (kèm tên đường nếu có nhiều đường), giá trị của mọi điểm, hoặc không hiển thị gì. **Tô bóng dưới các đường** tô màu phía dưới mỗi đường. **Chú thích các đường** sẽ hiển thị tên các đường ở phía trên thay vào đó.

## Biểu đồ thác nước

1. Mở **Biểu đồ** trên thanh công cụ và nhấp **Biểu đồ thác nước**.
2. Trình chỉnh sửa mở ra với khoản chi tiêu trong năm đầu tiên của một khoản tài trợ. **Bắt đầu từ…** còn có số liệu thay đổi từ năm này sang năm sau, dưới dạng thanh ngang.
3. Nhấp **Chèn**.

Hàng đầu tiên là điểm bắt đầu, được vẽ như một tổng tính từ 0. Mỗi hàng tiếp theo là một thay đổi: dương thì đi lên, âm thì đi xuống, mỗi thanh bắt đầu tại nơi thanh trước kết thúc, nối với nhau bằng đường nét đứt. Viết `=` làm giá trị của một hàng để hiển thị tổng tính đến đó.

```
title A grant's first year
format $#,##0
Item, Amount
Award, 500000
Salaries, -310000
Equipment, -60000
Travel, -25000
Left, =
```

Phần tăng có màu xanh lá, phần giảm màu đỏ và tổng màu xanh lam; dòng `colors` đặt các màu này theo đúng thứ tự đó. Trong bảng bên phải, chọn thanh **Dọc** (dạng cột, mặc định) hoặc **Ngang**, ghi mức thay đổi hoặc tổng bên cạnh mỗi thanh (kèm ghi chú), và chú thích cho các màu.

## Biểu đồ tròn

1. Mở **Biểu đồ** trên thanh công cụ và nhấp **Biểu đồ tròn**.
2. Trình chỉnh sửa mở ra với ngân sách của một khoản tài trợ. Sửa bảng, hoặc chọn **Bánh vòng, kèm tổng** trong **Bắt đầu từ…**.
3. Nhấp **Chèn**.

Bảng giống như của biểu đồ cột, mỗi hàng là một lát:

```
title Where the grant goes
format $#,##0
Category, Amount
Salaries, 412000
Equipment, 96000
Travel, 38000
```

Biểu đồ tròn vẽ cột số đầu tiên; các giá trị bằng 0 hoặc nhỏ hơn sẽ bị bỏ qua. Các lát bắt đầu từ phía trên và đi theo chiều kim đồng hồ, theo thứ tự trong bảng.

Trong bảng bên phải, **Lát** hiển thị phần trăm hoặc giá trị của mỗi lát bên trong lát đó (nếu lát đủ rộng), hoặc không hiển thị gì. **Dạng bánh vòng** khoét phần giữa và ghi tổng ở đó. **Chú thích** liệt kê các lát bên cạnh biểu đồ, kèm giá trị và tỷ lệ của từng lát.

## Bước

Trong **Bước**, chọn cách biểu đồ hiện dần khi bạn trình chiếu:

- **Theo danh mục** (biểu đồ cột): các thanh của mỗi danh mục mọc lên sau mỗi lần nhấp, kèm tổng.
- **Theo chuỗi** (biểu đồ cột có nhiều chuỗi): các thanh của mỗi chuỗi mọc lên sau mỗi lần nhấp, cùng với mục của chuỗi đó trong chú thích. Các tổng xuất hiện cùng chuỗi cuối cùng.
- **Từng điểm** (biểu đồ đường): các đường được vẽ tới danh mục tiếp theo sau mỗi lần nhấp. **Theo đường** vẽ cả một đường sau mỗi lần nhấp.
- **Theo thanh** (biểu đồ thác nước): mỗi thanh mọc lên sau mỗi lần nhấp, kèm nhãn.
- **Theo lát** (biểu đồ tròn): mỗi lát mở ra sau mỗi lần nhấp, kèm dòng của nó trong chú thích.

**Làm mờ các bước trước** làm mờ những gì đã xuất hiện trước đó. **Xem trước hiệu ứng** ở phía trên chạy qua từng bước giống như khi trình chiếu trang. Chọn biểu đồ để đặt bước của trang chiếu mà bước đầu tiên của biểu đồ xuất hiện, trong bảng bên phải.

## Sao chép

**Sao chép** trong trình chỉnh sửa cho bạn bảng dưới dạng CSV, để dùng trong bảng tính, hoặc biểu đồ dưới dạng ảnh SVG. Trong tệp PDF hoặc PowerPoint, biểu đồ là một ảnh, hiển thị đúng như ở bước của mỗi trang.
