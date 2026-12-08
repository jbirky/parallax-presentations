---
source: e8f725945a2a
---

# Tác tử AI: Claude và MCP

Một tác tử AI có thể xây dựng bài thuyết trình trong Parallax ngay trước mắt bạn: nó cùng bạn lên kế hoạch, thêm các slide kèm sơ đồ, công thức toán và ghi chú người trình bày, rồi xem lại từng slide nó đã thay đổi. Tác tử chạy trong ứng dụng AI của chính bạn, bằng gói đăng ký của bạn; Parallax cung cấp cho nó các công cụ để đọc và thay đổi bài trình chiếu thông qua một máy chủ MCP. Tác tử AI có trong phiên bản đám mây của Parallax.

Có bốn cách để kết nối một tác tử:

| Bạn dùng | Kết nối bằng | Tác tử làm việc trên |
|---------|--------------|--------------------|
| Claude: claude.ai, ứng dụng máy tính, Cowork hoặc Claude Code | Plugin Parallax, bằng cách đăng nhập | Toàn bộ tài khoản của bạn |
| ChatGPT hoặc ứng dụng MCP khác | Máy chủ MCP của tài khoản bạn, `/mcp`, bằng cách đăng nhập | Toàn bộ tài khoản của bạn |
| Một script, hoặc tác tử không thể đăng nhập | `/mcp` và một token truy cập AI | Toàn bộ tài khoản của bạn |
| Claude hoặc ChatGPT, cho một bài trình chiếu | Một [liên kết cộng tác viên AI](./ai-collaborators.md) | Một bài trình chiếu |

Hướng dẫn này thiết lập cách thứ nhất, sau đó trình bày các cách còn lại. Dù bạn dùng cách nào, tác tử cũng xuất hiện trong các ảnh đại diện của bài trình chiếu, các thay đổi của nó hiện ra ngay khi được thực hiện, và một phiên bản được lưu trước khi nó bắt đầu, để bạn có thể hoàn tác công việc của nó từ **Lịch sử**.

## 1. Thêm plugin

Plugin kết nối Claude với tài khoản của bạn và hướng dẫn Claude cách xây dựng một bài thuyết trình. Bạn đăng nhập bằng tài khoản Parallax: không cần tạo hay dán token nào.

### Trong claude.ai, ứng dụng máy tính hoặc Cowork

1. Mở **Customize › Plugins › Add › Add marketplace**, nhập `jbirky/parallax-agent`, rồi thêm plugin **parallax**.
2. Trên thẻ **Connectors** của plugin, nhấp **Connect**. Trang đăng nhập Parallax mở ra: hãy đăng nhập, rồi cho phép Claude sử dụng tài khoản của bạn.
3. Các skill cần chức năng thực thi mã, nằm trong **Settings › Capabilities**.

Plugin bạn thêm trên claude.ai cũng xuất hiện trong Claude Code.

### Trong Claude Code

Thêm marketplace của plugin và cài đặt plugin:

```text
/plugin marketplace add jbirky/parallax-agent
/plugin install parallax@parallax-agent
```

Sau đó chạy `/mcp`, chọn `plugin:parallax:parallax` và chọn **Authenticate**. Trang đăng nhập Parallax mở ra trong trình duyệt: hãy đăng nhập, rồi cho phép Claude Code sử dụng tài khoản của bạn. Kiểm tra kết nối:

```text
/parallax:connect
```

Claude sẽ cho biết nó thấy bao nhiêu bài trình chiếu, hoặc vấn đề là gì và cách khắc phục.

## 2. Xây dựng bài thuyết trình

Hãy yêu cầu một bài thuyết trình kèm chủ đề, thời lượng và đối tượng người nghe. Trong Claude Code và Cowork có sẵn một lệnh cho việc này:

```text
/parallax:new-talk an introduction to RC filters for second-year students, 15 minutes
```

Trong claude.ai, hãy yêu cầu bằng lời: "Tạo bài giới thiệu 15 phút về mạch lọc RC cho sinh viên năm hai."

Claude làm việc như một người trình bày cẩn thận:

1. Nó hỏi về bất cứ điều gì nó cần mà bạn chưa nói, chẳng hạn đối tượng người nghe hoặc thời lượng.
2. Nó đề xuất một dàn ý: tiêu đề các slide chia theo phần, mỗi slide có số phút, cộng lại bằng thời lượng bài thuyết trình. Sau đó nó dừng lại và chờ bạn.
3. Khi bạn duyệt hoặc chỉnh sửa dàn ý, nó tạo bài trình chiếu với giao diện phù hợp với chủ đề và gửi bạn liên kết để mở trong trình soạn thảo.
4. Nó thêm các slide theo bố cục của chúng, kèm ghi chú dàn ý, số phút, các phần và ghi chú người trình bày, đồng thời dựng sơ đồ, đồ thị và phương trình dưới dạng phần tử Parallax, không phải hình ảnh.
5. Nó kết xuất từng slide đã hoàn thành và sửa những chỗ bị tràn, chồng lấn hoặc quá nhỏ để đọc.

