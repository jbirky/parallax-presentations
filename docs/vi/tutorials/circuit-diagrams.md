---
source: d48db9ab567b
---

# Sơ đồ mạch điện

Vẽ sơ đồ mạch điện từ các linh kiện trên lưới, hiển thị dòng điện chạy qua chúng và số chỉ của các đồng hồ đo, dựng mạch từng bước khi trình chiếu, và sao chép chính mạch đó vào bài báo dưới dạng mã CircuiTikZ.

## Tạo sơ đồ

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Mạch điện**.
2. Trình chỉnh sửa mở ra với một pin, một công tắc, một điện trở và một bóng đèn đã được vẽ sẵn. Bạn có thể sửa mạch này, chọn mạch khác từ **Bắt đầu từ…**, hoặc chọn **Trống**.
3. Nhấp **Chèn**.

Để sửa sau này, nhấp đúp vào mạch, hoặc chọn mạch rồi nhấp **Chỉnh sửa mạch…** ở bảng bên phải.

## Vẽ

Cột bên trái chứa các linh kiện. Chọn một linh kiện (hoặc nhấn phím của nó) rồi kéo giữa hai điểm trên khung vẽ:

| Linh kiện | Phím | Giá trị |
|---|---|---|
| Dây dẫn | `W` | |
| Điện trở | `R` | ôm |
| Tụ điện | `C` | fara |
| Cuộn cảm | `L` | henry |
| Pin | `B` | vôn |
| Nguồn một chiều | `E` | vôn |
| Nguồn xoay chiều | | vôn |
| Nguồn dòng | `I` | ampe |
| Công tắc | `S` | |
| Điốt | `D` | |
| Bóng đèn | `X` | ôm |
| Ampe kế | `A` | |
| Vôn kế | `M` | |
| Nối đất | `G` | |

- Các điểm bám theo lưới có ô nửa xentimét. Giữ `Alt` để vẽ ngoài lưới.
- Dây kéo xiên sẽ rẽ một góc vuông, đi theo chiều ngang trước nếu khoảng kéo rộng hơn cao. Giữ `Shift` để có dây xiên thẳng, chẳng hạn dây chéo qua một mạch cầu.
- Khi đang chọn một linh kiện, nhấp vào một dây dẫn sẽ biến dây đó thành linh kiện ấy. Vì vậy, bạn có thể vẽ mạch thành một vòng dây trước rồi điền các linh kiện vào sau.
- Nhấp vào một điểm trống sẽ đặt một linh kiện dài 2 cm.
- Thao tác kéo bắt đầu hoặc kết thúc ở giữa một dây dẫn sẽ tách dây tại đó, tạo thành một nút.
- Với **Nối đất**, nhấp vào một đỉnh hoặc một dây dẫn để nối đất tại đó. Mọi điểm nối đất đều là cùng một điểm.

Với **Chọn** (`V`):

- Kéo một đỉnh hoặc một linh kiện để di chuyển nó. Thả một đỉnh lên một đỉnh khác để nối chúng lại.
- `Delete` xóa những gì đang chọn. Đỉnh nào không còn gì nối vào cũng bị xóa theo.
- `Ctrl+Z` và `Ctrl+Shift+Z` để hoàn tác và làm lại.

## Linh kiện và đỉnh

Chọn một linh kiện để đổi loại linh kiện, đảo chiều nó, đổi bên hiển thị nhãn và giá trị, đặt nhãn, giá trị, mũi tên dòng điện hoặc ký hiệu điện áp, hay chọn bước mà nó xuất hiện.

- Pin hoặc nguồn đi từ cực âm sang cực dương, còn điốt đi từ anốt sang catốt. **Đảo chiều** sẽ xoay ngược lại.
- Giá trị nhận tiền tố SI: `4.7k`, `100n`, `2.2µ` (hoặc `2.2u`). Giá trị được hiển thị kèm đơn vị, chẳng hạn 4.7 kΩ.
- Công tắc có thể đóng sẵn từ đầu, và có thể mở hoặc đóng tại một bước.

