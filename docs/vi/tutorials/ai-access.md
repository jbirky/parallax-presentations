---
source: 023d2b9821ca
---

# Quyền truy cập AI

**Quyền truy cập AI**, trong menu ảnh đại diện trên bảng điều khiển, là nơi bạn xem và kiểm soát các tác tử AI làm việc trên toàn bộ tài khoản của bạn. Tác tử ở đây có thể liệt kê các bài trình chiếu của bạn, tạo bài mới từ một mẫu hoặc một chủ đề, và chỉnh sửa những bài bạn có quyền sửa ngay trước mắt bạn. Quyền truy cập AI là một phần của phiên bản đám mây của Parallax.

Hầu hết các tác tử đăng nhập bằng tài khoản Parallax của bạn: Claude với plugin Parallax, trong claude.ai, ứng dụng máy tính, Cowork hoặc Claude Code, và ChatGPT hoặc một ứng dụng MCP khác qua máy chủ MCP của tài khoản bạn. Hướng dẫn [Tác tử AI](./ai-agents.md) trình bày từng cách. Với một tập lệnh, hoặc một tác tử không thể đăng nhập, bạn hãy tạo mã truy cập AI.

Để chia sẻ một bài trình chiếu với một ứng dụng trò chuyện AI như claude.ai hoặc ChatGPT, hãy dùng [liên kết cộng tác viên AI](./ai-collaborators.md).

## Ứng dụng đã kết nối

Mỗi ứng dụng bạn đăng nhập sẽ hiện trong **Ứng dụng đã kết nối** ở **Quyền truy cập AI**, kèm tên, trang web và thời điểm sử dụng gần nhất. Ứng dụng đã kết nối có thể tạo và chỉnh sửa bài trình chiếu, giống như một mã có quyền **Có thể tạo và chỉnh sửa bài trình chiếu**.

Nhấp vào biểu tượng nguồn bên cạnh một ứng dụng để tắt ứng dụng đó: ứng dụng mất quyền truy cập ngay lập tức, kể cả khi đăng nhập lại. **Cho phép lại** sẽ cấp lại quyền truy cập.

## AI có thể làm gì

Khi đã đăng nhập hoặc dùng mã, AI có mọi công cụ của liên kết cộng tác viên AI, trên bất kỳ bài trình chiếu nào bạn mở được, cùng sáu công cụ khác:

| Công cụ | Chức năng |
|------|--------------|
| `list_decks` | Liệt kê các bài trình chiếu của bạn, những bài được chia sẻ với bạn và của các nhóm của bạn, kèm id |
| `create_deck` | Tạo một bài trình chiếu, để trống theo một chủ đề hoặc từ một mẫu |
| `list_templates` | Liệt kê các mẫu có thể dùng để bắt đầu |
| `list_themes` | Liệt kê các chủ đề, kèm giao diện của từng chủ đề |
| `save_theme` | Lưu giao diện của một bài trình chiếu vào thư viện chủ đề của bạn hoặc của nhóm, để dùng cho các bài khác |
| `submit_plugin` | Gửi một plugin cộng đồng từ kho GitHub của plugin đó để xét duyệt, và cho biết tình trạng các phiên bản |

Mỗi công cụ còn lại xác định bài trình chiếu bằng id hoặc tiêu đề chính xác. AI xem được những gì bạn xem được và chỉnh sửa được những gì bạn sửa được: với bài bạn chỉ có quyền xem, hoặc bài vượt quá giới hạn gói của bạn, AI chỉ đọc được mà không sửa được.

Các thay đổi của AI hiện trong trình soạn thảo ngay khi được thực hiện, dưới tên của ứng dụng hoặc mã trong các ảnh đại diện, và một phiên bản được lưu trước mỗi phiên làm việc trên bài trình chiếu, nên bạn có thể hoàn tác từ **Lịch sử**.

Bài trình chiếu mới được tính vào gói của bạn như mọi bài khác. Khi bạn đã đạt giới hạn gói, AI sẽ bị từ chối thay vì tạo bài mới khiến bài cũ nhất của bạn chuyển sang chỉ đọc.

## Mã truy cập AI

### Tạo mã

1. Trên bảng điều khiển, nhấp vào ảnh đại diện ở góc trên bên phải và chọn **Quyền truy cập AI**.
2. Đặt tên cho mã, chẳng hạn "Tập lệnh phòng thí nghiệm", và chọn thời hạn: 30 ngày, 90 ngày hoặc một năm.
3. Giữ bật **Có thể tạo và chỉnh sửa bài trình chiếu**, hoặc tắt đi để có mã chỉ đọc.
4. Nhấp **Tạo mã**, rồi **Sao chép**.

Mã chỉ hiển thị một lần. Nếu làm mất, hãy tạo mã mới và thu hồi mã cũ.

### Sử dụng mã

Gửi mã đến máy chủ MCP của tài khoản bạn, `https://parallax-presentations.com/mcp`, trong tiêu đề `Authorization: Bearer plx_pat_…`. Ví dụ, trong Claude Code:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

Mọi ứng dụng khách MCP khác có thể gửi tiêu đề đều hoạt động theo cách tương tự.

### Thu hồi mã

Mở lại **Quyền truy cập AI** và nhấp vào biểu tượng thùng rác bên cạnh mã. Tác tử đang dùng mã đó mất quyền truy cập ngay lập tức và biến khỏi các ảnh đại diện.
