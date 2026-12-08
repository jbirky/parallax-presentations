---
source: b8f9eacce0b4
---

# Sơ đồ lực

Vẽ một vật và các lực tác dụng lên nó: một khối hộp trên sàn hoặc trên mặt phẳng nghiêng, một tấm biển treo bằng hai sợi dây, một quả bóng rơi trong không khí. Hãy để các lực chưa biết ở dạng ẩn số, sơ đồ sẽ tự tính chúng từ định luật II Newton, nhờ đó các mũi tên có độ dài đúng. Bạn có thể hiện sơ đồ dần từng lực khi trình bày và sao chép nó vào bài báo dưới dạng TikZ.

## Tạo sơ đồ

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Sơ đồ lực**.
2. Trình chỉnh sửa mở ra với một khối hộp đứng yên trên mặt phẳng nghiêng. Bạn có thể sửa nó, chọn một sơ đồ khác từ **Bắt đầu từ…**, hoặc chọn **Trống**.
3. Nhấp **Chèn**.

Để sửa sau này, nhấp đúp vào sơ đồ hoặc chọn nó rồi nhấp **Sửa sơ đồ lực…** ở bảng bên phải.

## Thêm lực

Cột bên trái liệt kê các loại lực. Nhấp vào một loại, hoặc nhấn phím tương ứng, để thêm lực đó theo hướng thường gặp:

| Lực | Phím | Hướng ban đầu | Độ lớn |
|---|---|---|---|
| Trọng lực | `W` | thẳng xuống | *mg*, từ khối lượng của vật |
| Phản lực pháp tuyến | `N` | vuông góc, hướng ra khỏi bề mặt | được tính ra |
| Ma sát | `F` | lên dốc, hoặc ngược lại dọc theo sàn | được tính ra khi đứng yên, bằng μ nhân phản lực pháp tuyến khi trượt |
| Lực căng | `T` | dọc theo sợi dây | cho trước |
| Lực tác dụng | `A` | sang phải | cho trước |
| Lực cản | `D` | lên trên | cho trước |
| Lực đàn hồi | `S` | ngược lại dọc theo bề mặt | cho trước |
| Khác | `O` | nghiêng 45° | cho trước |

Bạn cũng có thể kéo từ vật ra để vẽ một lực tác dụng theo góc bất kỳ.

Kéo mũi tên của một lực để xoay nó. Nếu độ lớn là cho trước, thao tác kéo cũng đặt luôn độ lớn đó. Góc sẽ bắt theo bội số 5°, và theo phương ngang, phương thẳng đứng, dọc theo bề mặt và vuông góc với bề mặt. Giữ `Alt` để xoay tự do. Chọn một lực để đặt chính xác các thông số trong bảng bên phải:

- **Nhãn**: TeX, kèm các nút cho những tên thường dùng.
- **Độ lớn**: **Cho trước** tính bằng newton, **Tính ra**, **Từ khối lượng** (trọng lực), hoặc **μ × phản lực pháp tuyến** (ma sát).
- **Hướng**: góc so với phương ngang hoặc so với bề mặt. Phản lực pháp tuyến hợp với bề mặt 90° và ma sát nằm dọc theo bề mặt, nên cả hai sẽ đi theo mặt phẳng nghiêng khi bạn thay đổi độ nghiêng.
- **Hiện các thành phần** theo các trục của sơ đồ, dưới dạng mũi tên nét đứt có nhãn riêng, ví dụ *mg* sin θ.
- **Đánh dấu góc** so với phương ngang, phương thẳng đứng, bề mặt hoặc pháp tuyến.
- **Vẽ sợi dây**, cho lực căng và lực kéo.
- **Màu** và **bước** mà lực xuất hiện.

## Vật, môi trường xung quanh và chuyển động

Khi không chọn lực nào, bảng bên phải cho phép đặt:

- **Vật**: một khối hộp, một quả bóng hoặc một chất điểm, có nhãn và khối lượng.
- **Môi trường xung quanh**: không có, sàn, mặt phẳng nghiêng (có thanh trượt chỉnh góc nghiêng), tường hoặc trần. Một sơ đồ lực đúng nghĩa chỉ vẽ riêng vật, vì vậy có thể tắt **Vẽ môi trường xung quanh**.
- **Chuyển động**:
  - **Đứng yên hoặc chuyển động đều**: các lực được tính ra sẽ nhận giá trị cân bằng với các lực còn lại, để Σ*F* = 0.
  - **Trượt dọc theo bề mặt**: gia tốc dọc theo bề mặt cũng được tính ra.
  - **Tự do**: không có gì được tính ra, và *a* = Σ*F* / *m*.
- **Cách vẽ**: các lực bắt đầu từ tâm (cách thường dùng trong vật lý nhập môn) hay từ điểm đặt; các trục (nằm ngang hoặc dọc theo bề mặt); tỉ lệ tính bằng newton trên mỗi centimet mũi tên; giá trị trên nhãn; và hợp lực.

Phần đầu bảng luôn cho biết tổng của các lực: độ lớn từng lực và nguồn gốc của nó, Σ*F*, *a*, và những điểm cần lưu ý.

## Tính các ẩn số

Có thể tính ra tối đa hai lực, hoặc một lực và gia tốc khi vật trượt. Ví dụ:

- Một khối hộp nằm yên trên mặt phẳng nghiêng: phản lực pháp tuyến và ma sát nghỉ.
- Một khối hộp trượt xuống có ma sát trượt: phản lực pháp tuyến và gia tốc của nó.
- Một tấm biển treo bằng hai sợi dây: cả hai lực căng.

Nếu một kết quả ra âm, mũi tên sẽ được vẽ theo hướng thực của lực, và bảng sẽ giải thích ý nghĩa của điều đó. Ma sát âm nghĩa là nó hướng ngược lại. Phản lực pháp tuyến âm nghĩa là vật sẽ rời khỏi bề mặt, còn lực căng âm nghĩa là sợi dây sẽ phải đẩy. Không thể tính khi có nhiều hơn hai ẩn số, hoặc hai ẩn số cùng nằm trên một phương, và bảng sẽ thông báo điều đó.

## Trình bày

Gán bước cho các lực để hiện dần sơ đồ trong lúc bạn nói. Mỗi lực được vẽ ra từ điểm đặt của nó, sau đó nhãn, các thành phần và dấu góc hiện dần lên. Hợp lực có thể có bước riêng, thường là bước cuối. Các bước có thể có chú thích, viết trong mục **Bước** khi không chọn lực nào. **Làm mờ các bước trước** sẽ làm mờ những gì đã hiện trước đó. **Xem trước trình tự** chạy qua từng bước ngay trong trình chỉnh sửa.

Hợp lực được vẽ nét đứt bên cạnh sơ đồ, để không đè lên các lực tạo nên nó.

Tệp PDF có một trang cho mỗi bước. Khi xuất sang PowerPoint, sơ đồ được chèn dưới dạng hình ảnh.

## TikZ

**Sao chép TikZ** (trong trình chỉnh sửa hoặc ở bảng bên phải) sao chép sơ đồ dưới dạng TikZ thuần. Mã này cần `\usetikzlibrary{arrows.meta, patterns}`. Mỗi lực là một mũi tên viết theo tọa độ cực tính từ điểm đặt, ví dụ `\draw[force] (0,0) -- ++(-90:3.27) node[below] {$mg$};`, nên bạn dễ dàng sửa tay góc và độ dài của nó.