Chọn một đỉnh để đặt ký hiệu cho nó (một chấm, hoặc một vòng tròn rỗng cho đầu nối), nối đất theo bất kỳ hướng nào, hoặc đặt nhãn. **Tự động** đặt một chấm tại nơi có từ ba kết nối trở lên gặp nhau.

## Dòng điện và số chỉ

Parallax giải mạch ngay khi bạn vẽ: điện thế tại mọi điểm và dòng điện qua mọi linh kiện, khi mọi thứ đã ổn định (trạng thái dừng một chiều).

- Các chấm chạy dọc theo dây dẫn và linh kiện theo chiều dòng điện quy ước, chạy nhanh hơn ở nơi có dòng lớn hơn.
- Bóng đèn sáng theo công suất mà nó tiêu thụ.
- Ampe kế và vôn kế hiển thị số chỉ của chúng.
- Chọn một linh kiện sẽ hiển thị dòng điện qua nó và điện áp giữa hai đầu nó. Chọn một đỉnh sẽ hiển thị điện thế tại đỉnh đó.

Tắt các tính năng này bằng **Hiển thị dòng điện** và **Hiển thị số chỉ đồng hồ đo** trong bảng Mạch điện của trình chỉnh sửa hoặc ở bảng bên phải. Tụ điện được coi là hở mạch và cuộn cảm được coi là dây dẫn, đúng như khi đã ổn định, còn nguồn xoay chiều được coi là 0 V. Điốt hoặc dẫn điện với độ sụt áp 0.7 V, hoặc không dẫn.

Bảng Mạch điện cảnh báo về các đầu hở (đầu dây không nối với gì) và về nguồn bị ngắn mạch bởi một dây dẫn, một công tắc đang đóng hoặc một ampe kế.

## Dựng mạch khi trình chiếu

Mỗi linh kiện có bước mà nó xuất hiện, và công tắc có thể chuyển trạng thái tại một bước. Ở mỗi bước, Parallax chỉ giải phần mạch đã được vẽ đến lúc đó, với mỗi công tắc ở trạng thái tại thời điểm đó. Nhờ vậy, một trang chiếu có thể cho thấy dòng điện trong mạch tăng dần khi thêm các nhánh, hoặc bắt đầu chạy khi một công tắc đóng lại.

- Mỗi bước có thể có chú thích, hiển thị bên dưới mạch từ bước đó cho đến chú thích tiếp theo.
- **Bước đầu tiên tại bước của trang chiếu** căn các bước của mạch theo các phân đoạn khác của trang chiếu.
- **Làm mờ các bước trước** làm mờ những phần đã vẽ. Tùy chọn này tắt trừ khi bạn bật nó, vì dòng điện cũng chạy qua những phần đã có từ trước.
- **Xem trước quá trình dựng** trong trình chỉnh sửa sẽ đi qua từng bước của mạch giống như trên trang chiếu.

Khung vẽ hiển thị mạch ở trạng thái cuối, với các chấm đứng yên; chúng chỉ chuyển động khi trình chiếu. Bản PDF in ra có một trang cho mỗi bước, kèm số chỉ của bước đó.

## CircuiTikZ

**Sao chép CircuiTikZ** (trong trình chỉnh sửa và ở bảng bên phải) sao chép mạch dưới dạng mã CircuiTikZ, trong đó mỗi linh kiện là một đường nối giữa hai điểm của nó:

```latex
\usepackage[american]{circuitikz}
...
\begin{circuitikz}
  \draw (0, 0) to[battery1, l=$\mathcal{E}$, a=$9\,\mathrm{V}$] (0, 3);
  \draw (0, 3) to[closing switch, l=$S$] (2.5, 3);
  \draw (2.5, 3) to[R, l=$R$, a=$18\,\Omega$] (5, 3);
  ...
\end{circuitikz}
```

Các nguồn được viết từ cực âm sang cực dương. Cách CircuiTikZ vẽ cực tính của nguồn đã thay đổi giữa các phiên bản, vì vậy hãy kiểm tra phiên bản của bạn (tùy chọn `voltage dir`) nếu một nguồn bị vẽ ngược chiều.

Khi xuất sang PowerPoint, mạch được vẽ thành hình ảnh ở trạng thái cuối, với các nhãn là văn bản thường thay vì KaTeX.
