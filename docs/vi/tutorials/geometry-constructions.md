---
source: 35cf438487b9
---

# Dựng hình hình học

Tạo một phép dựng hình bằng thước và compa từ các điểm, đường thẳng và đường tròn, mỗi đối tượng được tạo từ những đối tượng có trước. Khi bạn kéo một điểm, mọi thứ được tạo từ điểm đó sẽ di chuyển theo, nên định lý vẫn đúng khi hình thay đổi. Khi trình chiếu, phép dựng có thể tự vẽ dần từng dòng một, mỗi dòng kèm một chú thích, và người xem một bản trình chiếu được chia sẻ cũng có thể kéo các điểm. Mọi phép dựng đều có thể sao chép ra dưới dạng tkz-euclide cho LaTeX.

## Tạo một phép dựng

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Hình học**.
2. Trình soạn thảo mở ra với mệnh đề đầu tiên của Euclid: dựng tam giác đều trên một đoạn thẳng. Bạn có thể sửa hình này hoặc chọn một hình khác trong **Bắt đầu từ…**: đường trung trực dựng bằng compa, đường tròn ngoại tiếp, đường tròn nội tiếp, đường thẳng Euler, định lý Thales, định lý góc nội tiếp, tiếp tuyến kẻ từ một điểm, hoặc một hình trống.
3. Nhấp **Chèn**.

Để sửa sau này, nhấp đúp vào hình, hoặc chọn hình rồi nhấp **Chỉnh sửa hình học…** trong bảng bên phải.

## Vẽ bằng các công cụ

Chọn một công cụ ở bên trái, rồi nhấp lên hình. Mỗi công cụ nhận lần lượt các lần nhấp, và dòng ở trên cùng cho biết bạn cần nhấp vào đâu tiếp theo. Vị trí bạn nhấp quyết định điểm được dùng:

- Nhấp vào một điểm: dùng chính điểm đó.
- Nhấp vào chỗ hai đường thẳng hoặc đường tròn cắt nhau: tạo giao điểm của chúng.
- Nhấp vào một đường thẳng hoặc đường tròn: tạo một điểm luôn nằm trên đường đó.
- Nhấp vào chỗ khác: tạo một điểm tự do.

Trong khi công cụ chờ lần nhấp cuối, một bản xem trước mờ sẽ di chuyển theo con trỏ. Nhấn **Esc** để bắt đầu lại công cụ.

| Công cụ | Nhấp vào |
|---|---|
| **Di chuyển** | Kéo một điểm. Điểm màu xanh dương là điểm tự do; điểm màu xanh lá trượt dọc theo đường thẳng hoặc đường tròn chứa nó. Kéo vùng trống để di chuyển khung nhìn và cuộn để thu phóng. |
| **Điểm** | Vị trí bất kỳ |
| **Giao điểm** | Hai đường thẳng hoặc đường tròn, lần nhấp thứ hai gần giao điểm bạn muốn |
| **Trung điểm** | Hai điểm |
| **Đoạn thẳng**, **Đường thẳng**, **Tia** | Hai điểm (với tia, nhấp điểm gốc trước) |
| **Đường vuông góc**, **Đường song song** | Một đường thẳng, rồi điểm mà đường mới đi qua |
| **Đường trung trực** | Hai điểm |
| **Đường phân giác**, **Góc** | Một điểm trên cạnh thứ nhất, đỉnh, một điểm trên cạnh thứ hai |
| **Đường tròn** | Tâm, rồi một điểm mà đường tròn đi qua |
| **Đường tròn qua 3 điểm** | Ba điểm |
| **Đa giác** | Các đỉnh, rồi nhấp lại đỉnh đầu tiên |
| **Khoảng cách** | Hai điểm |
| **Xóa** | Đối tượng cần xóa, cùng mọi thứ được tạo từ nó |

