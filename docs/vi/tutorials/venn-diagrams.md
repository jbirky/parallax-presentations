---
source: 0e24c3522496
---

# Biểu đồ Venn

Nhập một biểu thức tập hợp, chẳng hạn `A \cap (B \cup C)`, và các miền mà biểu thức chỉ định sẽ được tô. Hoặc bấm vào các miền, và biểu thức sẽ được viết sẵn cho bạn ở dạng đơn giản nhất. Bạn có thể tô dần từng phép toán khi trình bày, kiểm tra một đẳng thức như luật De Morgan với hai vế vẽ cạnh nhau, điền số liệu từ một bài toán có lời văn, và sao chép biểu đồ vào bài báo dưới dạng TikZ.

## Tạo biểu đồ

1. Mở **Sơ đồ** trên thanh công cụ và bấm **Biểu đồ Venn**.
2. Trình soạn thảo mở ra với *A* ∩ (*B* ∪ *C*), được dựng qua bốn bước. Gõ đè lên, chọn một biểu đồ khác từ **Bắt đầu từ…**, hoặc chọn **Trống**.
3. Bấm **Chèn**.

Để thay đổi sau này, bấm đúp vào biểu đồ hoặc chọn biểu đồ rồi bấm **Sửa biểu đồ Venn…** ở bảng bên phải.

## Viết biểu thức

Gõ vào ô **Tô** ở trên cùng. Bạn có thể dùng TeX từ bài báo, các ký hiệu trên bàn phím ký hiệu bên trái, hoặc các ký tự bàn phím thông thường:

| Phép toán | Hiển thị | Gõ một trong các cách |
|---|---|---|
| Hợp | *A* ∪ *B* | `\cup` `∪` `\|` `+` `or` |
| Giao | *A* ∩ *B* | `\cap` `∩` `&` `and`, hoặc viết liền `AB` |
| Hiệu | *A* ∖ *B* | `\setminus` `∖` `-` `A\B` `minus` |
| Hiệu đối xứng | *A* △ *B* | `\triangle` `\ominus` `\oplus` `Δ` `xor` |
| Phần bù | *A*′, *A*ᶜ, *A̅* | `A'` `A^c` `A^\complement` `\overline{A}` `~A` `not A` |
| Tập vũ trụ | *U*, Ω, *S*, ξ | nhãn của tập vũ trụ, `U`, `\Omega`, `\xi` hoặc `\mathcal{E}` |
| Tập rỗng | ∅ | `\varnothing` `\emptyset` `∅` |

Phần bù được đọc trước, rồi đến giao, sau đó là hợp, hiệu và hiệu đối xứng theo thứ tự từ trái sang phải. Khi thứ tự này quyết định cách hiểu, dòng bên dưới ô sẽ cho biết biểu thức được đọc như thế nào, kèm dấu ngoặc: `A \cup B \setminus C` được đọc là (*A* ∪ *B*) ∖ *C*.

Nếu không đọc được biểu thức, dòng bên dưới ô sẽ cho biết lý do và đánh dấu vị trí. Biểu đồ giữ nguyên phần tô gần nhất cho đến khi biểu thức đọc được trở lại.

Trong biểu thức, mỗi tập hợp được gọi bằng một chữ cái. Nhãn của tập hợp trên biểu đồ có thể là bất cứ gì, như `\text{French}`, trong thẻ **Kiểu**.

## Tập hợp và bố cục

Cột bên trái đặt số lượng tập hợp, từ một đến bốn, và bố cục của chúng. Hai tập hợp có thể giao nhau, nằm trong nhau hoặc tách rời; ba tập hợp có thể giao nhau, xếp thành hàng hoặc lồng nhau. Bốn tập hợp được vẽ bằng hình elip, vì bốn hình tròn không thể tạo đủ 16 miền.

Kéo đường viền của một tập hợp để di chuyển, và giữ `Shift` để đổi kích thước. Miền nào bố cục không có chỗ sẽ không được vẽ, và bảng sẽ báo điều đó nếu biểu thức tô miền ấy.

## Bấm vào miền

Bấm vào một miền để tô hoặc bỏ tô. Biểu thức được viết lại thành biểu thức đơn giản nhất chỉ đúng phần đã tô, theo cú pháp bạn đã dùng. **Hoàn tác** khôi phục những gì bạn đã viết.

Thẻ **Miền** liệt kê mọi miền theo số (từ I đến VIII với ba tập hợp, theo thứ tự quen thuộc trong sách giáo khoa), theo tên, như *A* ∩ *B*′ ∩ *C*′, và bằng lời, như *chỉ A*. Bấm vào một hàng để tô miền đó. **Ghi nhãn miền** ghi số hoặc tên lên biểu đồ.

