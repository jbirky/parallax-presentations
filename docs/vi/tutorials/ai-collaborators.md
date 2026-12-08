---
source: 692eeb26904e
---

# Cộng tác viên AI

Hãy đưa cho một ứng dụng trò chuyện AI, như Claude hoặc ChatGPT, liên kết đến một bài trình chiếu của bạn, và AI sẽ cùng bạn làm việc trên đó trong lúc bạn trò chuyện với nó: "bài nói này còn thiếu gì?", "biến dàn ý của tôi thành các trang chiếu", "viết gọn lại trang 4". AI xuất hiện trong bài trình chiếu như một người chỉnh sửa khác, và các thay đổi của nó hiện ra ngay khi nó thực hiện. Liên kết cộng tác viên AI là một phần của phiên bản đám mây của Parallax.

## Tạo liên kết

1. Mở bài trình chiếu và nhấp **Chia sẻ**, bên cạnh **Trình chiếu** ở góc trên bên phải.
2. Chọn **Liên kết cộng tác viên AI…**.
3. Đặt tên cho liên kết, chẳng hạn "Claude", và chọn thời hạn: 7, 30 hoặc 90 ngày, hoặc không bao giờ hết hạn.
4. Nhấp **Tạo liên kết**, rồi **Sao chép**.

Liên kết chỉ được hiển thị một lần. Nếu bạn làm mất, hãy tạo liên kết mới và thu hồi liên kết cũ.

## Thêm liên kết vào ứng dụng AI

| Ứng dụng | Nơi đặt liên kết |
|-----|---------------------|
| Claude (claude.ai và Claude Desktop) | **Customize › Connectors › Add › Add custom connector**. Dán liên kết và chọn **No sign-in**. |
| Claude Code | `claude mcp add --transport http parallax <link>` |
| ChatGPT (trên web) | **Plugins › + › Add custom MCP server**. Dán liên kết vào **Server URL**, chọn **No authentication** và tạo nó dưới dạng plugin. |
| Ứng dụng khác | Bất kỳ ứng dụng nào nhận máy chủ MCP từ xa qua URL, không cần xác thực. |

Một vài điều cần biết:

- Gói miễn phí của Claude cho phép một connector tùy chỉnh, nên mỗi lần chỉ dùng được một bài trình chiếu.
- Trên các gói Claude Team và Enterprise, chỉ Owner mới có thể thêm connector, và connector được thêm cho mọi người trong tổ chức. Thay vào đó, hãy thêm liên kết vào một tài khoản cá nhân.
- Gói miễn phí của ChatGPT cũng có thể thêm liên kết dưới dạng plugin. Hãy gõ **@** và chọn plugin trong mỗi tin nhắn mà bạn muốn nó dùng. Trên các không gian làm việc Business và Enterprise, chỉ quản trị viên mới có thể thêm plugin.
- Nếu dán liên kết vào tin nhắn trò chuyện, liên kết sẽ mở một trang chứa bài trình chiếu dưới dạng văn bản, AI có thể đọc nhưng không thể kết nối qua đó.

## AI có thể làm gì

Sau khi thêm liên kết, AI có các công cụ để đọc và thay đổi bài trình chiếu:

