---
source: b1a8f0c103d1
---

# Lịch sử phiên bản

**Tệp › Lịch sử phiên bản…** lưu các phiên bản của bài trình chiếu để bạn có thể quay lại, và cho biết những gì đã thay đổi giữa một phiên bản và hiện tại.

## Lưu và khôi phục phiên bản

1. Chọn **Tệp › Lịch sử phiên bản…**.
2. Nhập tên cho phiên bản nếu muốn (không bắt buộc), rồi nhấp **Lưu**.
3. Để quay lại một phiên bản, nhấp **Khôi phục** bên cạnh phiên bản đó.

Một phiên bản cũng được lưu trước thay đổi đầu tiên của tác nhân AI sau một khoảng thời gian, nên bạn cũng có thể hoàn tác các thay đổi của tác nhân từ đây (xem [Cộng tác viên AI](./ai-collaborators.md)).

## So sánh phiên bản

So sánh hai phiên bản bất kỳ để thấy chính xác những gì đã thay đổi: trang chiếu nào được thêm hoặc xóa, và phần tử nào được di chuyển, đổi kích thước hoặc cập nhật nội dung.

## Mở phần so sánh

Có hai cách để so sánh phiên bản:

### Từ bản chụp nhanh

1. Mở bài trình chiếu trong trình chỉnh sửa.
2. Chọn **Tệp › Lịch sử phiên bản…**.
3. Bên cạnh mỗi bản chụp nhanh đã lưu, nhấp **So sánh**.
4. Trình xem khác biệt mở ra, so sánh bản chụp nhanh đó với trạng thái hiện tại của bài trình chiếu.

### Từ lịch sử git

1. Nhấp **Đồng bộ** ở góc trên bên phải trình chỉnh sửa và chọn **Lịch sử Git…**.
2. Bên cạnh mỗi commit, nhấp **So sánh**.
3. Trình xem khác biệt mở ra, so sánh bài trình chiếu tại commit đó với phiên bản hiện tại của bạn.

::: tip
Hãy lưu một bản chụp nhanh trước khi thực hiện các thay đổi lớn để luôn có mốc so sánh. Bản chụp nhanh miễn phí và được tạo tức thì.
:::

## Đọc trình xem khác biệt

Trình xem khác biệt là một hộp thoại chia hai ngăn:

### Danh sách trang chiếu (ngăn trái)

Mỗi trang chiếu trong bài trình chiếu hiển thị kèm một chấm trạng thái theo màu:

| Màu | Ý nghĩa |
|-------|---------|
| Xanh lá | Trang chiếu được thêm (mới trong phiên bản hiện tại) |
| Đỏ | Trang chiếu bị xóa (chỉ có trong phiên bản cũ) |
| Hổ phách | Trang chiếu được sửa đổi (phần tử hoặc thuộc tính thay đổi) |
| Xám | Trang chiếu không thay đổi |

Phần đầu hiển thị bản tóm tắt: tổng số trang chiếu được thêm, bị xóa và được sửa đổi.

Nhấp vào trang chiếu bất kỳ trong danh sách để xem chi tiết ở ngăn phải.

### Ngăn chi tiết (phải)

Với **trang chiếu được sửa đổi**, ngăn này hiển thị hai mục:

**Thuộc tính trang chiếu** — các thay đổi của chính trang chiếu (màu nền, ghi chú của người trình bày, hiệu ứng chuyển trang, nhãn phần).

**Thay đổi phần tử** — danh sách mọi phần tử được thêm, bị xóa hoặc được sửa đổi. Mỗi mục hiển thị:

- Một biểu tượng cho biết loại thay đổi (di chuyển, đổi kích thước, sửa nội dung, đổi kiểu)
- Loại phần tử (văn bản, hình ảnh, hình dạng, v.v.)
- Một nhãn trạng thái

Nhấp vào dòng thay đổi phần tử bất kỳ để mở rộng và xem khác biệt cụ thể của từng thuộc tính, ví dụ:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Các loại thay đổi

Trình xem khác biệt phân loại thay đổi của phần tử như sau:

| Trạng thái | Ý nghĩa | Ví dụ |
|--------|---------|---------|
| **added** | Phần tử có trong phiên bản hiện tại nhưng không có trong phiên bản cũ | Thêm một hình ảnh mới |
| **removed** | Phần tử có trong phiên bản cũ nhưng đã bị xóa | Xóa một hộp văn bản |
| **moved** | Vị trí (x, y) thay đổi | Kéo một phần tử sang vị trí mới |
| **resized** | Kích thước (chiều rộng, chiều cao) thay đổi | Kéo giãn hình ảnh rộng hơn |
| **content-changed** | Nội dung của phần tử được chỉnh sửa | Đổi văn bản, thay src của hình ảnh |
| **style-changed** | Thuộc tính hiển thị thay đổi | Độ mờ, màu tô, bo góc viền |

Nếu một phần tử vừa được di chuyển vừa được đổi kích thước, phần tử đó hiển thị là "moved" (thay đổi không gian quan trọng nhất). Thay đổi nội dung được ưu tiên hơn thay đổi kiểu.

## Cách đối chiếu hoạt động

Trình xem khác biệt đối chiếu trang chiếu và phần tử theo ID nội bộ, không theo vị trí hay nội dung. Điều này có nghĩa là:

- **Sắp xếp lại trang chiếu** không được tính là thay đổi — trình xem nhận biết rằng trang chiếu 3 đã chuyển lên vị trí 1.
- **Sắp xếp lại phần tử** (đưa lên trên cùng / đưa xuống dưới cùng) làm thay đổi `zIndex`, nên hiển thị là thay đổi kiểu.
- **Nhân bản trang chiếu** tạo ra trang chiếu mới với ID mới, nên trang đó hiển thị là "added" (không phải "bản sao đã sửa đổi của").

::: tip
Các chênh lệch số thực nhỏ về vị trí (dưới 0.5px) được bỏ qua để tránh nhiễu do làm tròn khi kéo thả.
:::

## Mẹo

- **Kiểm tra nhanh sau khi chỉnh sửa lớn**: lưu một bản chụp nhanh, thực hiện thay đổi, rồi so sánh để xem lại mọi thứ trước khi trình bày.
- **Xem lại thay đổi của đồng đội**: nếu ai đó đẩy thay đổi lên kho GitHub dùng chung, hãy kéo lịch sử git về và so sánh commit của họ với phiên bản cục bộ của bạn.
- **Tìm lỗi phát sinh**: nếu bài trình chiếu trông khác đi sau khi khôi phục từ bản sao lưu, hãy so sánh để xem phần tử nào đã bị lệch.
