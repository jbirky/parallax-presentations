---
source: 16e0c5ce3a48
---

# Xuất và chia sẻ

Parallax hỗ trợ nhiều định dạng xuất để bạn có thể chia sẻ bài trình chiếu trong mọi tình huống: trực tuyến trên web, ngoại tuyến tại hội nghị hoặc nhúng vào tài liệu.

## Xuất HTML (độc lập)

Tùy chọn xuất HTML mặc định tạo ra một **tệp `.html` độc lập**, tải reveal.js và các tài nguyên khác từ CDN.

- Mở bài trình chiếu trong trình soạn thảo.
- Chọn **Tệp › Xuất › HTML**.
- Lưu tệp `.html` vào máy tính.
- Mở tệp bằng bất kỳ trình duyệt nào để trình chiếu.

::: tip
HTML độc lập là định dạng có dung lượng nhỏ nhất vì tài nguyên được tải từ CDN khi chạy. Hãy dùng định dạng này khi bạn chắc chắn có kết nối internet.
:::

## HTML ngoại tuyến

HTML ngoại tuyến nhúng toàn bộ CSS, JavaScript và phông chữ bên ngoài vào tệp, nhờ đó tệp hoạt động **mà không cần kết nối internet**.

- Chọn **Tệp › Xuất › HTML ngoại tuyến**.
- Quá trình xuất sẽ tải mọi tài nguyên từ CDN và nhúng chúng vào tệp. Việc này có thể mất vài giây.
- Tệp tạo ra là tệp độc lập, có thể sao chép vào USB hoặc gửi qua email.

::: tip
Hãy dùng HTML ngoại tuyến khi trình bày tại hội nghị có Wi-Fi không ổn định, hoặc khi phát slide cho học sinh, sinh viên.
:::

## Xuất một slide thành HTML

Chọn **Tệp › Xuất › Slide này thành HTML** để chỉ tải xuống slide hiện tại dưới dạng một trang riêng.

## Kèm chú thích

Nếu bạn đã vẽ lên slide trong lúc trình chiếu, **Tệp › Xuất › Kèm chú thích…** sẽ xuất bài trình chiếu cùng nét vẽ của một phiên trình chiếu (xem [Vẽ lên slide](./drawing-on-slides.md)).

## PDF

Xuất **tệp PDF sẵn sàng để in** bằng hộp thoại in của trình duyệt, áp dụng các kiểu in của reveal.js.

- Chọn **Tệp › Xuất › PDF**.
- Trình soạn thảo mở một chế độ xem tối ưu cho in trong thẻ mới, với tất cả các phân đoạn được hiển thị đầy đủ.
- Nhấn **Ctrl+P** (hoặc Cmd+P) và chọn "Lưu dưới dạng PDF" trong hộp thoại in.
- Đặt lề thành "Không có" để có kết quả tốt nhất.

::: warning
Xuất PDF phụ thuộc vào bộ máy in của trình duyệt. Bố cục phức tạp, phông chữ tùy chỉnh hoặc sơ đồ TikZ có thể hiển thị hơi khác so với trên màn hình. Hãy kiểm tra bản xem trước khi in trước khi hoàn tất.
:::

## PPTX (PowerPoint)

Xuất **tệp `.pptx` tương thích với PowerPoint** để chỉnh sửa trong Microsoft Office, Google Slides hoặc LibreOffice Impress.

- Chọn **Tệp › Xuất › PowerPoint (.pptx)**.
- Văn bản, hình ảnh và hình dạng cơ bản được xuất thành các thành phần PowerPoint có thể chỉnh sửa.
- Ảnh giữ nguyên cách cắt và cách căn vừa khung. Ảnh liên kết từ trang web khác có thể không cho phép sao chép; trình soạn thảo sẽ liệt kê những ảnh bị bỏ qua. Hãy tải các ảnh đó lên bài trình chiếu.
- Các thành phần phức tạp như khối LaTeX được chuyển thành hình ảnh trong tệp PPTX.

## Liên kết chia sẻ

Tạo **URL chia sẻ** để người khác có thể mở và xem bài trình chiếu ngay trong trình duyệt, không cần cài đặt gì.