| Công cụ | Chức năng |
|------|--------------|
| `get_deck` | Đọc dàn ý: số thứ tự, tiêu đề, bố cục, số phút của từng trang, nội dung trên trang, cùng ghi chú dàn ý và ghi chú người trình bày ở dạng ngắn gọn |
| `get_slide` | Đọc đầy đủ một trang: mọi thành phần cùng vị trí và kích thước, văn bản, tác dụng khi nhấp vào, và cảnh báo cho những gì vượt ra ngoài mép trang hoặc chồng lên nhau |
| `get_theme` | Đọc chủ đề: màu sắc, phông chữ và kiểu văn bản, bảng định kiểu của bài trình chiếu với các quy tắc bị lược bỏ, và những gì một bảng định kiểu có thể nhắm tới |
| `render_slide` | Xem một trang dưới dạng hình ảnh, như khi trình chiếu với tất cả các bước được hiện ra, để kiểm tra kết quả các thay đổi của mình |
| `render_deck` | Xem tất cả các trang cùng lúc, ở dạng nhỏ và được đánh số, để rà soát cả bài trình chiếu trong một lần nhìn |
| `check_deck` | Liệt kê các vấn đề trên mọi trang mà không cần vẽ chúng: văn bản vượt ra ngoài mép hoặc chồng lên nhau, trang không có tiêu đề hoặc quá nhiều chữ, chữ quá nhỏ, hình ảnh không có văn bản thay thế, thiếu trích dẫn, ghi chú người trình bày và số phút |
| `show_deck` | Hiển thị trực tiếp bài trình chiếu cho bạn ngay trong cuộc trò chuyện, ở những ứng dụng hỗ trợ (xem bên dưới); ở nơi khác, đưa cho bạn liên kết để mở nó trong trình chỉnh sửa |
| `list_datasets` | Đọc các tập dữ liệu được liên kết với bài trình chiếu (**Công cụ › Tập dữ liệu…**): các cột, kích thước và những hàng đầu tiên |
| `add_slide`, `update_slide` | Thêm một trang theo một bố cục, hoặc thay đổi một trang: bố cục, tiêu đề, tiêu đề phụ và văn bản nội dung, ghi chú người trình bày, số phút và nền |
| `move_slide`, `delete_slide` | Di chuyển hoặc xóa một trang |
| `add_element`, `update_element`, `delete_element` | Thêm hộp văn bản, hình dạng, đồ thị, phương trình, bảng, khối mã, hình LaTeX hoặc TikZ, dòng thời gian, khảo sát khán giả, nhúng HTML hoặc sơ đồ; di chuyển, đổi kích thước hoặc xóa bất kỳ thành phần nào; thay đổi nội dung của một thành phần |
| `add_image`, `request_upload` | Thêm hình ảnh kèm văn bản thay thế: từ một địa chỉ web công khai, dưới dạng một tệp nhỏ do AI tự tạo, hoặc từ một tệp được gửi tới địa chỉ tải lên dùng một lần (Claude Code gửi tệp bằng `curl`). Hình ảnh được lưu cùng các tệp tải lên của bài trình chiếu, trong bộ nhớ của chủ sở hữu. Một tệp dữ liệu được gửi theo cách tương tự sẽ trở thành tập dữ liệu |
| `add_dataset` | Thêm dữ liệu (CSV, TSV hoặc JSON) làm một trong các tập dữ liệu của bạn, được liên kết với bài trình chiếu để các đồ thị vẽ từ đó. Công cụ này không bao giờ thay thế tập dữ liệu của bạn: một tên bạn đã dùng sẽ được thêm `_2` |
| `get_element_guide` | Đọc cách mô tả một đồ thị hoặc sơ đồ: các trường, mẫu và một ví dụ |
| `update_outline` | Thay đổi ghi chú dàn ý, số phút và phần của một trang, không bao giờ thay đổi nội dung trên trang |
| `update_deck` | Thay đổi tiêu đề, chủ đề, phông chữ, kiểu văn bản (cỡ chữ của tiêu đề trang, đề mục và văn bản nội dung, cùng phông chữ và độ đậm của đề mục), màu sắc và bảng định kiểu riêng của bài trình chiếu (như các thẻ Tùy chỉnh và CSS của bảng Chủ đề thiết lập), hiệu ứng chuyển trang và thời lượng bài nói |
| `import_beamer` | Chuyển mã nguồn LaTeX Beamer thành các trang, như **Tệp › Nhập › LaTeX Beamer…**, kèm các tài liệu tham khảo được trích dẫn |
| `apply_edits` | Thực hiện nhiều thay đổi trên cùng lúc, hoặc tất cả hoặc không gì cả |

AI điền nội dung vào các trang thông qua bố cục của chúng, nên văn bản nằm đúng vị trí trong bố cục và tự thu nhỏ cho vừa. AI viết bằng Markdown, dùng `$…$` cho công thức toán và `[@key]` cho trích dẫn. Nét vẽ tay bạn tạo khi trình chiếu và các lần tập dượt của bạn không bao giờ bị đọc hay thay đổi.

Ngoài văn bản, AI có thể thêm và thay đổi đồ thị (2D và 3D, thanh trượt, trường vectơ và dữ liệu từ các tập dữ liệu của bạn), phương trình có các phần được chú thích, bảng, mã, hình LaTeX và TikZ, dòng thời gian, trình xem ảnh (phóng to sâu và so sánh), nhúng HTML với JavaScript của riêng bạn (chẳng hạn một biểu đồ JSXGraph hoặc D3), sơ đồ mạch điện, Feynman, logic, lực tác dụng, Venn, giản đồ thời gian, tia sáng, hình học và mạng nơ-ron, biểu đồ Gantt, ký hiệu âm nhạc, bảng tuần hoàn và hàm điều hòa cầu. Các đồ thị và sơ đồ của AI được kiểm tra giống như trình chỉnh sửa của chúng kiểm tra, nên lỗi sẽ được phát hiện trước khi đến trang chiếu, và AI có thể xem một trang để biết kết quả ra sao. Sơ đồ thường bắt đầu từ chính những mẫu mà trình chỉnh sửa của chúng cung cấp.

