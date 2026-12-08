---
source: 0d7a159a7490
---

# Phương trình tương tác

Giải thích một phương trình theo từng phần. Đánh dấu các phần của phương trình thành số hạng, đặt cho mỗi số hạng một màu, một nhãn và một lời giải thích ngắn. Khi trình chiếu, mỗi lần nhấn → sẽ tô màu số hạng tiếp theo, làm mờ phần còn lại và hiện nhãn của số hạng đó. Người xem bộ trình chiếu được chia sẻ có thể trỏ vào một số hạng để xem ý nghĩa của nó.

## Tạo phương trình

1. Mở **Chèn** trên thanh công cụ, rồi trong mục **Toán và mã**, nhấp **Phương trình tương tác**.
2. Nhập mã LaTeX của phương trình vào ô **Phương trình** ở bên trái. Bảng ký hiệu bên dưới sẽ chèn ký hiệu tại vị trí con trỏ. Bên phải hiển thị phương trình đúng như trên trang chiếu.
3. Đánh dấu các số hạng (xem bên dưới), rồi nhấp **Chèn**.

Để sửa sau này, hãy nhấp đúp vào phương trình hoặc chọn phương trình rồi nhấp **Sửa phương trình…** trong bảng bên phải.

## Đánh dấu số hạng

Ở chế độ **Chọn số hạng**, nhấp vào một phần của phương trình đã hiển thị để chọn phần đó:

- Nhấp vào một ký hiệu để chọn ký hiệu đó. Nhấp lại để mở rộng vùng chọn: tử số chứa ký hiệu, rồi cả phân số, và cứ thế tiếp tục.
- Kéo từ ký hiệu này sang ký hiệu khác để chọn mọi thứ nằm giữa chúng.
- Nhấp kèm `Shift` để mở rộng vùng chọn.
- Chọn văn bản trong ô **Phương trình** sẽ chọn phần tương ứng trên hình hiển thị.

Khi phần bạn muốn đã được viền, nhấp **Tạo số hạng** hoặc nhấn `Enter`. Số hạng xuất hiện trong danh sách **Số hạng**, nơi bạn đặt cho nó:

- một **màu**: nhấp vào chấm tròn để mở bảng màu, hoặc nhấp **+** để chọn màu bất kỳ
- một **nhãn**, chẳng hạn *Hàm hợp lý*
- một **lời giải thích**, là một dòng ngắn hiển thị cùng nhãn

Thứ tự trong danh sách là thứ tự các số hạng được lần lượt hiển thị; các mũi tên giúp đưa một số hạng lên trước hoặc ra sau. Biểu tượng thùng rác xóa số hạng nhưng vẫn giữ phần toán của nó.

Trong mã LaTeX, một số hạng được viết là `\term{name}{…}`, nên bạn cũng có thể tự nhập số hạng:

```latex
\term{t1}{p(\theta \mid D)} = \frac{\term{t2}{p(D \mid \theta)}\,\term{t3}{p(\theta)}}{\term{t4}{p(D)}}
```

Một tên có thể dùng ở nhiều vị trí, và các vị trí đó sẽ được tô màu cùng lúc. Một số hạng cũng có thể chứa các số hạng khác.

## Nhãn

Chọn cách gắn nhãn cho số hạng trong mục **Nhãn**:

| Kiểu | Nội dung hiển thị |
|-------|---------------|
| Chú thích (mặc định) | Một khung tô màu quanh số hạng, nối bằng một đường kẻ tới thẻ chứa nhãn và lời giải thích |
| Dấu ngoặc nhọn | Một dấu ngoặc nhọn bên dưới số hạng (bên trên, nếu là tử số) kèm nhãn và lời giải thích |
| Câu | Một câu bên dưới phương trình, trong đó các cụm từ mang màu của số hạng mà chúng mô tả |

Với kiểu **Câu**, hãy nhập câu, chọn một số từ trong câu, rồi nhấp vào số hạng mà các từ đó mô tả trong mục **Liên kết các từ đã chọn với**. Một cụm từ đã liên kết được viết là `[words](name)`.

Số hạng nằm ở nửa trên của phương trình, chẳng hạn tử số, sẽ được gắn nhãn phía trên, còn các số hạng khác được gắn nhãn phía dưới. Khi tất cả số hạng được gắn nhãn cùng lúc, các nhãn có thể chồng lên nhau sẽ được dời sang bên hoặc xuống một hàng khác. Nhãn có thể vượt ra ngoài khung của phần tử, vì vậy hãy chừa khoảng trống xung quanh trên trang chiếu; đường nét đứt trong bản xem trước của trình chỉnh sửa là cạnh của khung, và tùy chọn **Khung** trong mục **Kích thước** dùng để đặt khung này.

## Trình chiếu

Trong mục **Trình chiếu**, chọn cách hiển thị số hạng:

- **Tô màu một số hạng mỗi bước**: mỗi lần nhấn → (hoặc bấm bút trình chiếu) sẽ tô màu số hạng tiếp theo và hiện nhãn của nó. Nhấn ← để quay lại.
- **Tô màu số hạng khi con trỏ đặt lên**: mọi số hạng đều được tô màu, và khi trỏ vào (hoặc chạm vào) một số hạng, nhãn của nó sẽ hiện ra.
- **Cả hai**: dùng các bước cho bài nói của bạn, và trỏ chuột cho người xem bộ trình chiếu về sau.

Các bước được đếm cùng với các phân đoạn của trang chiếu. **Số hạng đầu tiên ở bước** xác định bước tô màu số hạng đầu tiên: đặt là 2 nếu cần một phân đoạn xuất hiện trước. **Kết thúc bằng một bước tô màu mọi số hạng** thêm một bước cuối hiện nhãn của tất cả số hạng, và **Giữ màu nhạt cho các số hạng trước** giữ lại sắc màu nhạt cho những số hạng bạn đã đi qua.

Nhấp **Xem trước** trong trình chỉnh sửa để xem từng bước sẽ trông như thế nào.

Trên khung vẽ, phương trình hiển thị tất cả số hạng kèm nhãn, để bạn thấy các nhãn cần bao nhiêu chỗ. Trong tệp PDF, mỗi bước nằm trên một trang riêng, giống như các phân đoạn.
