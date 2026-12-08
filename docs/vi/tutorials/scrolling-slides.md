---
source: 39bff68efd5d
---

# Trang chiếu cuộn

Thông thường, mỗi trang chiếu vừa một màn hình. Khi bạn cho trang một khung vẽ cao hơn hoặc rộng hơn, trang đó trở thành trang chiếu cuộn: khán giả xem từng màn hình một, còn bạn cuộn qua phần còn lại theo chiều dọc hoặc chiều ngang trước khi chuyển tiếp. Cuộn dọc phù hợp với những nội dung quá dài cho một màn hình nhưng không nên chia thành nhiều trang, chẳng hạn một phép chứng minh, một hình cao hoặc một đoạn trình bày mã. Cuộn ngang phù hợp với dòng thời gian, ảnh toàn cảnh hoặc một quy trình đọc từ trái sang phải.

## Tạo trang chiếu cuộn

1. Nhấp vào một vùng trống trên khung vẽ để không phần tử nào được chọn.
2. Trong bảng kiểm tra bên phải, mở thẻ **Trang chiếu**, rồi **Nâng cao**, rồi **Cuộn**.
3. Chọn **↓ Xuống** hoặc **→ Ngang**.
4. Chọn độ dài của khung vẽ: **1.5×**, **2×** hoặc **3×** màn hình, hoặc nhập chiều cao (hoặc chiều rộng) bằng pixel rồi nhấn `Enter` (tối đa 8 màn hình).

Khung vẽ mở rộng theo kích thước mới và thu nhỏ cho vừa. Một đường nét đứt đánh dấu chỗ kết thúc của từng màn hình, có nhãn **màn hình 2**, **màn hình 3**, v.v., và trang hiển thị huy hiệu **CUỘN ↓ 2×** hoặc **CUỘN → 2×** trên khung vẽ, cùng **⇕ 2×** hoặc **↔ 2×** trên hình thu nhỏ. Bạn có thể đặt phần tử ở bất kỳ đâu trên khung vẽ.

Mỗi trang chỉ cuộn theo một chiều. Khi chuyển giữa **Xuống** và **Ngang**, số màn hình được giữ nguyên nhưng các phần tử vẫn ở nguyên vị trí, nên những phần tử đặt ở màn hình sau sẽ nằm ngoài khung vẽ cho đến khi bạn di chuyển chúng hoặc chuyển lại.

Chọn **Tắt** để trở về một màn hình. Các phần tử nằm ngoài màn hình đầu tiên vẫn giữ nguyên vị trí, nên không mất gì cả; chúng chỉ bị ẩn khỏi tầm nhìn cho đến khi khung vẽ được kéo dài lại, và mục **Cuộn** cho biết có bao nhiêu phần tử như vậy.

Nền chuyển màu hoặc nền hình ảnh phủ toàn bộ khung vẽ và cuộn theo khung vẽ, giống như trong trình chỉnh sửa. Chân trang và số trang luôn ở cuối màn hình.

## Ghim phần tử

Phần tử được ghim sẽ đứng yên trên màn hình trong khi mọi thứ khác cuộn qua, chẳng hạn một tiêu đề cố định, hoặc một hình mà cột văn bản bên cạnh nhắc đến.

1. Chọn phần tử.
2. Trong bảng **Thuộc tính**, đánh dấu **Ghim khi cuộn**. Tùy chọn này chỉ xuất hiện trên trang chiếu cuộn.

Phần tử được ghim được định vị theo màn hình chứ không theo khung vẽ, nên nó nằm trong màn hình đầu tiên và hiển thị nhãn **ĐÃ GHIM** trong trình chỉnh sửa.

## Trình chiếu

Bạn cuộn trang chiếu cuộn bằng con lăn chuột, bàn di chuột hoặc ngón tay. Các phím không cuộn trang: `→`, `Space` và `Page Down` chuyển sang trang tiếp theo (hoặc hiện phân đoạn tiếp theo), còn `←` và `Page Up` quay lại, giống như trên mọi trang chiếu, nên bút trình chiếu luôn chuyển trang.

| Thao tác | Trên trang cuộn dọc | Trên trang cuộn ngang |
|-------|------------------------------|----------------------------------|
| Con lăn chuột, bàn di chuột | Cuộn trang, kể cả khi con trỏ nằm trên nội dung nhúng HTML và p5, trừ khi nội dung nhúng tự dùng con lăn (ví dụ một đồ thị có thể phóng to) | Cuộn trang theo chiều ngang: con lăn lên xuống thông thường cũng dùng được |
| Cảm ứng | Kéo lên xuống để cuộn trang; vuốt ngang để chuyển trang | Vuốt ngang để cuộn trang; vuốt khi đã ở cuối sẽ sang trang tiếp theo, vuốt khi ở đầu sẽ quay lại |
| Phím | Chuyển trang và hiện phân đoạn, giống như trên mọi trang chiếu | Chuyển trang và hiện phân đoạn, giống như trên mọi trang chiếu |

Khi đến trang chiếu cuộn từ trang trước, trang bắt đầu từ đầu. Khi lùi lại từ trang sau, trang vẫn ở vị trí bạn đã cuộn tới. Một thanh mảnh ở cạnh phải (hoặc cạnh dưới, đối với trang cuộn ngang) cho biết bạn đang ở đâu.

**Phân đoạn** hiện lần lượt khi bạn nhấn phím, giống như trên mọi trang chiếu. Phân đoạn nào xuất hiện ngoài màn hình sẽ được tự động cuộn vào tầm nhìn.

**Vẽ trên trang chiếu** khi trình chiếu sẽ đặt nét vẽ lên khung vẽ, nên nét vẽ cuộn cùng nội dung bạn đánh dấu. Khi đang dùng bút, con lăn chuột vẫn cuộn trang, và sau khi bạn đã vẽ bằng bút cảm ứng, kéo ngón tay theo chiều cuộn của trang cũng sẽ cuộn trang.

Liên kết chia sẻ, trình xem trực tiếp và tệp HTML đã xuất đều cuộn theo cách tương tự. Trong phiên trực tiếp, mỗi người xem tự cuộn; vị trí cuộn của bạn không được gửi tới họ.

## Xuất

- **PDF** tạo một trang cho mỗi màn hình, hiển thị tất cả phân đoạn của trang chiếu, các phần tử được ghim xuất hiện trên mọi trang và tất cả các trang mang cùng một số trang.
- **PowerPoint** tạo một trang chiếu cho mỗi màn hình theo cách tương tự, với ghi chú của người trình bày nằm ở trang đầu tiên.