Các điểm còn lại được tạo từ những điểm có trước, nên chúng chỉ di chuyển khi những điểm đó di chuyển. Góc hiển thị theo độ, với dấu hình vuông ở góc vuông. Các nút **Hoàn tác**, **Làm lại** (Ctrl+Z, Ctrl+Shift+Z) và **Vừa khung** (căn hình vừa khung nhìn) nằm ở trên cùng.

## Phép dựng

Thẻ **Phép dựng** liệt kê mọi đối tượng theo thứ tự, bằng lời: "C là giao điểm của c và d". Nhấp vào một đối tượng để chọn, rồi đặt màu, nhãn, chọn có đánh dấu **Phụ trợ** hay không (vẽ mảnh và nét đứt, giống các cung compa) và có **Ẩn** hay không. Nhấn **Delete** hoặc **Backspace** để xóa đối tượng đang chọn. Đối tượng không thể tồn tại với hình hiện tại, chẳng hạn tiếp tuyến kẻ từ một điểm nằm trong đường tròn, sẽ bị gạch ngang và chỉ được vẽ khi nó tồn tại trở lại.

## Mã lệnh

Thẻ **Mã lệnh** hiển thị cùng phép dựng đó dưới dạng văn bản, mỗi dòng một đối tượng, dùng tên lệnh tiếng Anh của GeoGebra. Sửa văn bản rồi nhấp **Áp dụng**:

```
A = Point(-2, -1.5)
B = Point(2, -1.5)
s = Segment(A, B)
c = Circle(A, B) {construction}
d = Circle(B, A) {construction}
C = Intersect(c, d, 0)
t = Polygon(A, B, C)
α = Angle(B, A, C)
```

| Lệnh | Tạo ra |
|---|---|
| `Point(x, y)` | Một điểm tự do |
| `PointOn(c, t)` | Một điểm trên đường thẳng hoặc đường tròn: trên đường tròn, `t` là góc tính bằng radian; trên đường thẳng, 0 là điểm thứ nhất và 1 là điểm thứ hai |
| `Intersect(a, b, n)` | Giao điểm của hai đường thẳng hoặc đường tròn; `n` (0 hoặc 1) chọn một trong hai giao điểm |
| `Midpoint(A, B)` | Trung điểm |
| `Segment(A, B)`, `Line(A, B)`, `Ray(A, B)` | Một đoạn thẳng, một đường thẳng, một tia gốc A đi qua B |
| `Circle(O, A)` | Đường tròn tâm O đi qua A |
| `Circle(A, B, C)` | Đường tròn đi qua ba điểm |
| `Perpendicular(P, l)`, `Parallel(P, l)` | Đường thẳng qua P vuông góc hoặc song song với `l`; `Perpendicular(P, A, B)` dùng đường thẳng AB |
| `PerpendicularBisector(A, B)` | Đường trung trực |
| `AngleBisector(A, B, C)` | Đường phân giác của góc tại B |
| `Polygon(A, B, C, …)` | Một đa giác được tô màu |
| `Angle(A, B, C)` | Góc tại B, tính bằng độ |
| `Distance(A, B)` | Khoảng cách, ghi bên cạnh đoạn thẳng |

Tên bắt đầu bằng một chữ cái (kể cả chữ Hy Lạp), theo sau là chữ cái, chữ số, `_` hoặc `'`. Các tên như `P1` và `M_a` được ghi nhãn là P₁ và Mₐ. Sau mỗi dòng, bạn có thể thêm trong dấu ngoặc nhọn:

- `{construction}` vẽ đối tượng dưới dạng phụ trợ.
- `{hidden}` không vẽ đối tượng, nhưng những gì được tạo từ nó vẫn được vẽ.
- `{dashed}` vẽ nét đứt.
- `{color=red}`: red, blue, green, yellow hoặc purple, khớp với bảng màu của hình, hoặc một mã màu hex như `#e07000`.
- `{label=P'}` gắn nhãn bằng TeX; `{label}` gắn nhãn cho đường thẳng hoặc đường tròn bằng tên của nó; `{label=none}` để điểm không có nhãn.

