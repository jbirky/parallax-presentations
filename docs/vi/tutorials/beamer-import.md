---
source: 03e02a2c45c3
---

# Trang chiếu từ LaTeX Beamer

Đưa một bài thuyết trình Beamer vào Parallax, hoặc viết các frame bằng Beamer để có trang chiếu. Mỗi frame trở thành các trang chiếu bạn chỉnh sửa như mọi trang khác: hộp văn bản có công thức toán, danh sách, hình, bảng, mã và TikZ, còn `\pause` trở thành các bước bạn bấm qua lần lượt.

## Thêm trang chiếu vào bài trình chiếu

1. Chọn **Tệp › Nhập › LaTeX Beamer…**.
2. Gõ hoặc dán mã nguồn Beamer vào bên trái: cả một tài liệu, hoặc chỉ vài frame. Các trang chiếu hiện ra bên phải ngay khi bạn gõ. **Bắt đầu từ ví dụ** điền sẵn một bài thuyết trình ngắn để bạn thử.
3. Bấm vào một frame để bỏ frame đó, hoặc bấm **Bỏ chọn tất cả** rồi chọn những frame bạn muốn.
4. Bấm **Thêm trang chiếu**. Các trang chiếu được chèn sau trang chiếu bạn đang ở.

## Tạo bài trình chiếu mới

Trên bảng điều khiển, bấm **Từ Beamer**. Cửa sổ vẫn như trên; **Tạo bài trình chiếu** tạo một bộ trang chiếu được đặt tên theo `\title` của bài thuyết trình, với tỉ lệ khung hình theo `aspectratio` của nó (đổi trong mục **Kích thước**).

## Cả một dự án

Thả tệp `.tex` chính vào cửa sổ, hoặc tệp `.zip` của dự án như Overleaf tải xuống (**Menu → Download → Source**), hoặc bấm **Chọn tệp**. Đi kèm theo là:

- các hình mà `\includegraphics` gọi tên, được tìm theo cách LaTeX tìm, kể cả trong các thư mục của `\graphicspath`. Hình PDF được vẽ thành ảnh. Các hình được tải lên khi bạn thêm trang chiếu.
- các tệp mà `\input` và `\include` đưa vào.
- các tệp `.bib`. Những tài liệu tham khảo mà trang chiếu trích dẫn được thêm vào danh mục tài liệu tham khảo, và trang tài liệu tham khảo được tạo sẵn cho bạn. Tài liệu tham khảo đã có trong bài trình chiếu được trích dẫn nguyên như hiện có.

Bạn có thể thả thêm tệp sau đó, chẳng hạn những hình mà lần thả đầu còn thiếu.

## Những gì được giữ lại

| Beamer | Trong Parallax |
|---|---|
| Frame, `\frametitle`, `\framesubtitle` | Một trang chiếu, với tiêu đề trong hộp văn bản mà dàn ý đọc được |
| `\titlepage` | Trang tiêu đề lấy từ `\title`, `\subtitle`, `\author`, `\institute` và `\date` |
| `itemize`, `enumerate`, `description` | Danh sách, lồng nhau như ban đầu |
| `$…$`, `\[…\]`, `equation`, `align`, `gather` | Công thức toán trong văn bản, do KaTeX vẽ |
| `\newcommand`, `\DeclareMathOperator`, `\def`, `\newenvironment` | Được khai triển tại nơi sử dụng |
| `block`, `alertblock`, `exampleblock`, `theorem` và các môi trường tương tự | Hộp tô màu kèm tiêu đề |
| `columns`, các `minipage` đặt cạnh nhau | Đặt cạnh nhau, đúng độ rộng |
| `figure`, `\includegraphics`, `\caption` | Hình ảnh, với kích thước như mã nguồn yêu cầu |
| `tabular` | Bảng; bảng có công thức toán vẫn giữ dạng LaTeX |
| `tikzpicture` | Phần tử LaTeX, do TikZJax vẽ với các `\usetikzlibrary` trong phần mở đầu |
| `verbatim`, `lstlisting`, `minted` | Mã, theo đúng ngôn ngữ |
| `\cite` và các lệnh tương tự | Trích dẫn |
| `\footnote` | Chữ nhỏ ở cuối trang chiếu |
| `\note` | Ghi chú của người trình bày |
| `\section`, `\subsection` | Phần, cùng trang chiếu mà mỗi frame `\AtBeginSection` tạo ra |
| `\textbf`, `\emph`, `\alert`, `\textcolor`, `\href`, cỡ chữ | Giữ nguyên trong văn bản |

Văn bản giữ cỡ chữ như trên frame, và frame có quá nhiều nội dung sẽ được thu nhỏ cho đến khi vừa.

## Các bước

Chọn cách chuyển `\pause` và các chỉ định overlay như `<2->` trong mục **Các bước**:

- **Hiện dần từng trang chiếu**: các phần lần lượt xuất hiện theo từng bước, dưới dạng fragment. Frame có những phần biến mất (`\only`, `\alt`, `<1-2>`) sẽ thành mỗi bước một trang chiếu, giống cách Beamer tạo trang.
- **Mỗi bước một trang chiếu**: mọi frame có bước đều thành mỗi bước một trang chiếu.
- **Chỉ bước cuối**: mỗi frame hiển thị như ở bước cuối cùng.

## Giao diện

**Sáng** là giao diện của Beamer: trang chiếu nền trắng, tiêu đề và dấu đầu dòng màu xanh lam của Beamer, hoặc theo màu riêng của mã nguồn từ `\setbeamercolor{structure}`. **Tối** hợp với các trang chiếu tối của Parallax. Khi thêm vào bài trình chiếu, giao diện ban đầu là giao diện hợp với trang chiếu bạn đang ở.

## Những gì không được giữ lại

Mọi thứ cửa sổ không chuyển được đều được liệt kê phía trên các trang chiếu, kèm các frame chứa chúng.

- Các theme của Beamer: headline, footline và thanh điều hướng. Chỉ màu sắc được giữ lại.
- `\ref` và `\eqref`, hiển thị thành “?”.
- Hình EPS: hãy chuyển sang PDF hoặc PNG trước.
- Lệnh từ các gói mà Parallax không biết vẫn giữ phần chữ, và được nêu tên trong danh sách.
- Hình không có trong các tệp hiển thị thành ô kèm tên hình. Thả hình vào để điền vào các ô đó.