Mở liên kết để xem các slide lần lượt xuất hiện. Bạn vẫn có thể tiếp tục chỉnh sửa trong lúc Claude làm việc: hộp văn bản bạn đang gõ vẫn thuộc về bạn cho đến khi bạn gõ xong.

## 3. Biến một bài báo thành bài thuyết trình

Hãy đưa mã hoặc liên kết arXiv, hoặc đường dẫn tới một tệp PDF hay thư mục mã nguồn LaTeX, kèm thời lượng:

```text
/parallax:from-paper 2305.16790 12 minutes, for my group meeting
```

Trong Claude Code và Cowork, một tác tử `paper-reader` tự đọc bài báo, nên phần văn bản dài không chiếm chỗ trong cuộc trò chuyện của bạn, và chuyển các hình có khả năng được dùng trong bài thuyết trình sang tệp PNG; trong claude.ai, Claude đọc bài báo ngay trong cuộc trò chuyện. Sau đó Claude cho bạn xem luận điểm và các kết quả chính của bài báo, cùng dàn ý nó đề xuất. Khi bạn duyệt, Claude xây dựng bài thuyết trình với chính các hình của bài báo được tải lên slide kèm ghi nguồn, cùng các phương trình then chốt. Nó xem lại toàn bộ bài trình chiếu đã hoàn thành, sửa những gì cần sửa, và cho bạn biết hình nào có thể cần cắt xén và những gì nó đã lược bỏ.

::: warning
Các hình thuộc về tác giả của bài báo. Trước khi chia sẻ bài thuyết trình công khai, hãy kiểm tra giấy phép của bài báo: arXiv hiển thị giấy phép trên trang tóm tắt. Claude sẽ cho bạn biết giấy phép khi tìm thấy, và những hình nào mà bài báo cho biết được tái bản với sự cho phép của nhà xuất bản.
:::

## 4. Xem xét một bài trình chiếu

```text
/parallax:review my thesis defense, focus on the figures
```

Claude tìm bài trình chiếu theo tiêu đề (hoặc lấy bài bạn thay đổi gần nhất), kiểm tra từng slide, xem toàn bộ bài trình chiếu trong một hình, rồi trả về những điểm cần sửa, xếp theo mức độ quan trọng, kèm số thứ tự slide. Việc xem xét không bao giờ thay đổi bài trình chiếu. Hãy yêu cầu Claude thực hiện những chỉnh sửa bạn đồng ý.

## Yêu cầu bằng lời của bạn

Các lệnh chỉ là lối tắt. Bạn cũng có thể yêu cầu trực tiếp, và Claude sẽ dùng các skill của plugin khi phù hợp:

- "Biến ghi chú của tôi trong talk.md thành bài thuyết trình hội nghị 12 phút."
- "Thêm sơ đồ Feynman cho tán xạ Compton vào slide 4."
- "Ở slide 11, chú thích phương trình, mỗi lần nhấp một số hạng."
- "Vẽ results.csv thành đồ thị ở slide 6."
- "Làm cho bài giảng của tôi trông giống một bài trình chiếu Beamer."

## Plugin gồm những gì