Kết hợp nhiều tùy chọn bằng dấu phẩy: `{construction, color=blue}`. Nếu một dòng không đọc được, trình soạn thảo sẽ cho biết dòng nào và lý do, và chỉ áp dụng khi dòng đó đã được sửa.

## Dựng dần từng bước

Trong thẻ **Các bước**, mỗi bước hiển thị phép dựng cho đến một đối tượng nhất định, và phần mới sẽ tự vẽ dần: đường thẳng được vẽ từ đầu này sang đầu kia, đường tròn được quét một vòng như khi dùng compa, còn điểm và nhãn hiện dần.

- **Mỗi dòng một bước** tạo một bước cho mỗi đối tượng sau các điểm ban đầu của hình. Các mẫu có sẵn đều bắt đầu theo cách này.
- **Hiển thị trước bước đầu** đặt số đối tượng có sẵn khi trang chiếu mở ra.
- Số của một bước là đối tượng cuối cùng mà bước đó hiển thị; thay đổi số này để hiển thị nhiều đối tượng cùng lúc.
- **Chú thích** của một bước hiển thị bên dưới hình. Nếu để trống, chú thích sẽ mô tả đối tượng cuối cùng của bước, giống như trong thẻ Phép dựng. Tắt **Chú thích dưới hình** để không hiển thị chú thích nào.
- **Bước cuối ẩn các nét phụ** kết thúc bằng hình hoàn chỉnh, không còn các đường phụ trợ.

Nhấp **Xem trước quá trình dựng** để đi qua từng bước giống như khi trình chiếu (→ và ←). **Bước đầu tại bước trang chiếu**, trong bảng bên phải, sắp xếp các bước xen với những hiệu ứng khác của trang chiếu.

Khung vẽ luôn hiển thị toàn bộ phép dựng. Khi xuất PDF, mỗi bước có một trang riêng.

## Kéo điểm khi trình chiếu

Trong bản trình chiếu đang chiếu hoặc được chia sẻ, mọi người đều có thể kéo các điểm xanh dương và xanh lá ở mọi bước, và hình sẽ thay đổi theo giống như trong trình soạn thảo. Trên màn hình cảm ứng, chạm ngón tay lên hình sẽ kéo điểm thay vì chuyển trang chiếu. Khi trang chiếu được hiển thị lại, hình trở về trạng thái đã lưu.

## Trục tọa độ, lưới và màu sắc

Trong thẻ **Hình** hoặc bảng bên phải:

- **Trục tọa độ** hiển thị trục x và trục y có đánh số.
- **Lưới** vẽ lưới, và các điểm tự do sẽ bám vào lưới, cả trong trình soạn thảo lẫn khi trình chiếu.
- **Cho trang chiếu tối** và **Cho trang chiếu sáng** đặt màu sắc. Hình mới sẽ tự khớp với trang chiếu chứa nó.

Thay đổi kích thước phần tử trên trang chiếu không bao giờ làm hình bị kéo giãn: chiều rộng quyết định tỷ lệ, còn khung cao hơn sẽ hiển thị thêm phần phía trên và phía dưới.

## Sao chép ra ngoài

- **Sao chép tkz-euclide**, trong bảng bên phải hoặc thẻ Hình của trình soạn thảo, sao chép hình dưới dạng LaTeX cho gói [tkz-euclide](https://ctan.org/pkg/tkz-euclide). Mã giữ nguyên chính phép dựng, nên khi di chuyển một điểm trong LaTeX, phần còn lại cũng di chuyển theo, và hình được cắt theo đúng khung nhìn như trên trang chiếu.
- **Mã lệnh**, trong thẻ Hình, sao chép văn bản của phép dựng.
- Khi xuất **PowerPoint (.pptx)**, hình được đặt lên trang chiếu dưới dạng ảnh.
