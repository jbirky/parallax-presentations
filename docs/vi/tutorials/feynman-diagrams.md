---
source: 10e9e11a6e0e
---

# Giản đồ Feynman

Vẽ giản đồ Feynman từ các đỉnh và đường truyền, dựng giản đồ dần từng đường khi trình bày, và sao chép chính giản đồ đó vào bài báo dưới dạng mã TikZ-Feynman.

## Tạo giản đồ

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Giản đồ Feynman**.
2. Trình soạn thảo mở ra với giản đồ e⁺e⁻ → μ⁺μ⁻ đã vẽ sẵn. Bạn có thể chỉnh sửa giản đồ này, chọn một quá trình khác trong **Bắt đầu từ…** hoặc chọn **Trống**.
3. Nhấp **Chèn**.

Để chỉnh sửa sau, hãy nhấp đúp vào giản đồ, hoặc chọn giản đồ rồi nhấp **Chỉnh sửa sơ đồ…** ở bảng bên phải.

## Vẽ

Cột bên trái chứa các kiểu đường. Chọn một kiểu (hoặc nhấn phím tương ứng) rồi kéo giữa hai điểm trên vùng vẽ:

| Kiểu | Phím | Thường dùng cho |
|---|---|---|
| Fermion | `F` | e, μ, q, t |
| Phản fermion | `A` | e⁺, phản quark |
| Photon | `P` | γ, Z, W |
| Boson mang điện | | W⁺, W⁻ |
| Gluon | `G` | g |
| Vô hướng | `S` | H, φ, π⁰ |
| Vô hướng mang điện | | H⁺, π⁺, K⁺ |
| Ma | | ma Faddeev–Popov |
| Graviton | | graviton |
| Thường | | mọi đường, hoặc đường Majorana |
| Kép | | quark nặng, trạng thái phức hợp |

- Đầu mút mới sẽ bám vào lưới có bước một phần tư centimet. Giữ `Alt` để vẽ ngoài lưới.
- Kết thúc thao tác kéo tại một đỉnh sẽ nối đường vào đỉnh đó.
- Kéo ra từ giữa một đường sẽ tách đường tại điểm đó. Đây là cách gắn một photon vào đường electron.
- Đường thứ hai giữa cùng hai đỉnh sẽ cong ra khỏi đường thứ nhất, nên chỉ cần kéo hai lần là có một vòng.
- Khi đang chọn một kiểu, nhấp vào một đường sẽ đổi đường đó sang kiểu này.

Với **Chọn** (`V`):

- Kéo một đỉnh để di chuyển nó. Thả đỉnh lên một đỉnh khác để gộp hai đỉnh.
- Kéo một đường để di chuyển đường cùng các đầu mút của nó.
- Đường đang chọn có một tay nắm tròn ở giữa. Kéo tay nắm để uốn đường thành cung tròn; đường sẽ bám về dạng thẳng và dạng nửa đường tròn. Với một vòng, tay nắm dùng để xoay và đổi kích thước vòng.
- `Delete` xoá phần đang chọn. `Ctrl+Z` và `Ctrl+Shift+Z` để hoàn tác và làm lại.

**Lật** lật giản đồ từ trái sang phải, tức là đảo chiều thời gian. **Xoay** xoay giản đồ một phần tư vòng, từ hình kênh s sang hình kênh t. **Vừa khung** đưa khung nhìn vừa với giản đồ.

## Đường và đỉnh

Chọn một đường để đổi kiểu, đảo chiều (lật mũi tên), làm thẳng, thêm nhãn và mũi tên động lượng, tô màu, hoặc chọn bước mà đường xuất hiện. Nhãn viết bằng TeX, ví dụ `e^-`, `\gamma` hoặc `\bar{\nu}_e`, và các nút gợi ý dưới mỗi trường sẽ điền sẵn những nhãn thường gặp.

Chọn một đỉnh để đặt kiểu (chấm, đốm cho vòng hoặc đỉnh hiệu dụng, chấm gạch chéo cho số hạng đối, chấm rỗng hoặc hình vuông), nhãn và vị trí nhãn, hoặc để thêm một vòng đi ra từ đỉnh rồi quay lại chính nó. **Tự động** vẽ chấm tại nơi có từ ba đường trở lên gặp nhau và không vẽ gì ở chỗ khác.

Khi không chọn gì, bảng bên phải sẽ kiểm tra giản đồ: khoanh tròn mọi đỉnh mà mũi tên fermion không chảy qua liên tục, tức là số mũi tên đi vào không bằng số mũi tên đi ra. Điều này thường có nghĩa là một đường đang bị đảo chiều. Với đỉnh hiệu dụng, bạn có thể để nguyên.

## Dựng dần khi trình bày

Mỗi đường có một bước mà nó xuất hiện. Các đường **Từ đầu** hiển thị ngay khi trang chiếu mở ra; đường ở bước 1 được vẽ vào ở lần nhấn → đầu tiên, và cứ thế tiếp tục. Một đỉnh xuất hiện cùng đường đầu tiên của nó, trừ khi bạn đặt bước riêng cho đỉnh.

- **Đánh số theo thời gian** gán bước cho các đường từ trái sang phải.
- Mỗi bước có thể có chú thích, hiển thị bên dưới giản đồ từ bước đó cho đến chú thích tiếp theo.
- **Bước đầu tiên tại bước trang chiếu** căn các bước của giản đồ theo các phân đoạn khác trên trang chiếu. Với giá trị 2, bước đầu tiên của giản đồ diễn ra ở bước thứ hai của trang chiếu.
- **Làm mờ các bước trước** làm mờ những gì đã vẽ, để các đường mới nổi bật.
- **Xem trước quá trình dựng** trong trình soạn thảo chạy qua từng bước của giản đồ đúng như trên trang chiếu.

Vùng vẽ luôn hiển thị toàn bộ giản đồ cùng chú thích cuối cùng. Bản PDF in ra có một trang cho mỗi bước.

## TikZ-Feynman

**Sao chép TikZ-Feynman** (trong trình soạn thảo và ở bảng bên phải) sao chép giản đồ dưới dạng mã TikZ-Feynman, với mỗi đỉnh đặt tại đúng vị trí của nó, nên mã biên dịch được bằng pdfLaTeX mà không cần bố cục của LuaLaTeX:

```latex
\usepackage{tikz-feynman}
...
\begin{tikzpicture}
  \begin{feynman}
    \vertex (i1) at (0, 2) {\(e^-\)};
    \vertex[dot] (a) at (1.5, 1) {};
    ...
    \diagram* {
      (i1) -- [fermion] (a),
      (a) -- [photon, edge label=\(\gamma\), momentum'=\(q\)] (b),
      ...
    };
  \end{feynman}
\end{tikzpicture}
```

Trong Parallax, đường cong là các cung tròn. TikZ vẽ `bend left` thành một đường cong gần giống cung tròn nhưng không hoàn toàn trùng khớp, nên đường cong không phải nửa đường tròn có thể trông hơi khác trong LaTeX.

Khi xuất sang PowerPoint, giản đồ được vẽ thành hình ảnh, với nhãn ở dạng văn bản thường thay vì KaTeX.