| Thành phần | Chức năng |
|------|--------------|
| `/parallax:new-talk` | Một bản mô tả, một dàn ý kèm số phút, rồi các slide, đã được kiểm tra |
| `/parallax:from-paper` | Một bài thuyết trình từ bài báo arXiv, tệp PDF hoặc mã nguồn LaTeX, với chính các hình của bài báo |
| `/parallax:review` | Xem xét toàn bộ một bài trình chiếu và xếp hạng những điểm cần sửa |
| `/parallax:theme` | Thiết kế giao diện từ một mô tả, một thương hiệu, một hình ảnh hoặc một trang web, kiểm tra trên các slide của bạn và lưu vào thư viện giao diện của bạn |
| `/parallax:new-plugin` | Khởi tạo một plugin cộng đồng, tức một loại phần tử slide mới, từ mẫu, và gửi đi xét duyệt khi bạn sẵn sàng |
| `/parallax:connect` | Kiểm tra kết nối và hướng dẫn cách khắc phục |
| `building-a-talk` | Quy trình: đối tượng người nghe, dàn ý, bố cục, ghi chú người trình bày, kiểm tra |
| `paper-to-talk`, `paper-reader` | Đọc bài báo thành bản mô tả bài thuyết trình và đưa các hình của bài báo lên slide kèm ghi nguồn |
| `scientific-figures`, `figure-builder` | Biến dữ liệu, script vẽ đồ thị hoặc hình matplotlib (SVG hoặc PDF) của bạn thành đồ thị động, hoặc thành hình ảnh khi không thể |
| `diagrams` | Chọn phần tử có sẵn phù hợp với chủ đề: đồ thị, mạch điện, Feynman, logic, sơ đồ lực, Venn, giản đồ thời gian, Gantt, sơ đồ tia sáng, ký hiệu âm nhạc, hình học, TikZ |
| `math-and-notation` | Công thức toán trong dòng, phương trình có chú thích, các bước dẫn giải và hóa học |
| `deck-themes`, `theme-designer` | Chọn giao diện phù hợp với chủ đề và đối tượng người nghe, điều chỉnh màu sắc, phông chữ và stylesheet, thiết kế phong cách từ một mẫu tham chiếu có kiểm tra độ tương phản, và lưu vào thư viện giao diện của bạn |
| `beamer-migration` | Chuyển bài thuyết trình LaTeX Beamer sang Parallax: nhập bài, đưa các hình vào, và sửa những gì không được chuyển sang |
| `parallax-plugins`, `plugin-developer` | Xây dựng plugin cộng đồng từ mẫu, kiểm tra theo các quy tắc của Parallax, và gửi đi xét duyệt |
| `review-a-deck`, `deck-reviewer` | Kiểm tra từng slide, xem toàn bộ bài trình chiếu, xếp hạng các điểm cần sửa |

Các skill hoạt động ở mọi nơi. Các lệnh `/parallax:`, các tác tử (`paper-reader`, `figure-builder`, `deck-reviewer`, `theme-designer`, `plugin-developer`) và cổng kết xuất chạy trong Claude Code và Cowork; trong claude.ai, Claude tự làm công việc của các tác tử ngay trong cuộc trò chuyện.

