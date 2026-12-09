---
source: fb9f8c0b9afb
---

# Xuất và chia sẻ

Parallax hỗ trợ nhiều định dạng xuất để bạn có thể chia sẻ bài thuyết trình trong mọi tình huống: trực tuyến trên web, ngoại tuyến tại hội nghị hay nhúng vào tài liệu.

## Xuất HTML (độc lập)

Tùy chọn xuất HTML mặc định tạo ra một **tệp `.html` độc lập**, tải reveal.js và các tài nguyên khác từ CDN.

- Mở bài thuyết trình trong trình chỉnh sửa.
- Chọn **Tệp › Xuất › HTML**.
- Lưu tệp `.html` vào máy tính.
- Mở tệp bằng trình duyệt bất kỳ để trình chiếu.

::: tip
HTML độc lập là định dạng có dung lượng nhỏ nhất vì tài nguyên được tải từ CDN khi mở. Hãy dùng định dạng này khi bạn chắc chắn có kết nối internet.
:::

## HTML ngoại tuyến

HTML ngoại tuyến nhúng toàn bộ CSS, JavaScript và phông chữ bên ngoài vào tệp, nhờ đó tệp hoạt động **mà không cần kết nối internet**.

- Chọn **Tệp › Xuất › HTML ngoại tuyến**.
- Quá trình xuất sẽ tải mọi tài nguyên từ CDN và nhúng chúng vào tệp. Việc này có thể mất vài giây.
- Tệp tạo ra là tệp độc lập, có thể sao chép vào USB hoặc gửi qua email.

::: tip
Hãy dùng HTML ngoại tuyến khi trình bày tại hội nghị nơi Wi-Fi có thể không ổn định, hoặc khi phát trang chiếu cho sinh viên.
:::

## Xuất một trang chiếu dưới dạng HTML

Chọn **Tệp › Xuất › Trang chiếu này dưới dạng HTML** để chỉ tải xuống trang chiếu hiện tại, dưới dạng một trang riêng.

## Kèm nét vẽ

Nếu bạn đã vẽ lên trang chiếu khi trình chiếu, **Tệp › Xuất › Kèm nét vẽ…** sẽ xuất bài thuyết trình cùng nét vẽ của một phiên trình chiếu (xem [Vẽ trên trang chiếu](./drawing-on-slides.md)).

## PDF

Xuất **tệp PDF sẵn sàng để in** bằng hộp thoại in của trình duyệt, với kiểu in của reveal.js.

- Chọn **Tệp › Xuất › PDF**.
- Trình chỉnh sửa mở một chế độ xem tối ưu cho việc in trong thẻ mới, với mọi phân đoạn đều được hiển thị đầy đủ.
- Nhấn **Ctrl+P** (hoặc Cmd+P) và chọn "Lưu dưới dạng PDF" trong hộp thoại in.
- Đặt lề thành "Không có" để có kết quả tốt nhất.

::: warning
Xuất PDF dựa vào công cụ in của trình duyệt. Bố cục phức tạp, phông chữ tùy chỉnh hoặc sơ đồ TikZ có thể hiển thị hơi khác so với trên màn hình. Hãy kiểm tra bản xem trước khi in trước khi hoàn tất.
:::

## PPTX (PowerPoint)

Xuất **tệp `.pptx` tương thích với PowerPoint** để chỉnh sửa trong Microsoft Office, Google Slides hoặc LibreOffice Impress.

- Chọn **Tệp › Xuất › PowerPoint (.pptx)**.
- Văn bản, hình ảnh và các hình cơ bản được xuất thành phần tử PowerPoint có thể chỉnh sửa.
- Ảnh giữ nguyên vùng cắt và cách hiển thị. Ảnh liên kết từ trang web khác có thể không cho phép sao chép; trình chỉnh sửa sẽ liệt kê những ảnh bị bỏ qua. Thay vào đó, hãy tải các ảnh này lên bài thuyết trình.
- Các phần tử phức tạp như khối LaTeX được chuyển thành ảnh trong tệp PPTX.

## Liên kết chia sẻ

Tạo một **URL chia sẻ** để người khác mở và xem bài thuyết trình ngay trên trình duyệt, không cần cài đặt gì.