## Dựng từng bước

Trong thẻ **Các bước**, **Dựng từng bước** tạo các bước từ biểu thức. Với mỗi phép toán, từ trong ra ngoài, một bước gạch sọc hai vế của phép toán theo hai hướng khác nhau, và bước tiếp theo tô kết quả. Mỗi bước có một chú thích giải thích ý nghĩa của phép toán. **Mỗi vế một bước** bỏ qua các phép toán.

Các bước là những lớp bạn có thể chỉnh sửa. Mỗi lớp là một biểu thức kèm kiểu (tô đặc, sọc kẻ theo bốn hướng, chấm, hoặc đường viền), màu, bước mà lớp xuất hiện, và bước mà lớp đứng sau. **Thêm lớp** thêm một lớp vào cuối, chẳng hạn để viền một miền ở cuối quá trình dựng. Chú thích có thể dùng `$…$` cho công thức toán.

## So sánh hai vế

Biểu thức có `=`, `\neq`, `\subseteq` hoặc `\supseteq` sẽ vẽ hai vế cạnh nhau, kèm quan hệ giữa chúng và kết luận bên dưới: quan hệ có đúng không, và nếu không thì những miền nào tạo nên khác biệt. Bấm vào một miền ở một trong hai biểu đồ để thay đổi vế đó.

Bố cục nào bỏ qua một miền thì miền đó được coi là rỗng, nên khi *A* được vẽ bên trong *B*, *A* ∩ *B* = *A* là đúng, và bảng sẽ cho biết quan hệ đúng là nhờ bố cục.

## Số trong các miền

Trong thẻ **Số**, chọn nội dung hiển thị trong các miền:

- **Số lượng**: viết các dữ kiện, mỗi dòng một dữ kiện, như `|U| = 40`, `|F \cap S| = 7` hoặc `n(F) = 22`. Số lượng của từng miền được tính từ các dữ kiện này. Miền nào chưa xác định được từ dữ kiện sẽ hiện dấu chấm hỏi. Tổng của tập được tô vẫn có thể xác định được: từ `|F| = 22`, `|S| = 18` và `|F \cap S| = 7`, suy ra |*F* ∪ *S*| = 33 mà không cần |*U*|.
- **Xác suất**: tương tự, với các dữ kiện như `P(A) = 0.3`, `P(A \cap B) = 1/10` hoặc `P(A | B) = 0.5`, và các miền cộng lại bằng 1.
- **Phần tử**: liệt kê các phần tử của từng tập hợp, phân cách bằng dấu phẩy (có thể dùng khoảng như `1..12`), và mỗi phần tử được ghi vào miền của nó.

Bảng sẽ chỉ ra mọi dữ kiện không đọc được hoặc mâu thuẫn với các dữ kiện phía trên, và mọi số lượng tính ra bị âm hoặc không phải số nguyên.

**Hiện số** hiển thị tất cả các số cùng lúc hoặc từ trong ra ngoài, mỗi vòng một bước: phần giữa trước, rồi các miền thuộc hai tập hợp, rồi một tập hợp, rồi phần bên ngoài, đúng thứ tự thường dùng khi giải loại bài này.

## Trình chiếu

Mỗi lớp, số và chú thích xuất hiện ở bước của nó, với hiệu ứng hiện dần. **Làm mờ các bước trước** làm mờ những gì đã xuất hiện trước đó. **Xem trước quá trình dựng** chạy lần lượt các bước ngay trong trình soạn thảo. **Bước đầu tiên tại bước của trang chiếu** cho phép các bước của biểu đồ bắt đầu muộn hơn trong trang chiếu.

Khung vẽ hiển thị bước cuối cùng. Tệp PDF có một trang cho mỗi bước. Khi xuất sang PowerPoint, biểu đồ được đưa vào dưới dạng hình ảnh, với phần gạch sọc được vẽ bằng các đường kẻ.

## TikZ

**Sao chép TikZ** (trong trình soạn thảo hoặc bảng bên phải) sao chép biểu đồ dưới dạng TikZ thuần. Mỗi tập hợp là một macro đường dẫn, như `\setA`, và mỗi phần được tô là một scope gồm các lệnh `\clip`. Phần bên ngoài một tập hợp là tập vũ trụ và tập hợp đó được cắt cùng nhau theo quy tắc chẵn-lẻ. Gạch sọc cần `\usetikzlibrary{patterns}`. Đánh dấu **Các bước Beamer** trong trình soạn thảo để bọc mỗi bước trong `\only<…>` cho Beamer. **Sao chép biểu thức** sao chép biểu thức dưới dạng TeX.