Plugin là mã nguồn mở, theo giấy phép MIT: [github.com/jbirky/parallax-agent](https://github.com/jbirky/parallax-agent).

### Cổng kết xuất

Khi Claude kết thúc một lượt sau khi thay đổi slide mà chưa xem lại chúng kể từ đó, plugin sẽ yêu cầu nó quay lại một lần để kết xuất các slide đã thay đổi. Để tắt tính năng này, hãy đặt `PARALLAX_RENDER_GATE=off` trong môi trường mà Claude Code khởi chạy.

## Không dùng plugin: máy chủ MCP

Máy chủ MCP của tài khoản bạn nằm tại `https://parallax-presentations.com/mcp`. Ứng dụng hỗ trợ đăng nhập vào máy chủ MCP chỉ cần địa chỉ đó: hãy thêm nó làm connector, và đăng nhập vào Parallax khi ứng dụng yêu cầu. Tác tử nhận được các công cụ giống như khi dùng plugin, nhưng không có các skill của plugin, vì vậy hãy nói rõ hơn về điều bạn muốn: dàn ý trước, mỗi slide một luận điểm, kết xuất từng slide nó thay đổi.

Trong ChatGPT, các connector có thể thay đổi dữ liệu chỉ dành cho không gian làm việc Business và Enterprise, do quản trị viên thêm vào: một máy chủ MCP tùy chỉnh với địa chỉ đó, và dùng OAuth để xác thực. Trong claude.ai, plugin là cách tốt hơn, nhưng chỉ riêng địa chỉ cũng dùng được làm connector tùy chỉnh, trong **Customize › Connectors › Add › Add custom connector**.

### Với token truy cập AI

Đối với một script, hoặc tác tử không thể đăng nhập, hãy tạo một token truy cập AI:

1. Trên bảng điều khiển, nhấp vào ảnh đại diện ở góc trên bên phải và chọn **Truy cập AI**.
2. Đặt tên cho token và chọn thời hạn: 30 ngày, 90 ngày hoặc một năm.
3. Giữ **Có thể tạo và thay đổi bài trình chiếu** ở trạng thái bật. Nếu tắt, token chỉ có quyền đọc.
4. Nhấp **Tạo token**, rồi **Sao chép**. Token chỉ hiển thị một lần.

Gửi token trong header `Authorization: Bearer plx_pat_…`. Ví dụ, trong Claude Code:

```bash
claude mcp add --transport http parallax https://parallax-presentations.com/mcp \
  --header "Authorization: Bearer plx_pat_…"
```

[Truy cập AI](./ai-access.md) có thêm thông tin về token, chẳng hạn token có thể truy cập những gì và cách thu hồi token.

Máy chủ mô tả các công cụ của nó cho tác tử. Trong số đó có:

| Công cụ | Chức năng |
|-------|--------------|
| `list_decks`, `create_deck`, `list_templates`, `list_themes` | Tìm các bài trình chiếu của bạn, hoặc tạo bài mới từ một mẫu hoặc với một giao diện |
| `get_deck`, `get_slide`, `get_theme` | Đọc dàn ý, toàn bộ một slide, hoặc giao diện |
| `add_slide`, `update_slide`, `update_outline`, `apply_edits` | Thêm và điền nội dung slide theo bố cục, lên kế hoạch số phút và các phần, thực hiện nhiều thay đổi cùng lúc |
| `add_element`, `get_element_guide` | Thêm đồ thị, phương trình, bảng, mã, TikZ, nội dung nhúng HTML và sơ đồ |
| `request_upload`, `add_image`, `add_dataset` | Gửi hình ảnh và tệp dữ liệu từ máy tính của tác tử |
| `import_plot` | Biến hình lưu từ matplotlib (SVG hoặc PDF) thành đồ thị động từ dữ liệu của nó, theo từng lớp |
| `check_deck`, `render_slide`, `render_deck` | Tìm vấn đề trên mọi slide, và xem các slide như khi trình chiếu |
| `save_theme`, `submit_plugin` | Lưu phong cách của một bài trình chiếu vào thư viện giao diện; gửi một plugin cộng đồng đi xét duyệt |

## Trong Claude hoặc ChatGPT: một bài trình chiếu

Để làm việc trên một bài trình chiếu trong ứng dụng trò chuyện, hãy mở bài đó, nhấp **Chia sẻ**, chọn **Liên kết cộng tác viên AI…**, rồi thêm liên kết vào ứng dụng làm connector. [Cộng tác viên AI](./ai-collaborators.md) có các bước cho từng ứng dụng. Liên kết chỉ truy cập được bài trình chiếu đó và không cần đăng nhập.

## Luôn nắm quyền kiểm soát

- **Ứng dụng đã kết nối:** mỗi ứng dụng bạn đăng nhập đều hiển thị trong **Truy cập AI**, mục **Ứng dụng đã kết nối**, kèm thời điểm sử dụng gần nhất. Ứng dụng đã kết nối có thể tạo và thay đổi bài trình chiếu.
- **Hoàn tác:** một phiên bản được lưu trước mỗi phiên thay đổi, đặt tên theo ứng dụng hoặc token, chẳng hạn "Trước các chỉnh sửa của Claude". Khôi phục phiên bản đó từ **Lịch sử**.
- **Chỉ đọc:** token được tạo mà không bật **Có thể tạo và thay đổi bài trình chiếu** có thể đọc nhưng không thể thay đổi bài trình chiếu của bạn.
- **Giới hạn gói:** mỗi bài trình chiếu mới được tính vào gói của bạn. Khi đạt giới hạn, tác tử sẽ bị từ chối thay vì tạo một bài khiến bài trình chiếu cũ nhất của bạn chuyển sang chỉ đọc.
- **Tắt:** trong **Truy cập AI**, nhấp biểu tượng nguồn bên cạnh một ứng dụng đã kết nối, hoặc biểu tượng thùng rác bên cạnh một token. Tác tử mất quyền truy cập ngay lập tức và rời khỏi các ảnh đại diện. **Cho phép lại** cho phép ứng dụng truy cập trở lại.
- **Những gì chưa thể thêm:** video, phân tử và plugin. Tác tử sẽ để lại ghi chú trên slide để bạn tự thêm trong trình soạn thảo.

## Khắc phục sự cố

| Điều gì xảy ra | Cách xử lý |
|--------------|------------|
| Các công cụ Parallax không xuất hiện trong Claude Code, hoặc `/parallax:connect` yêu cầu đăng nhập | Chạy `/mcp`, chọn `plugin:parallax:parallax` và chọn **Authenticate** |
| Claude trong claude.ai không dùng Parallax | Mở thẻ **Connectors** của plugin và kiểm tra xem Parallax đã được kết nối chưa |
| Một ứng dụng báo Parallax đã tắt nó | Bạn đã tắt ứng dụng đó trong **Truy cập AI**. Nhấp **Cho phép lại** bên cạnh ứng dụng tại đó |
| Token không hoạt động | Token đã hết hạn, bị thu hồi hoặc bị nhập sai. Hãy tạo token mới |
| Token có thể đọc nhưng không thể thay đổi bài trình chiếu | Token được tạo mà không bật **Có thể tạo và thay đổi bài trình chiếu**. Hãy tạo token mới và bật tùy chọn này |
| Một thay đổi bị từ chối vì có người đang gõ | Có người đang chỉnh sửa hộp văn bản đó. Tác tử sẽ thử lại sau hoặc làm việc trên slide khác |
| Bài trình chiếu mới bị từ chối | Bạn đã đạt giới hạn của gói. Hãy xóa một bài bạn không còn cần, hoặc yêu cầu tác tử làm việc trên một bài có sẵn |