Một nhúng HTML do AI viết sẽ chạy tách biệt với phần còn lại của bài trình chiếu, giống như một nhúng bạn tự dán vào. AI có thể thêm hình ảnh, nhưng không thể thêm video, phân tử hay plugin; nó sẽ mô tả những thứ đó để bạn tự thêm. Tuy vậy, AI có thể di chuyển và đổi kích thước chúng. Việc thay đổi một hộp văn bản sẽ thay thế toàn bộ văn bản trong đó, nên màu sắc và cỡ chữ bạn đã đặt thủ công bên trong sẽ mất.

## Theo dõi AI làm việc

Trong khi AI làm việc, nó xuất hiện trong dãy ảnh đại diện ở đầu trình chỉnh sửa, với tên của liên kết và biểu tượng robot, trên trang mà nó đang làm. Nhấp vào đó để chuyển đến trang ấy. Các thành phần AI vừa thay đổi được viền kèm tên của nó. AI rời khỏi dãy ảnh đại diện hai phút sau khi dừng làm việc.

Các thay đổi của AI đến mọi bản đang mở của bài trình chiếu ngay lập tức, giống như thay đổi của những người chỉnh sửa khác.

Bạn cũng có thể theo dõi ngay trong cuộc trò chuyện. Ở những ứng dụng hiển thị MCP Apps, trong đó có claude.ai và ChatGPT, lệnh `show_deck` của AI sẽ mở bài trình chiếu trong một trình xem bên dưới tin nhắn của nó. Vài giây sau mỗi thay đổi, trình xem tải lại tại trang mà AI vừa thay đổi. Bỏ chọn **Theo dõi thay đổi** để ở lại trang bạn đang xem. AI được cho biết bạn đang xem trang nào, nên "rút ngắn tiêu đề này" có nghĩa là trang đó. **Mở trong trình chỉnh sửa** mở bài trình chiếu trong Parallax, và **Toàn màn hình** lấp đầy cửa sổ trò chuyện, nếu ứng dụng cho phép. Trình xem hiển thị bài trình chiếu như khi trình chiếu, từ một liên kết hết hiệu lực sau nửa giờ; trình xem sẽ tự lấy liên kết mới. Trình xem ngừng theo dõi thay đổi nếu liên kết bị thu hồi.

Một số ứng dụng không cho phép trình xem hiển thị các trang từ parallax-presentations.com trong cuộc trò chuyện; Claude không cho phép điều này với hầu hết các connector bạn tự thêm. Khi đó, trình xem tự vẽ bài trình chiếu từ cùng các tệp ấy. Những thành phần hiển thị một trang khác trong khung, như plugin và trang web nhúng, sẽ để trống ở đó; **Mở trong trình chỉnh sửa** sẽ hiển thị chúng.

- **Hoàn tác một phiên làm việc.** Trước thay đổi đầu tiên của AI sau nửa giờ không có thay đổi nào, một phiên bản có tên "Trước các chỉnh sửa của Claude" (theo tên của liên kết) sẽ được lưu. Để hoàn tác phiên làm việc, hãy khôi phục phiên bản đó trong **Lịch sử**. Mỗi bài trình chiếu giữ năm phiên bản loại này gần nhất.
- **Nội dung bạn đang gõ là của bạn.** AI không thể thay đổi một hộp văn bản bạn đang gõ, hay một thành phần mà bạn đang mở trình chỉnh sửa của nó. AI được cho biết ai đang giữ thành phần đó, nên nó có thể chờ hoặc làm việc khác.

## Quản lý liên kết

Chọn lại **Chia sẻ › Liên kết cộng tác viên AI…** để xem mọi liên kết đến bài trình chiếu, thời điểm mỗi liên kết hết hạn và lần cuối được sử dụng.

| Để | Hãy làm như sau |
|----|---------|
| Gia hạn liên kết thêm 30 ngày | Nhấp nút gia hạn của liên kết. Liên kết vẫn giữ nguyên. |
| Vô hiệu hóa một liên kết | Nhấp nút thu hồi của liên kết. Ứng dụng AI mất quyền truy cập ngay lập tức. |

Một bài trình chiếu có thể có tối đa 10 liên kết. Chỉ chủ sở hữu mới có thể tạo, gia hạn hoặc thu hồi liên kết; người chỉnh sửa không nhìn thấy chúng.

## Giữ liên kết riêng tư

Bất kỳ ai có liên kết đều có thể đọc và thay đổi bài trình chiếu thông qua nó, vì vậy hãy xem liên kết như một mật khẩu. Đừng dán nó ở bất kỳ nơi công khai nào, và hãy thu hồi khi bạn dùng xong. Liên kết có thời hạn là lựa chọn an toàn hơn.

Nếu ứng dụng AI báo rằng liên kết không hoạt động, nghĩa là liên kết đã bị thu hồi hoặc đã hết hạn, hoặc bài trình chiếu đã bị xóa. Hãy tạo liên kết mới.
