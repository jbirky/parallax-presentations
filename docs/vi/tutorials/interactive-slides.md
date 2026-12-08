---
source: 7801c92541a5
---

# Liên kết, hành động khi nhấp và khi di chuột

Tạo các trang chiếu phản hồi khi nhấp và khi di chuột, giống như một trang web: nút chuyển sang trang chiếu khác, chữ liên kết đến một trang chiếu, thẻ tab chuyển đổi nội dung hiển thị, phần tử xuất hiện khi được nhấp, nhãn hiện ra khi con trỏ nằm trên một phần của sơ đồ, thẻ lật mặt hay câu trả lời chuyển sang màu xanh lá. Hành động khi nhấp và khi di chuột hoạt động khi trình chiếu, trong tệp HTML đã xuất và trên liên kết chia sẻ.

## Liên kết chữ đến một trang chiếu

1. Nhấp đúp vào một phần tử văn bản và chọn những từ cần liên kết.
2. Nhấp **Thêm liên kết** trên thanh công cụ văn bản, hoặc nhấn `Ctrl+K`.
3. Chọn **Trang chiếu** ở đầu hộp thoại, chọn trang chiếu rồi nhấp **Chèn**.

Liên kết trang chiếu trỏ đến chính trang chiếu đó chứ không phải vị trí của nó, nên vẫn hoạt động khi bạn sắp xếp lại các trang chiếu. Chọn **Trang web** để liên kết đến một địa chỉ web.

## Hành động khi nhấp

Mọi phần tử đều có thể thực hiện một hành động khi được nhấp trong lúc trình chiếu:

1. Chọn phần tử.
2. Trong bảng kiểm tra bên phải, mở thẻ **Hoạt ảnh** và tìm **Tương tác**.
3. Chọn điều sẽ xảy ra trong **Khi nhấp**:

| Khi nhấp | Tác dụng |
|----------|--------------|
| Đến trang chiếu | Chuyển đến trang chiếu bạn chọn |
| Trang chiếu tiếp theo, Trang chiếu trước | Tiến hoặc lùi một trang chiếu |
| Hiện, ẩn hoặc thay đổi phần tử | Hiện, ẩn hoặc bật/tắt các phần tử khác trên cùng trang chiếu, hoặc đưa chúng vào [trạng thái](#states) |
| Mở trang web | Mở một địa chỉ `https://`, `http://` hoặc `mailto:`, trong thẻ mới trừ khi bạn bỏ chọn **Mở trong thẻ mới** |

Phần tử có hành động khi nhấp sẽ có một nhãn nhỏ màu xanh dương trên khung vẽ, chẳng hạn **↗ Trang chiếu** hoặc **◐ Hiện/ẩn**, còn phần tử có hành động khi di chuột sẽ ghi **◑ Di chuột**.

Khi trình chiếu, phần tử có thể nhấp sẽ hiện con trỏ dạng bàn tay và phản hồi khi bạn di chuột qua. **Kiểu khi di chuột** quy định cách phản hồi: **Sáng lên** (mặc định), **Nâng lên**, **Phóng to** hoặc **Không có**. Bạn cũng có thể di chuyển đến chúng bằng `Tab` và nhấp bằng `Enter` hoặc `Space`.

Một vài điều cần biết:

- Hành động khi nhấp đặt cho một phần tử trong nhóm sẽ áp dụng cho cả nhóm, nên mọi phần của một nút đã nhóm đều hoạt động.
- Nhúng HTML, bản phác thảo p5.js, video, âm thanh, hình vẽ và plugin tự xử lý lượt nhấp, nên không thể có hành động khi nhấp hay khi di chuột. Tuy vậy, nhấp hoặc di chuột vào phần tử khác vẫn có thể hiện hoặc ẩn chúng.
- Hình ảnh có **Nhấp để phóng to** hoặc **Văn bản bật lên** sẽ thực hiện tác dụng đó khi được nhấp. Hãy tắt các tùy chọn này để gán một hành động khi nhấp khác.
- Liên kết nằm trong văn bản của một phần tử có thể nhấp sẽ được mở thay cho hành động của phần tử.

## Hành động khi di chuột

Một phần tử cũng có thể hiện hoặc ẩn các phần tử khác khi con trỏ nằm trên nó:

1. Chọn phần tử.
2. Trong **Tương tác**, đặt **Khi di chuột** thành **Hiện, ẩn hoặc thay đổi phần tử**.
3. Đặt từng phần tử trong danh sách thành **Hiện** hoặc **Ẩn**.

Khi trình chiếu:

- Những gì được hiện hoặc ẩn khi di chuột sẽ trở lại như cũ khi con trỏ rời khỏi phần tử. Việc này có độ trễ ngắn, để con trỏ có thể đi qua khoảng trống đến một thẻ được hiện khi di chuột, và thẻ vẫn hiển thị khi con trỏ nằm trên nó.
- Di chuyển đến phần tử bằng `Tab` cũng kích hoạt hành động khi di chuột của nó.
- Trên màn hình cảm ứng, chạm một lần để bật hiệu ứng di chuột và chạm lần nữa để tắt, chạm vào chỗ khác cũng sẽ tắt. Nếu phần tử còn có hành động khi nhấp, thao tác chạm sẽ chạy hành động khi nhấp.
- Hiệu ứng di chuột nằm trên kết quả của các lượt nhấp: phần tử đã bị ẩn bằng một lượt nhấp sẽ hiện ra khi được hiện bằng hiệu ứng di chuột, rồi ẩn lại sau đó.

### Điểm nóng

Để thêm một điểm nóng đã được thiết lập sẵn, mở **Chèn** trên thanh công cụ và trong mục **Tương tác**, nhấp **Điểm nóng**. Thao tác này thêm một điểm đánh dấu tròn và một thẻ hiện ra khi con trỏ nằm trên điểm đánh dấu. Nhấp đúp vào văn bản của thẻ để chỉnh sửa, rồi kéo điểm đánh dấu và thẻ đến vị trí mong muốn. Khung và văn bản của thẻ được nhóm lại nên di chuyển cùng nhau.

## Hiện và ẩn phần tử

**Hiện, ẩn hoặc thay đổi phần tử** liệt kê mọi thứ trên trang chiếu. Đặt từng mục thành **Hiện**, **Ẩn** hoặc **Bật/tắt** (khi nhấp), hoặc để ở **—**. Một nhóm được tính là một mục, và nhấp vào tên sẽ chọn phần tử đó. Danh sách của hành động khi di chuột không bao gồm chính phần tử đó.

Để một phần tử chỉ xuất hiện khi được nhấp hoặc di chuột, hãy chọn nó và đánh dấu **Ẩn cho đến khi được hiện bằng nhấp hoặc di chuột**, chẳng hạn với một câu trả lời được nút "Xem đáp án" hiển thị. Nếu không có gì trên trang chiếu hiển thị phần tử đó, bảng điều khiển sẽ thông báo.

Khi trình chiếu, các phần tử hiện dần và mờ dần, và mỗi lần bạn quay lại một trang chiếu, nó sẽ bắt đầu lại như ban đầu.

## Thẻ tab

Để thêm các thẻ tab đã được thiết lập sẵn:

1. Mở **Chèn** trên thanh công cụ và trong mục **Tương tác**, mở **Thẻ tab**.
2. Nhấp **2 thẻ**, **3 thẻ** hoặc **4 thẻ**.

Thao tác này thêm một hàng nút thẻ phía trên một bảng. Nhấp vào một thẻ sẽ hiện văn bản riêng của thẻ đó, kèm một vạch dưới thẻ, và ẩn văn bản của các thẻ khác. Thẻ 1 hiển thị đầu tiên.

- Đổi tên thẻ bằng cách chọn thẻ và thay đổi **Văn bản nhãn** trong bảng Thuộc tính.
- Nhấp đúp vào văn bản của thẻ để chỉnh sửa.
- Để di chuyển toàn bộ thành phần, hãy kéo khung chọn bao quanh nó. Các phần của nó không được nhóm, vì một nhóm chỉ dùng chung một hành động khi nhấp.

## Trạng thái

Một phần tử có thể có các trạng thái: những diện mạo khác mà một lượt nhấp hoặc di chuột sẽ chuyển nó sang, với chuyển động mượt mà. Một trạng thái có thể thay đổi vị trí, kích thước, góc xoay, tỷ lệ và độ mờ đục của phần tử, lật nó, đổi màu tô, viền và nhãn của hình, thay đổi bộ lọc của hình ảnh, và đưa nó lên trên mọi thứ khác. Trạng thái của một hình còn có thể biến nó thành hình khác, chẳng hạn hình tròn trở thành ngôi sao: nó biến đổi từ đường viền này sang đường viền kia.

### Ghi một trạng thái

1. Chọn phần tử.
2. Trong **Tương tác**, bên cạnh **Trạng thái**, nhấp **+ Trạng thái**. Một thanh phía trên trang chiếu cho biết trạng thái đang được ghi.
3. Di chuyển, đổi kích thước, xoay hoặc đổi màu phần tử trên khung vẽ hoặc trong bảng Thuộc tính. Những thay đổi này được đưa vào trạng thái, còn bản thân phần tử vẫn giữ nguyên. Khung của trạng thái cũng cho phép đặt **Thời gian**, kiểu chuyển động (**Lò xo** vượt quá một chút), **Lật ngang**, **Lật dọc**, **Tỷ lệ** và **Trên cùng mọi thứ**, và với một hình, **Hình dạng** của nó trong trạng thái (không áp dụng cho đường kẻ).
4. Nhấp **Mặc định**, nhấp **Xong** hoặc nhấn `Esc` để dừng.

Nhấp vào tên một trạng thái để ghi thêm thay đổi cho nó, và nhấp **Mặc định** để chỉnh sửa chính phần tử. **Bắt đầu ở** đặt trạng thái của phần tử mỗi khi trang chiếu của nó mở ra. **Xóa thay đổi** làm trống một trạng thái, và **Xóa trạng thái** loại bỏ nó. Một phần tử có thể có tối đa 8 trạng thái.

### Đưa phần tử vào trạng thái

Khi **Khi nhấp** hoặc **Khi di chuột** được đặt thành **Hiện, ẩn hoặc thay đổi phần tử**, danh sách bên dưới có phần **Trạng thái** gồm mọi phần tử có trạng thái, kể cả phần tử này. Chọn trạng thái mà lượt nhấp hoặc di chuột sẽ đưa phần tử vào, hoặc **Mặc định**. Lượt nhấp cũng có thể **Bật/tắt** một trạng thái (chuyển qua lại giữa trạng thái đó và **Mặc định**) hoặc chuyển đến **Trạng thái tiếp theo** theo thứ tự. Trạng thái do di chuột tạo ra sẽ trở lại khi hết di chuột, giống như những gì được hiện và ẩn.

Khi trình chiếu, mỗi trạng thái chuyển vào với thời gian và kiểu chuyển động riêng, và trở về **Mặc định** với thời gian của trạng thái đang rời khỏi. Mỗi lần bạn quay lại một trang chiếu, các phần tử của nó bắt đầu lại ở trạng thái đầu tiên. Khi người xem bật chế độ giảm chuyển động trong cài đặt hệ thống, trạng thái sẽ thay đổi ngay lập tức.

### Thay đổi trạng thái theo từng bước

Một phần tử cũng có thể thay đổi trạng thái khi bạn đi qua từng bước của trang chiếu bằng `→`, `Space` hoặc bút trình chiếu, giống như một phân đoạn:

1. Chọn phần tử, phần tử này cần có ít nhất một trạng thái.
2. Trong **Trạng thái**, nhấp **+ Bước**. Một hàng **Ở bước 1 → Trạng thái** xuất hiện.
3. Đặt số thứ tự bước và trạng thái mà phần tử chuyển sang ở bước đó, hoặc **Mặc định**.

Các bước được đếm cùng với phân đoạn của trang chiếu: một phần tử thay đổi trạng thái ở bước 2 sẽ thay đổi trong cùng lần nhấn với các phân đoạn mang số 2. Một bước không có phân đoạn sẽ có lần nhấn riêng. Lùi lại một bước sẽ hoàn tác thay đổi, và quay lại trang chiếu từ trang tiếp theo sẽ hiển thị nó như ở cuối. **Dòng thời gian** liệt kê các thay đổi trạng thái cùng với phân đoạn của mỗi bước, được đánh dấu ◆, và tệp PDF có một trang cho mỗi bước với các phần tử ở trạng thái tại bước đó.

### Mẫu có sẵn với trạng thái

- **Tương tác ▾ → Thẻ lật** thêm mặt trước và mặt sau lật lại theo kiểu 3D khi được nhấp. Chúng được nhóm lại, và nhấp vào thẻ sẽ chọn mặt bạn đang thấy: thay đổi chữ của nó bằng **Văn bản nhãn**. Để chỉnh sửa mặt sau, hãy chọn tên thẻ trong **Hiển thị trên khung vẽ**, mục này hiển thị trang chiếu sau khi thẻ được nhấp.
- **Tương tác ▾ → Đáp án trắc nghiệm** thêm một câu hỏi và ba câu trả lời. Nhấp vào câu thứ nhất sẽ chuyển nó sang màu xanh lá, còn các câu khác chuyển sang màu đỏ.
- **Phóng to khi nhấp**, trong mục **Trạng thái** của một phần tử chưa có trạng thái nào, thêm trạng thái **Đã phóng to** đưa phần tử vào giữa trang chiếu, lớn hơn và nằm trên cùng, cùng một hành động khi nhấp để bật/tắt trạng thái đó.

## Dòng thời gian sự kiện

Phần tử dòng thời gian vẽ các sự kiện có ngày tháng dọc theo một đường.

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Dòng thời gian**.
2. Chọn phần tử, và trong bảng bên phải, đặt ngày **Bắt đầu** và **Kết thúc** cùng **Khoảng cách vạch chia** (Tự động, hoặc mỗi 1, 10, 100 hay 1000 năm; khoảng thời gian dài sẽ chuyển sang năm tròn).
3. Trong **Sự kiện**, đặt cho mỗi sự kiện một ngày, một **Nhãn**, mô tả và hình ảnh tùy chọn, rồi đặt nó phía trên hoặc phía dưới đường.

Khi trình chiếu, nhấp vào một sự kiện có hình ảnh hoặc **Mô tả chi tiết (hiển thị khi mở rộng)** sẽ mở nó lớn hơn phía trên dòng thời gian; nhấp lần nữa để đóng. Màu của **Đường**, **Chấm** và văn bản cùng **Cỡ chữ** nằm trong cùng bảng này.

## Chỉnh sửa trang chiếu có phần tử ẩn

Trên trang chiếu mà lượt nhấp hoặc di chuột hiện, ẩn phần tử hay thay đổi trạng thái, thanh **Hiển thị trên khung vẽ** phía trên trang chiếu quy định những gì khung vẽ hiển thị:

- **Khi mở ra**: trang chiếu trước mọi lượt nhấp hoặc di chuột, đây là mặc định
- Tên của một phần tử có thể nhấp, chẳng hạn **Thẻ 2**: trang chiếu sau lượt nhấp đó
- **Di chuột:** và tên một phần tử, chẳng hạn **Di chuột: i**: trang chiếu khi con trỏ nằm trên phần tử đó
- **Tất cả**: mọi phần tử, những phần tử bắt đầu ở trạng thái ẩn được làm mờ, và mỗi phần tử ở dạng gốc thay vì ở một trạng thái

Các phần tử hiển thị ở trạng thái tương ứng, trừ phần tử bạn đang chọn, phần tử này hiển thị ở dạng gốc để bạn chỉnh sửa. Chọn một thẻ tab hoặc điểm đánh dấu của điểm nóng sẽ chuyển sang chế độ xem của nó, nhờ vậy bạn có thể chỉnh sửa văn bản của từng thẻ, hoặc thẻ của điểm nóng, mà không bị các phần tử khác che lên. Thao tác này chỉ thay đổi những gì trình chỉnh sửa hiển thị và không được lưu cùng bản trình chiếu.

## Nơi hành động khi nhấp và khi di chuột hoạt động

| Nơi | Hành động khi nhấp và khi di chuột |
|-------|---------------|
| Trình chiếu | Có |
| Xuất HTML, Xuất HTML ngoại tuyến | Có |
| Liên kết chia sẻ, GitHub Pages | Có |
| Xuất PDF | Liên kết trang chiếu và hành động khi nhấp sẽ liên kết đến đúng trang, còn hành động mở trang web trở thành liên kết web. Mỗi trang chiếu được in như khi mở ra, không có hiệu ứng di chuột, và mỗi phần tử ở trạng thái đầu tiên; mỗi bước có một trang riêng. |
| Xuất PPTX | Không |

**Xem trước trang chiếu** chỉ hiển thị trang chiếu hiện tại, nên phù hợp để thử hiện và ẩn, nhưng liên kết đến các trang chiếu khác sẽ không hoạt động ở đó.

::: tip
Khi trình chiếu, thanh địa chỉ hiển thị trang chiếu hiện tại dưới dạng `#/s-…` thay vì số thứ tự. Địa chỉ đó vẫn trỏ đến cùng trang chiếu ngay cả khi bạn sắp xếp lại bản trình chiếu, nên có thể chia sẻ an toàn.
:::

Khi xóa một trang chiếu đang được liên kết đến, bạn sẽ được hỏi trước. Nhân bản trang chiếu, nhập trang chiếu từ bản trình chiếu khác và tạo bản trình chiếu từ mẫu đều giữ nguyên liên kết và tính năng hiện/ẩn.
