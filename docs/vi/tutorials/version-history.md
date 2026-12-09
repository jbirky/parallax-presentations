---
source: a51aa2de9640
---

# Lịch sử phiên bản

**Lịch sử** (bên cạnh Chia sẻ) lưu giữ các phiên bản của bài thuyết trình để bạn có thể quay lại, và cho biết những gì đã thay đổi giữa một phiên bản và hiện tại.

## Lưu và khôi phục phiên bản

1. Chọn **Lịch sử**.
2. Nhập tên cho phiên bản nếu muốn (không bắt buộc), rồi nhấp **Lưu**.
3. Để quay lại một phiên bản, nhấp **Khôi phục** bên cạnh phiên bản đó.

Một phiên bản cũng được tự động lưu trước thay đổi đầu tiên của một tác tử AI sau một khoảng thời gian, nên bạn cũng có thể hoàn tác các thay đổi của tác tử từ đây (xem [Cộng tác viên AI](./ai-collaborators.md)).

## So sánh phiên bản

So sánh hai phiên bản bất kỳ để xem chính xác những gì đã thay đổi: trang chiếu nào được thêm hoặc xóa, và phần tử nào đã di chuyển, đổi kích thước hoặc được cập nhật nội dung.

## Mở phần so sánh

Có hai cách để so sánh phiên bản:

### Từ bản chụp nhanh

1. Mở bài thuyết trình trong trình chỉnh sửa.
2. Chọn **Lịch sử**.
3. Bên cạnh mỗi bản chụp nhanh đã lưu, nhấp **So sánh**.
4. Trình xem khác biệt sẽ mở ra, so sánh bản chụp nhanh đó với trạng thái hiện tại của bài thuyết trình.

### Từ lịch sử git

1. Nhấp **Đồng bộ** ở góc trên bên phải trình chỉnh sửa và chọn **Lịch sử Git…**.
2. Bên cạnh mỗi commit, nhấp **So sánh**.
3. Trình xem khác biệt sẽ mở ra, so sánh bài thuyết trình tại commit đó với phiên bản hiện tại của bạn.

::: tip
Hãy lưu một bản chụp nhanh trước khi thực hiện thay đổi lớn để luôn có điểm so sánh. Bản chụp nhanh miễn phí và được tạo ngay lập tức.
:::

## Đọc trình xem khác biệt

Trình xem khác biệt là một hộp thoại chia hai khung:

### Danh sách trang chiếu (khung bên trái)

Mỗi trang chiếu trong bài thuyết trình hiển thị kèm một chấm trạng thái theo màu:

| Màu | Ý nghĩa |
|-------|---------|
| Xanh lá | Trang chiếu được thêm (mới trong phiên bản hiện tại) |
| Đỏ | Trang chiếu bị xóa (chỉ có trong phiên bản cũ) |
| Hổ phách | Trang chiếu bị sửa đổi (phần tử hoặc thuộc tính đã thay đổi) |
| Xám | Trang chiếu không thay đổi |

Phần đầu hiển thị bản tóm tắt: tổng số trang chiếu được thêm, bị xóa và bị sửa đổi.

Nhấp vào trang chiếu bất kỳ trong danh sách để xem chi tiết ở khung bên phải.

### Khung chi tiết (bên phải)

Với **trang chiếu bị sửa đổi**, khung này hiển thị hai phần:

**Thuộc tính trang chiếu** — các thay đổi của chính trang chiếu (màu nền, ghi chú của người thuyết trình, hiệu ứng chuyển trang, nhãn phần).

**Thay đổi phần tử** — danh sách mọi phần tử đã được thêm, bị xóa hoặc bị sửa đổi. Mỗi mục hiển thị:

- Một biểu tượng cho biết loại thay đổi (di chuyển, đổi kích thước, sửa nội dung, đổi kiểu)
- Loại phần tử (văn bản, hình ảnh, hình, v.v.)
- Một nhãn trạng thái

Nhấp vào dòng thay đổi phần tử bất kỳ để mở rộng và xem khác biệt cụ thể của từng thuộc tính, ví dụ:

```
x: 100 → 250
y: 80 → 80
width: 400 → 600
content changed (45 → 120 chars)
```

## Các loại thay đổi

Trình so sánh phân loại thay đổi của phần tử theo các loại sau:

| Trạng thái | Ý nghĩa | Ví dụ |
|--------|---------|---------|
| **added** | Phần tử có trong phiên bản hiện tại nhưng không có trong phiên bản cũ | Đã thêm một hình ảnh mới |
| **removed** | Phần tử có trong phiên bản cũ nhưng đã bị xóa | Đã xóa một hộp văn bản |
| **moved** | Vị trí (x, y) đã thay đổi | Đã kéo một phần tử sang vị trí mới |
| **resized** | Kích thước (chiều rộng, chiều cao) đã thay đổi | Đã kéo giãn một hình ảnh rộng hơn |
| **content-changed** | Nội dung của phần tử đã được sửa | Đã đổi văn bản, thay src của ảnh |
| **style-changed** | Thuộc tính hiển thị đã thay đổi | Độ mờ đục, màu tô, bo góc viền |

Nếu một phần tử vừa bị di chuyển vừa bị đổi kích thước, phần tử đó sẽ hiển thị là "moved" (thay đổi không gian quan trọng nhất). Thay đổi nội dung được ưu tiên hơn thay đổi kiểu.

## Cách đối chiếu hoạt động

Trình so sánh đối chiếu trang chiếu và phần tử theo ID nội bộ, không theo vị trí hay nội dung. Điều này có nghĩa là:

- **Sắp xếp lại trang chiếu** không được tính là thay đổi — trình so sánh nhận biết trang chiếu 3 đã được chuyển lên vị trí 1.
- **Sắp xếp lại phần tử** (đưa lên trên cùng / đưa xuống dưới cùng) làm thay đổi `zIndex`, nên được hiển thị là thay đổi kiểu.
- **Nhân bản một trang chiếu** tạo ra trang chiếu mới với ID mới, nên trang chiếu đó hiển thị là "added" (không phải "bản sao đã sửa đổi của").

::: tip
Các khác biệt nhỏ về số thực trong vị trí (dưới 0.5px) sẽ được bỏ qua để tránh nhiễu do làm tròn khi kéo thả.
:::

## Mẹo

- **Kiểm tra nhanh sau khi chỉnh sửa lớn**: lưu một bản chụp nhanh, thực hiện thay đổi, rồi so sánh để xem lại mọi thứ trước khi thuyết trình.
- **Xem lại thay đổi của đồng đội**: nếu ai đó đẩy lên kho GitHub dùng chung, hãy kéo lịch sử git về và so sánh commit của họ với phiên bản cục bộ của bạn.
- **Tìm lỗi phát sinh**: nếu bài thuyết trình trông khác đi sau khi khôi phục từ bản sao lưu, hãy so sánh để xem phần tử nào đã bị dịch chuyển.