- Nhấp **Chia sẻ** (bên cạnh **Trình chiếu**) → **Liên kết chia sẻ…**.
- Nhấp **Bật chia sẻ**, sau đó nhấp vào liên kết để sao chép. Bất kỳ ai có liên kết đều có thể xem bài trình chiếu ở chế độ trình chiếu, chỉ đọc.
- **Tắt chia sẻ** sẽ vô hiệu hóa liên kết. Khi chia sẻ lại, một liên kết mới sẽ được tạo.
- Để cho phép người khác chỉnh sửa, hãy chọn **Chia sẻ** → **Người chỉnh sửa…** và gửi cho họ liên kết mời (xem [Cùng chỉnh sửa với người khác](./editing-with-others.md)).

::: tip
Tính năng chia sẻ chỉ có trong phiên bản đám mây tại parallax-presentations.com. Phiên bản tự lưu trữ và ứng dụng máy tính giữ mọi dữ liệu trên máy của bạn, vì vậy hãy chia sẻ tệp HTML đã xuất từ các phiên bản này.
:::

## Đồng bộ và lưu trữ với GitHub

Đẩy bài trình chiếu lên **kho GitHub** và lưu trữ miễn phí bằng **GitHub Pages**, không cần thiết lập dịch vụ lưu trữ riêng.

### Thiết lập GitHub

1. Mở một bài trình chiếu bất kỳ, nhấp **Đồng bộ** ở góc trên bên phải (bên cạnh **Chia sẻ**) và chọn **GitHub…**.
2. Nhập **chủ sở hữu kho** (tên người dùng hoặc tổ chức của bạn) và **tên kho**.
3. Tạo một [Personal Access Token](https://github.com/settings/tokens) với phạm vi `repo` và dán vào trường token.
4. Nếu dùng tên miền riêng, bạn có thể đặt **URL Pages** (ví dụ: `https://yoursite.com/presentations`). Nếu để trống, giá trị mặc định là `https://<owner>.github.io/<repo>`.
5. Nhấp **Lưu cài đặt**.

Cấu hình này chỉ cần lưu một lần và được dùng lại cho tất cả bài trình chiếu của bạn.

### Đẩy bài trình chiếu

1. Chọn **Đồng bộ › GitHub…**, nhập thông điệp commit (không bắt buộc) và nhấp **Đẩy lên GitHub**.
2. Parallax xuất tệp `presentation.html` độc lập và tệp gốc `presentation.json` vào một thư mục đặt theo tiêu đề bài trình chiếu. Nét vẽ bạn tạo khi trình chiếu không được đưa vào.
3. Tất cả hình ảnh và tài nguyên dùng trong bài trình chiếu được tải lên cùng tệp HTML vào thư mục con `assets/`.
4. Tệp `README.md` ở thư mục gốc của kho được tự động tạo, chứa liên kết đến tất cả bài trình chiếu bạn đã đẩy lên.

Mỗi lần đẩy sẽ tạo một commit mới, nhờ đó bạn có đầy đủ lịch sử phiên bản của mọi bài trình chiếu trong kho.

### Lưu trữ trên GitHub Pages

Sau khi đẩy lên, bạn có thể đưa bài trình chiếu lên mạng như một trang web bằng GitHub Pages:

1. Mở kho của bạn trên GitHub → **Settings → Pages**.
2. Trong mục **Source**, chọn nhánh (thường là `main`) và thư mục (`/ (root)`).
3. Nhấp **Save**. GitHub sẽ xuất bản trang của bạn trong vòng một đến hai phút.
4. Bài trình chiếu của bạn giờ đã có tại `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

Tệp `README.md` được tạo tự động chứa liên kết trực tiếp đến từng bài trình chiếu. Bạn có thể chia sẻ các liên kết này với bất kỳ ai. Chúng mở ngay trên mọi trình duyệt mà không cần đăng nhập hay cài phần mềm.

::: tip
Nếu một kho chứa nhiều bài trình chiếu, mỗi bài sẽ có thư mục riêng. Bạn có thể đẩy bao nhiêu bài tùy ý, mục lục trong README sẽ tự động cập nhật sau mỗi lần đẩy.
:::

### Lịch sử phiên bản từ GitHub

Parallax cũng có thể lấy lịch sử commit từ GitHub để bạn duyệt và khôi phục các phiên bản trước của bài trình chiếu:

- Chọn **Tệp › Lịch sử phiên bản…** trong trình soạn thảo.
- Duyệt các commit trước đây cùng thời gian và thông điệp.
- Nhấp vào một phiên bản bất kỳ để xem trước và khôi phục nếu cần.

Nhờ đó, bạn có thêm khả năng quản lý phiên bản dựa trên git, bên cạnh hệ thống ảnh chụp nhanh tích hợp sẵn.
