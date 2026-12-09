---
source: 74493ff7b9e5
---

# Lịch sử phiên bản

**Lịch sử** (bên cạnh Chia sẻ) lưu giữ các phiên bản của bài thuyết trình để bạn có thể quay lại, đồng thời cho thấy những gì đã thay đổi giữa phiên bản đó và hiện tại.

## Lưu và khôi phục phiên bản

1. Chọn **Lịch sử**.
2. Nhập tên cho phiên bản nếu muốn (không bắt buộc), rồi nhấp **Lưu**.
3. Để quay lại một phiên bản, nhấp **Khôi phục** bên cạnh phiên bản đó.

Khi khôi phục, bài thuyết trình ngay trước đó được giữ lại thành một phiên bản tên là **Trước khi khôi phục**, nên bạn cũng có thể hoàn tác việc khôi phục.

## Điểm lưu

Bạn không cần lưu phiên bản mới quay lại được. Trong lúc bạn chỉnh sửa, Parallax giữ các **điểm lưu**: trạng thái bài thuyết trình trước khi bạn thay đổi, tối đa một điểm mỗi 10 phút khi bài đang được thay đổi. Các thay đổi của người cùng chỉnh sửa, tác tử AI và ứng dụng máy tính cũng được tính. Mỗi bài thuyết trình giữ 30 điểm lưu gần nhất, và chúng không tính vào số phiên bản bạn có thể lưu. Việc vẽ lên trang chiếu khi đang trình chiếu không tạo điểm lưu.

Để quay lại trạng thái trước đó của bài thuyết trình, mở **Lịch sử**, tìm điểm lưu vào khoảng thời gian đó, rồi nhấp **So sánh** để kiểm tra hoặc **Khôi phục** để quay lại.

Một phiên bản cũng được lưu trước thay đổi đầu tiên của tác tử AI sau một khoảng thời gian, nên bạn cũng có thể hoàn tác các thay đổi của tác tử từ đây (xem [Cộng tác viên AI](./ai-collaborators.md)).

## So sánh phiên bản

So sánh hai phiên bản bất kỳ để thấy chính xác những gì đã thay đổi: trang chiếu nào được thêm hoặc xóa, và phần tử nào được di chuyển, đổi kích thước hoặc cập nhật nội dung.

## Mở phần so sánh

Có hai cách để so sánh phiên bản:

### Từ bản chụp

1. Mở bài thuyết trình trong trình chỉnh sửa.
2. Chọn **Lịch sử**.
3. Bên cạnh mỗi bản chụp đã lưu, nhấp **So sánh**.
4. Trình xem khác biệt mở ra, so sánh bản chụp đó với trạng thái hiện tại của bài thuyết trình.

### Từ lịch sử git

1. Nhấp **Đồng bộ** ở góc trên bên phải trình chỉnh sửa và chọn **Lịch sử Git…**.
2. Bên cạnh mỗi commit, nhấp **So sánh**.
3. Trình xem khác biệt mở ra, so sánh bài thuyết trình tại commit đó với phiên bản hiện tại của bạn.

::: tip
Hãy lưu một bản chụp trước khi thực hiện thay đổi lớn để luôn có mốc so sánh. Bản chụp miễn phí và được tạo tức thì.
:::

## Đọc trình xem khác biệt

Trình xem khác biệt là một hộp thoại chia hai khung:

### Danh sách trang chiếu (khung bên trái)

Mỗi trang chiếu trong bài thuyết trình hiển thị kèm một chấm trạng thái theo màu:

| Màu | Ý nghĩa |
|-------|---------|
| Xanh lá | Trang chiếu được thêm (mới có ở phiên bản hiện tại) |
| Đỏ | Trang chiếu bị xóa (chỉ có ở phiên bản cũ) |
| Vàng hổ phách | Trang chiếu được sửa đổi (phần tử hoặc thuộc tính thay đổi) |
| Xám | Trang chiếu không thay đổi |

Phần đầu hiển thị bản tóm tắt: tổng số trang chiếu được thêm, bị xóa và được sửa đổi.

Nhấp vào trang chiếu bất kỳ trong danh sách để xem chi tiết ở khung bên phải.

### Khung chi tiết (bên phải)

Với **trang chiếu được sửa đổi**, khung này hiển thị hai phần:

**Thuộc tính trang chiếu** — các thay đổi của chính trang chiếu (màu nền, ghi chú người thuyết trình, hiệu ứng chuyển trang, nhãn mục).

**Thay đổi phần tử** — danh sách mọi phần tử được thêm, bị xóa hoặc được sửa đổi. Mỗi mục hiển thị:

- Biểu tượng cho biết loại thay đổi (di chuyển, đổi kích thước, sửa nội dung, đổi kiểu)
- Loại phần tử (văn bản, hình ảnh, hình, v.v.)
- Nhãn trạng thái

Nhấp vào một hàng thay đổi phần tử để mở rộng và xem khác biệt của từng thuộc tính, ví dụ:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Các loại thay đổi

Phần so sánh phân loại thay đổi của phần tử thành các loại sau:

| Trạng thái | Ý nghĩa | Ví dụ |
|--------|---------|---------|
| **added** | Phần tử có ở phiên bản hiện tại nhưng không có ở phiên bản cũ | Thêm một ảnh mới |
| **removed** | Phần tử có ở phiên bản cũ nhưng đã bị xóa | Xóa một hộp văn bản |
| **moved** | Vị trí (x, y) thay đổi | Kéo phần tử sang chỗ mới |
| **resized** | Kích thước (chiều rộng, chiều cao) thay đổi | Kéo giãn ảnh rộng hơn |
| **content-changed** | Nội dung của phần tử được sửa | Đổi văn bản, thay src của ảnh |
| **style-changed** | Thuộc tính hiển thị thay đổi | Độ mờ đục, màu tô, bo góc |

Nếu một phần tử vừa được di chuyển vừa được đổi kích thước, nó hiển thị là "moved" (thay đổi không gian đáng kể nhất). Thay đổi nội dung được ưu tiên hơn thay đổi kiểu.

## Cách đối chiếu hoạt động

Phần so sánh đối chiếu trang chiếu và phần tử theo ID nội bộ, không theo vị trí hay nội dung. Điều này có nghĩa là:

- **Sắp xếp lại trang chiếu** không được tính là thay đổi — phần so sánh nhận ra trang chiếu 3 đã chuyển lên vị trí 1.
- **Sắp xếp lại phần tử** (đưa lên trên cùng / đưa xuống dưới cùng) làm thay đổi `zIndex`, và được hiển thị là thay đổi kiểu.
- **Nhân bản trang chiếu** tạo một trang chiếu mới với ID mới, nên nó hiển thị là "added" (không phải "bản sao đã sửa đổi của").

::: tip
Các chênh lệch số thực nhỏ về vị trí (dưới 0.5px) được bỏ qua để tránh nhiễu do làm tròn khi kéo thả.
:::

## Mẹo

- **Kiểm tra nhanh sau khi sửa nhiều**: lưu một bản chụp, thực hiện thay đổi, rồi so sánh để xem lại mọi thứ trước khi trình chiếu.
- **Xem lại thay đổi của đồng đội**: nếu ai đó đẩy lên kho GitHub dùng chung, hãy kéo lịch sử git về và so sánh commit của họ với phiên bản cục bộ của bạn.
- **Tìm lỗi phát sinh**: nếu bài thuyết trình trông khác đi sau khi khôi phục từ bản sao lưu, hãy so sánh để xem phần tử nào đã bị xê dịch.
