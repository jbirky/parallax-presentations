---
source: 14b752270ddd
---

# Sơ đồ logic

Vẽ mạch logic từ các cổng, đầu vào, đầu ra, xung nhịp và flip-flop; trang chiếu hiển thị đúng giá trị hiện tại của từng tín hiệu: đảo một đầu vào hoặc cho xung nhịp chạy một nhịp ở một bước, xem sự thay đổi lan qua các cổng, và đặt bảng chân trị cạnh sơ đồ với hàng hiện tại được làm nổi bật. Có thể sao chép chính sơ đồ đó vào bài báo dưới dạng CircuiTikZ, và bảng chân trị của nó dưới dạng tabular LaTeX.

## Tạo sơ đồ

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Cổng logic**.
2. Trình chỉnh sửa mở ra với một mạch bán cộng. Hãy chỉnh sửa nó, chọn sơ đồ khác từ **Bắt đầu từ…**, hoặc chọn **Trống**.
3. Nhấp **Chèn**.

Để chỉnh sửa sau này, nhấp đúp vào sơ đồ hoặc chọn sơ đồ rồi nhấp **Chỉnh sửa sơ đồ logic…** ở khung bên phải.

## Đặt linh kiện và nối dây

Cột bên trái chứa các linh kiện. Chọn một linh kiện (hoặc nhấn phím tương ứng) rồi nhấp để đặt:

| Linh kiện | Phím | Đầu ra |
|---|---|---|
| Đầu vào | `I` | giá trị của nó |
| Đầu ra | `O` | sáng khi bằng 1 |
| Xung nhịp | `K` | đổi nhịp mỗi bước |
| AND | `A` | 1 nếu mọi đầu vào đều là 1 |
| OR | `R` | 1 nếu có đầu vào bất kỳ là 1 |
| NOT | `N` | giá trị ngược lại |
| NAND, NOR | | ngược với AND, OR |
| XOR | `X` | 1 nếu số đầu vào bằng 1 là số lẻ |
| XNOR | | 1 nếu số đầu vào bằng 1 là số chẵn |
| Bộ đệm | | giữ nguyên |
| Flip-flop D | `F` | D, được lấy khi xung nhịp của nó lên |

- AND, OR, NAND, NOR, XOR và XNOR nhận từ hai đến bốn đầu vào. Thay đổi số lượng ở khung bên phải.
- Với **Dây** (`W`), kéo từ chân này sang chân khác. Dây đi ngang, xuống rồi lại ngang. Thao tác kéo bắt đầu hoặc kết thúc trên một dây sẽ tạo điểm nối tại đó, kèm dấu chấm.
- Với **Chọn** (`V`), kéo một linh kiện hoặc điểm nối để di chuyển, các dây nối sẽ đi theo. Chọn một dây và kéo tay cầm tròn của nó để dịch đoạn thẳng đứng.
- Nhấp vào ô của một đầu vào để đặt giá trị 0 hoặc 1, sơ đồ cập nhật ngay lập tức.
- `Delete` xóa phần đang chọn. `Ctrl+Z` và `Ctrl+Shift+Z` để hoàn tác và làm lại.

## Tín hiệu

Mỗi dây hiển thị tín hiệu của nó: xanh lá cho 1, xám cho 0, và nét đứt màu hổ phách cho giá trị không xác định, chẳng hạn một đầu vào không nối với gì, hoặc một mạch chốt trước khi được thiết lập. Đầu ra sáng khi bằng 1, còn đầu vào hiển thị giá trị của chúng. Tắt màu bằng **Tô màu dây theo tín hiệu**.

- Một cổng tự đưa ra kết quả khi chỉ một đầu vào đã đủ để quyết định: giá trị 0 vào cổng AND cho ra 0 ngay cả khi đầu vào còn lại chưa xác định.
- Mạch chốt và flip-flop ghi nhớ từ bước này sang bước kế tiếp. Flip-flop D lấy D khi xung nhịp của nó lên.
- Khung Sơ đồ cảnh báo về đầu vào không nối với gì, dây được điều khiển bởi hai đầu ra mâu thuẫn nhau, và vòng lặp không bao giờ ổn định (một vòng lẻ các cổng đảo), được hiển thị là không xác định.

## Bảng chân trị

Sơ đồ không có flip-flop, xung nhịp hay hồi tiếp, và có tối đa sáu đầu vào, sẽ có bảng chân trị, được tính bằng cách thử mọi tổ hợp đầu vào. Bảng nằm trong khung Sơ đồ, với hàng ứng với giá trị đầu vào hiện tại được làm nổi bật. Chọn **Hiển thị trên trang chiếu** để vẽ bảng cạnh sơ đồ; hàng được làm nổi bật sẽ thay đổi theo khi các đầu vào đảo giá trị. **Sao chép dưới dạng LaTeX** sao chép bảng dưới dạng tabular.

Các đầu vào là các cột của bảng theo thứ tự từ trên xuống dưới trong sơ đồ, các đầu ra cũng vậy.

## Dựng dần khi trình chiếu

- Một đầu vào bắt đầu ở 0 hoặc 1 và đảo giá trị ở các bước bạn liệt kê, ví dụ `1, 3`.
- Xung nhịp ở mức cao tại bước đầu tiên, mức thấp ở bước tiếp theo, và cứ thế cho đến khi dừng.
- Linh kiện và dây có thể xuất hiện ở một bước, và mỗi bước có thể có chú thích.
- Khi một đầu vào đảo giá trị, giá trị mới của mỗi dây xuất hiện sau các dây đứng trước nó trong mạch logic, nên sự thay đổi lan dần qua các cổng.
- **Bước đầu tiên tại bước trang chiếu** căn các bước của sơ đồ khớp với các phân đoạn khác của trang chiếu.
- **Xem trước quá trình dựng** trong trình chỉnh sửa chạy qua từng bước của sơ đồ giống như trên trang chiếu.

Khung vẽ hiển thị sơ đồ như lúc trang chiếu bắt đầu, với mọi linh kiện đều được vẽ. Bản PDF in ra có một trang cho mỗi bước, kèm tín hiệu của bước đó.

## CircuiTikZ

**Sao chép CircuiTikZ** sao chép sơ đồ, trong đó mỗi cổng là một cổng logic CircuiTikZ đặt đúng vị trí của nó, và mỗi dây được vẽ giữa các điểm neo của chúng:

```latex
\usepackage[american]{circuitikz}
\usetikzlibrary{calc}
...
\begin{circuitikz}
  \draw (0.75, 2) node[ocirc] (A) {} node[left] {$A$};
  \draw (3, 1.75) node[xor port] (g1) {};
  \draw (g1.out) -- (S);
  ...
\end{circuitikz}
```

CircuiTikZ vẽ các cổng theo kích thước riêng của nó, nên khoảng cách có thể hơi khác so với trang chiếu. Hãy kiểm tra các chân của flip-flop D với phiên bản CircuiTikZ bạn đang dùng: bản xuất dùng chân 1 cho D, chân 3 cho xung nhịp, chân 6 cho Q và chân 4 cho Q̄.

Khi xuất sang PowerPoint, sơ đồ được vẽ dưới dạng hình ảnh như lúc trang chiếu bắt đầu, với các nhãn là văn bản thuần.