- Nhấp **Chia sẻ** (bên cạnh **Trình chiếu**) → **Liên kết chia sẻ…**.
- Nhấp **Bật chia sẻ**, sau đó nhấp vào liên kết để sao chép. Bất kỳ ai có liên kết đều có thể xem bài thuyết trình ở chế độ trình chiếu, chỉ đọc.
- **Tắt chia sẻ** sẽ vô hiệu hóa liên kết. Nếu chia sẻ lại, một liên kết mới sẽ được tạo.
- Để cho phép người khác chỉnh sửa, hãy chọn **Chia sẻ** → **Người chỉnh sửa…** và gửi cho họ liên kết mời (xem [Chỉnh sửa cùng người khác](./editing-with-others.md)).

::: tip
Tính năng chia sẻ chỉ có trong phiên bản đám mây tại parallax-presentations.com. Phiên bản tự lưu trữ và ứng dụng máy tính giữ mọi thứ trên máy của bạn, vì vậy hãy chia sẻ tệp HTML đã xuất thay thế.
:::

## Đồng bộ và lưu trữ trên GitHub

Đẩy bài thuyết trình lên **kho GitHub** và lưu trữ miễn phí bằng **GitHub Pages**, không cần thiết lập lưu trữ riêng.

### Thiết lập GitHub

1. Mở một bài thuyết trình bất kỳ, nhấp **Đồng bộ** ở góc trên bên phải (bên cạnh **Chia sẻ**) và chọn **GitHub…**.
2. Nhập **chủ sở hữu kho** (tên người dùng hoặc tổ chức của bạn) và **tên kho**.
3. Tạo một [Personal Access Token](https://github.com/settings/tokens) với phạm vi `repo` và dán vào trường token.
4. Nếu dùng tên miền riêng, bạn có thể đặt **URL Pages** (ví dụ: `https://yoursite.com/presentations`). Nếu để trống, giá trị mặc định là `https://<owner>.github.io/<repo>`.
5. Nhấp **Lưu cài đặt**.

Cấu hình này chỉ cần lưu một lần và được dùng lại cho mọi bài thuyết trình của bạn.

### Đẩy bài thuyết trình

1. Chọn **Đồng bộ › GitHub…**, nhập thông điệp commit (không bắt buộc) và nhấp **Đẩy lên GitHub**.
2. Parallax xuất tệp `presentation.html` độc lập cùng tệp gốc `presentation.json` vào một thư mục đặt theo tiêu đề bài thuyết trình. Nét vẽ bạn tạo khi trình chiếu không được đưa vào.
3. Mọi hình ảnh và tài nguyên mà bài thuyết trình sử dụng được tải lên cùng tệp HTML vào thư mục con `assets/`.
4. Một tệp `README.md` ở thư mục gốc của kho được tự động tạo, chứa liên kết tới mọi bài thuyết trình bạn đã đẩy lên.

Mỗi lần đẩy sẽ tạo một commit mới, nhờ đó bạn có toàn bộ lịch sử phiên bản của từng bài thuyết trình trong kho.

### Lưu trữ trên GitHub Pages

Sau khi đẩy lên, bạn có thể xuất bản bài thuyết trình thành một trang web trực tuyến bằng GitHub Pages:

1. Vào kho của bạn trên GitHub → **Settings → Pages**.
2. Trong mục **Source**, chọn nhánh (thường là `main`) và thư mục (`/ (root)`).
3. Nhấp **Save**. GitHub sẽ xuất bản trang web của bạn trong vòng một đến hai phút.
4. Bài thuyết trình của bạn giờ đã trực tuyến tại `https://<owner>.github.io/<repo>/<folder>/presentation.html`.

Tệp `README.md` được tạo tự động chứa liên kết trực tiếp tới từng bài thuyết trình. Bạn có thể chia sẻ các liên kết này với bất kỳ ai; chúng mở ngay trên mọi trình duyệt mà không cần đăng nhập hay cài phần mềm.

::: tip
Nếu bạn có nhiều bài thuyết trình trong một kho, mỗi bài sẽ có thư mục riêng. Bạn có thể đẩy bao nhiêu bài tùy thích; mục lục trong README sẽ tự động cập nhật sau mỗi lần đẩy.
:::

### Lịch sử phiên bản từ GitHub

Parallax cũng có thể lấy lịch sử commit từ GitHub để bạn xem và khôi phục các phiên bản trước của bài thuyết trình:

- Chọn **Lịch sử** (bên cạnh Chia sẻ) trong trình chỉnh sửa.
- Duyệt các commit trước đây kèm thời gian và thông điệp.
- Nhấp vào một phiên bản bất kỳ để xem trước và khôi phục nếu cần.

Nhờ đó, bạn có thêm khả năng quản lý phiên bản dựa trên git, bên cạnh hệ thống bản chụp tích hợp sẵn.
