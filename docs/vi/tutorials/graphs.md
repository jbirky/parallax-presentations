---
source: 37e038de3b53
---

# Đồ thị

Vẽ đồ thị hàm số, đường cong, điểm và miền tô màu trên trang chiếu, nhập theo cách bạn vẫn làm trong Desmos. Thanh trượt làm đồ thị thay đổi ngay lập tức, và khi trình chiếu, bạn và khán giả có thể kéo, thu phóng và đọc giá trị trên đường cong.

## Tạo đồ thị

1. Mở **Biểu đồ** trên thanh công cụ và nhấp **Đồ thị 2D**.
2. Nhập biểu thức vào danh sách bên trái, mỗi dòng một biểu thức. Bản xem trước bên phải hiển thị đồ thị đúng như trên trang chiếu.
3. Nhấp **Chèn**.

Để chỉnh sửa sau này, nhấp đúp vào đồ thị hoặc chọn nó rồi nhấp **Chỉnh sửa đồ thị…** ở bảng bên phải.

Trong danh sách biểu thức, **Enter** thêm một dòng, **Backspace** trên dòng trống sẽ xóa dòng đó, và các phím mũi tên di chuyển giữa các dòng. **Thêm ví dụ…** ở cuối danh sách chèn mỗi loại biểu thức một ví dụ.

## Những gì bạn có thể nhập

| Loại | Ví dụ |
| --- | --- |
| Hàm số | `y = x^2 - 2`, hoặc chỉ `x^2 - 2` |
| Hàm số theo y | `x = sin y` |
| Phương trình | `x^2 + y^2 = 9` |
| Miền tô màu | `y < 2x + 1`, `x^2 + y^2 <= 4`, `-1 < y < x` |
| Đường cong tham số | `(3cos t, 2sin t)` |
| Đường cong cực | `r = 2 + 2cos θ` |
| Điểm | `(2, 3)` |
| Hàm từng khúc | `y = {x < 0: -x, x^2}` |
| Giới hạn miền xác định | `y = √x {0 < x < 4}` |
| Hàm của riêng bạn | `f(x) = e^(-x^2)`, rồi `y = f(x - 1)` |
| Thanh trượt | `a = 2` |
| Trường vectơ | `F(x, y) = (-y, x)` |
| Hệ phương trình | `x' = y` và `y' = -sin x` |
| Trường hướng | `dy/dx = x - y` |
| Mặt (trong 3D) | `z = sin x cos y` |
| Giá trị trong không gian, dưới dạng màu (trong 3D) | `w = x y z` |

Trường vectơ, hệ phương trình và trường hướng có phần riêng bên dưới, đồ thị 3D cũng vậy.

Phép nhân không cần dấu: `2x`, `3(x + 1)`, `ab`. Hàm số dùng được cả khi có hoặc không có dấu ngoặc: `sin 2x`, `sin^2 x`, `sin^-1 x`. Bạn có thể dùng `π` hoặc `pi`, `θ` hoặc `theta`, `e`, `√` hoặc `sqrt`, `|x|` cho giá trị tuyệt đối, và chỉ số dưới như `a_1`.

Các hàm: `sin`, `cos`, `tan`, `sec`, `csc`, `cot`, `arcsin`, `arccos`, `arctan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `exp`, `ln`, `log` (cơ số 10), `abs`, `floor`, `ceil`, `round`, `sign`, `min`, `max`, `mod`.

Cho xác suất và thống kê:

| Hàm | Ý nghĩa |
| --- | --- |
| `erf(x)`, `erfc(x)` | Hàm sai số, và 1 − erf(x), chính xác cả ở rất xa phần đuôi |
| `normcdf(x)`, `normcdf(x, μ, σ)` | Xác suất tích lũy của phân phối chuẩn; μ = 0 và σ = 1 khi bỏ trống |
| `normpdf(x)`, `normpdf(x, μ, σ)` | Mật độ phân phối chuẩn, theo cùng cách |
| `gamma(x)`, `lgamma(x)` | Γ(x), chính xác tại các số nguyên (`gamma(5)` bằng 24), và log Γ(x), cho các đối số quá lớn với Γ |
| `beta(a, b)` | B(a, b) = Γ(a)Γ(b)/Γ(a + b) |
| `nCr(n, k)` | Tổ hợp chập k của n, chính xác tại các số nguyên; ở giữa các số nguyên thì theo Γ, một đường cong trơn đi qua chúng |

Như vậy, mật độ Beta với các thanh trượt `a` và `b` là `y = x^(a-1)(1-x)^(b-1)/beta(a, b)`, phần đuôi phân phối chuẩn vượt quá thanh trượt `z` là `0 <= y <= normpdf(x) {x >= z}`, và xác suất nhị thức là `y = nCr(n, x) p^x (1-p)^(n-x)`, đi qua các điểm tại số nguyên.

`beta(…)` và `gamma(…)` chỉ là hàm khi được viết đầy đủ và theo sau là dấu ngoặc. Các chữ cái Hy Lạp `β` và `γ`, cũng như `beta` hoặc `gamma` không có dấu ngoặc theo sau, vẫn là thanh trượt.

::: tip
Lũy thừa chỉ áp dụng cho phần ngay sau `^`, nên `e^2x` là e² · x. Với số mũ dài hơn, hãy dùng dấu ngoặc tròn hoặc ngoặc nhọn: `e^(2x)` hoặc `e^{2x}`.
:::

## Thanh trượt

Mọi chữ cái không phải `x`, `y`, `t`, `θ` hoặc `r` đều là thanh trượt, các chữ cái Hy Lạp như `α`, `λ` và `μ` cũng vậy. Khi bạn dùng một chữ cái chưa có, dòng đó sẽ đề xuất **thêm thanh trượt**. Một dòng thanh trượt như `a = 2` hiển thị phạm vi của nó ngay bên dưới. Trong tùy chọn của nó (biểu tượng thanh trượt), bạn có thể đặt bước nhảy và tốc độ, và cho nó **phát khi trang chiếu mở**.

Các thanh trượt xuất hiện trên trang chiếu, ở góc dưới bên trái, nơi nút ▶ phát chúng. Ẩn một thanh trượt (biểu tượng con mắt) để không hiển thị nó trên trang chiếu. Tắt **Thanh trượt trên trang chiếu** để ẩn tất cả.

Một điểm tạo từ các thanh trượt, như `(p, q)`, có thể kéo được khi trình chiếu, và các thanh trượt của nó sẽ thay đổi theo.

## Từng bước một

Trong tùy chọn của một dòng, **Xuất hiện** đặt bước mà dòng đó được thêm vào, và **Biến mất** đặt bước mà nó mất đi. Khi đó đồ thị được dựng dần lên khi bạn chuyển tiếp, từng bước một, cùng với các hiệu ứng động khác của trang chiếu: dữ liệu thô trước, rồi đường khớp trên đó, rồi dữ liệu thô biến mất. Trong trình chỉnh sửa, mọi dòng đều hiển thị, bất kể bước của nó.

## Trường vectơ và chân dung pha

Đồ thị có thể vẽ trường vectơ, hệ phương trình vi phân và trường hướng, cùng với các quỹ đạo đi theo chúng.

| Loại | Ví dụ |
| --- | --- |
| Trường vectơ | `F(x, y) = (-y, x)`, hoặc chỉ `(-y, x)` khi dùng cả x và y |
| Gradient | `f(x, y) = x^2 - y^2`, rồi `∇f` (hoặc `grad f`) |
| Hệ phương trình | `x' = y` trên một dòng và `y' = -sin x - c y` trên dòng khác; hoặc `dx/dt = …`; hoặc `(x', y') = (y, -sin x)` trên một dòng |
| Hệ phương trình trong tọa độ cực | `r' = μr - r^3` và `θ' = 1` |
| Trường hướng | `dy/dx = x - y`, hoặc `y' = x - y` khi không có dòng `x'` |
| Nghiệm của trường hướng | `y(0) = 1`, đi qua (0, 1) |
| Quỹ đạo theo trường hoặc hệ | `(x, y)(0) = (1, 0)`, xuất phát từ (1, 0) |

Một quỹ đạo đi theo trường hoặc hệ nằm phía trên nó trong danh sách, hoặc theo cái đầu tiên phía dưới nếu phía trên không có. Điểm xuất phát của nó có thể là thanh trượt, như `(x, y)(0) = (p, q)`; khi đó nó kéo được, giống như một điểm tạo từ thanh trượt. Một trường có thể được giới hạn giống như đường cong: `F(x, y) = (1, 0) {x^2 + y^2 > 1}` là trường bên ngoài đường tròn đơn vị.

Các thanh trượt riêng của một trường hoạt động như ở nơi khác, nên kéo một thanh trượt sẽ cho thấy toàn bộ bức tranh thay đổi ra sao, chẳng hạn một phân nhánh khi `μ` đi qua 0.

### Vẽ một trường

Trong tùy chọn của một trường (biểu tượng thanh trượt):

- **Vẽ dưới dạng**: **Đường dòng** (các đường cách đều nhau theo dòng chảy, có đầu mũi tên), **Mũi tên** (trên một lưới), **Vạch độ dốc** (cho trường hướng), **Hạt chuyển động** theo dòng chảy khi trình chiếu, hoặc **Không có**, để chỉ hiển thị những gì đi kèm. **Mật độ** đặt độ dày đặc của chúng.
- **Màu**: màu của dòng, hoặc **nhạt hơn ở chỗ yếu hơn**. Các mũi tên có thể dài bằng nhau, hoặc dài hơn ở chỗ trường mạnh hơn.
- **Tô bóng**, cho trường vectơ: độ lớn, độ phân kỳ hoặc độ xoáy của trường làm nền phía sau, màu cam ở chỗ dương và xanh lam ở chỗ âm.

Mặc định, hệ phương trình được vẽ bằng đường dòng, trường vectơ bằng mũi tên, và trường hướng bằng vạch độ dốc.

### Điểm cân bằng, đường phân tách và đường đẳng khuynh không

Với một hệ phương trình, hoặc các không điểm của một trường vectơ, đồ thị tìm các điểm cân bằng trong khung nhìn và phân loại từng điểm theo ma trận Jacobi của nó. Mỗi loại có hình dạng riêng, nên chân dung pha vẫn đọc được khi in thang xám: đĩa đặc là ổn định (nút hoặc điểm xoắn ốc), vòng rỗng là không ổn định, đĩa tô một nửa bên trong một vòng là điểm yên ngựa, chấm trong vòng là tâm, và hình thoi rỗng là điểm suy biến. Trỏ vào một điểm để đọc loại của nó, bên cạnh hình dạng, các giá trị riêng, cùng vết và định thức của ma trận Jacobi. Tâm được xác định từ tuyến tính hóa, vốn không phân biệt được tâm với một điểm xoắn ốc rất chậm.

Cũng trong tùy chọn:

- **Đường phân tách của điểm yên ngựa**: các đường cong đi vào và đi ra mỗi điểm yên ngựa, được vẽ đậm hơn: các đường ổn định, đi vào, là nét liền, còn các đường không ổn định, đi ra, là nét đứt. Một đường cong vừa là lối ra của một điểm yên ngựa vừa là lối vào của điểm khác được vẽ bằng một nét liền dưới một nét đứt.
- **Đường đẳng khuynh không**: các đường nét đứt nơi x′ = 0 và nơi y′ = 0, kèm chú giải.
- **Mặt phẳng vết–định thức**: một biểu đồ nhỏ ở góc trên bên phải, cho thấy vị trí của từng điểm cân bằng giữa các vùng điểm yên ngựa, nút, điểm xoắn ốc và tâm, mỗi điểm theo hình dạng của nó. Biểu đồ thay đổi khi các thanh trượt thay đổi.

Mỗi thành phần này có thể xuất hiện ở bước riêng, nên chân dung pha có thể được dựng dần lên khi bạn trình chiếu: trường, rồi các điểm cân bằng, rồi các đường phân tách.

Các hình dạng và đường phân tách dùng màu mực của chính đồ thị và màu của dòng. Một chủ đề có thể tô chúng theo màu ổn định: Separatrix vẽ những gì hút bằng màu xanh lam và những gì đẩy bằng màu đỏ son, nên một điểm yên ngựa là nửa xanh lam bên trong một vòng đỏ son.

### Quỹ đạo khi trình chiếu

Nhấp vào bất kỳ đâu trên đồ thị để bắt đầu một quỹ đạo qua điểm đó, theo cả hai chiều thời gian (với trường hướng, đó là nghiệm đi qua điểm đó). **Xóa quỹ đạo**, ở góc trên bên phải, xóa chúng, và chúng cũng biến mất khi trang chiếu được hiển thị lại. Kéo vẫn di chuyển khung nhìn. Tắt tính năng này bằng **Nhấp để bắt đầu quỹ đạo qua điểm đó** trong tùy chọn của trường.

Một dòng quỹ đạo có thể chạy tiến, lùi hoặc cả hai chiều, và một chấm có thể chạy dọc theo nó với tốc độ của chính hệ. Quỹ đạo dừng lại khi đi đến trạng thái nghỉ, ra khỏi khung nhìn, hoặc quay về điểm xuất phát.

Trong PDF, các hạt được vẽ thành đường dòng tĩnh, các chấm đứng yên, và các quỹ đạo tạo bằng cách nhấp sẽ bị bỏ qua.

## Đồ thị 3D

Chuyển đồ thị sang **3D** ở đầu trình chỉnh sửa của nó, hoặc chọn **Đồ thị 3D** trong **Biểu đồ** trên thanh công cụ. Khi đó, cùng danh sách biểu thức sẽ vẽ mặt, đường cong và điểm trong một hộp, mà bạn có thể xoay khi trình chiếu.

| Loại | Ví dụ |
| --- | --- |
| Mặt | `z = sin x cos y`, hoặc chỉ `sin x cos y` |
| Mặt theo trục khác | `x = y z`, `y = x^2 + z` |
| Tọa độ trụ | `z = 8 - r^2/4`, dùng r và θ |
| Mặt bị giới hạn | `z = 8 - r^2/4 {r < 6}` |
| Mặt ẩn | `x^2 + y^2 + z^2 = 36`, `r = 4` (một hình trụ) |
| Mặt tham số | `((6 + 2cos v)cos u, (6 + 2cos v)sin u, 2sin v)`, theo u và v |
| Đường cong | `(5cos t, 5sin t, t/2)`, theo t |
| Điểm | `(2, 3, 4)` |
| Hàm của riêng bạn | `f(x, y) = x y / 10`, được vẽ thành z = f(x, y) |

Trong 3D, `x`, `y`, `z`, `t`, `u`, `v`, `r`, `θ` và `w` là biến, nên không thể là thanh trượt; mọi chữ cái khác đều được. Phạm vi u và v của mặt tham số nằm dưới dòng (ban đầu là 0 đến 2π và 0 đến π), giống như phạm vi t của đường cong. Một mặt kết thúc đúng tại chỗ giới hạn của nó kết thúc, ngay theo đường biên.

Miền tô màu, cũng như các trường vectơ và hệ phương trình ở trên, chỉ có trong 2D.

Trong tùy chọn của một mặt:

- **Màu**: màu của dòng, theo độ cao (bảng màu viridis, từ đáy hộp lên đỉnh hộp), hoặc theo một hàm (xem bên dưới).
- **Đường lưới**: lưới vẽ trên mặt, cứ mỗi bao nhiêu đơn vị (hoặc mỗi 1/16 của u và v).
- **Đường đồng mức**: nơi z là số tròn.
- **Độ chi tiết**: Mịn vẽ mặt trên lưới mịn hơn.

### Chiều thứ tư, dưới dạng màu

Một giá trị tại mọi điểm trong không gian, chẳng hạn nhiệt độ hay mật độ, gồm ba chiều vị trí và một chiều màu.

| Loại | Ví dụ |
| --- | --- |
| Giá trị trong không gian | `w = sin x + sin y + sin z` |
| Dưới dạng hàm | `f(x, y, z) = x^2 + y^2 - z^2` |
| Bị giới hạn | `w = x y z {x^2 + y^2 + z^2 < 64}` |

Trong tùy chọn của nó, **Vẽ dưới dạng**:

- **Lát cắt xuyên qua**: các mặt phẳng tại x, y và z, tô màu theo giá trị và không đổ bóng để màu sắc hiện đúng. Mỗi lát cắt bắt đầu ở giữa hộp. Nhập một số để di chuyển nó, hoặc tên một thanh trượt (như `c`) để di chuyển theo thanh trượt; khi phát trong lúc trình chiếu, lát cắt sẽ quét qua. **Đường đồng mức** thêm các đường nơi giá trị là số tròn.
- **Mặt đẳng trị**: các mặt trong suốt nơi giá trị không đổi, cách đều nhau trong phạm vi màu, nên `x^2 + y^2 - z^2` cho thấy mặt nón nằm giữa hai loại hyperboloid. Chọn số lượng và độ trong suốt.
- **Điểm**: một lưới chấm, mỗi chấm được tô màu theo giá trị tại đó. Với **Kích thước theo giá trị**, các chấm lớn hơn khi càng gần đầu trên của phạm vi (hoặc, với xanh lam sang cam, khi càng gần một trong hai đầu), để những chỗ giá trị lớn nổi bật lên.

Mọi mặt hoặc đường cong cũng có thể được tô màu theo một hàm: trong tùy chọn của nó, chọn **Màu: Theo một hàm…** rồi nhập hàm, chẳng hạn `x y z` trên một mặt cầu, hoặc `t` dọc một đường cong. Hàm của một mặt có thể dùng x, y và z (và r và θ); hàm của mặt tham số dùng thêm được u và v; hàm của đường cong dùng t. Hàm có thể gọi hàm của riêng bạn, như `f(x, y, z)`; ẩn con mắt trên dòng của f để tô màu theo nó mà không vẽ nó ra.

Màu lấy từ một trong hai bảng màu:

- **Viridis**, từ tím sẫm đến vàng, cho các giá trị chỉ tăng.
- **Xanh lam sang cam**, xám tại 0, cho các giá trị vừa âm vừa dương.

**Tự động** chọn xanh lam sang cam khi giá trị có cả hai dấu, và viridis trong trường hợp còn lại. Phạm vi chạy từ giá trị nhỏ nhất đến lớn nhất, được làm tròn ra ngoài; đặt một trong hai đầu để cố định nó. Một thanh màu ở bên phải ghi nhãn cho mỗi dòng được hiển thị bằng màu; tắt nó bằng **Thanh màu**.

### Khung nhìn

Dưới bản xem trước, đặt phạm vi x, y và z của hộp. Kéo bản xem trước để xoay, và cuộn để thu phóng: thu phóng sẽ co giãn phạm vi của hộp, để thấy nhiều hơn hoặc ít hơn một mặt. Hướng xoay của bản xem trước là hướng ban đầu trên trang chiếu, và **Đặt lại** quay về −10 đến 10 trên mọi trục. Hộp luôn được vẽ thành hình lập phương, nên một mặt luôn lấp đầy hộp bất kể đơn vị của nó.

Khi trình chiếu, kéo để xoay, cuộn hoặc chụm để thu phóng, và nhấp đúp để phóng to; ⟲ quay về khung nhìn ban đầu. **Xoay khi trình chiếu** xoay chậm hộp cho đến khi có người kéo nó. **Khóa xoay và thu phóng** giữ nguyên hộp như hiện tại.

Đồ thị 3D được vẽ bằng WebGL 2, mà các trình duyệt hiện nay đều có. Trong PDF, chúng được vẽ tĩnh ở khung nhìn ban đầu.

## Vẽ dữ liệu

Đồ thị có thể vẽ các hàng của một tập dữ liệu bên cạnh các đường cong. Trước tiên, hãy liên kết tập dữ liệu với bản trình chiếu (**Công cụ › Tập dữ liệu…**; xem [Tập dữ liệu trực tiếp](./live-datasets.md)), rồi nhấp **+ Dữ liệu** dưới danh sách biểu thức. Dòng mới vẽ hai cột số đầu tiên của tập dữ liệu; chọn tập dữ liệu, cùng các cột cho **x** và **y**, trên hàng của dòng đó. Trong một đồ thị mới, dòng này thay thế ví dụ, và khung nhìn tự vừa với các hàng khi chúng được tải về.

| Lựa chọn | Tác dụng |
| --- | --- |
| **Điểm**, **Đường** hoặc **Cột** | Cách vẽ mỗi hàng. Đường nối các hàng theo thứ tự của chúng. Cột đứng trên 0, từ x đến **Cột kết thúc tại** (cột `_to` của bước tạo biểu đồ tần suất) hoặc đến nửa khoảng cách tới các cột lân cận. |
| **Tô màu theo** | Một cột phân loại cho mỗi loại một màu (tám loại phổ biến nhất; còn lại màu xám), kèm chú giải; một cột số cho một thang màu. |
| **Kích thước theo** | Giá trị càng lớn, điểm càng lớn, tính theo diện tích. |
| **Nhãn** | Cột được hiển thị, cùng các giá trị của hàng, khi bạn trỏ vào nó. |
| **Sai số x**, **Sai số y** | Thanh sai số, ± giá trị của cột. |
| **Kích thước điểm**, **Độ mờ đục**, **Xuất hiện** | Như với mọi dòng khác. |

Dưới mỗi dòng dữ liệu, đồ thị cho biết dòng đó có bao nhiêu hàng, hoặc vì sao không có hàng nào. Đồ thị vẽ tối đa 200.000 hàng của một tập dữ liệu. Các hàng là của bản trình chiếu: phiên bản mà bản trình chiếu ghim, đã áp dụng các bước của tập dữ liệu. **Các bước** của tập dữ liệu là nơi để lọc hàng hoặc chia nhóm cho biểu đồ tần suất.

Để vẽ biểu đồ ngoại hành tinh, dùng tập dữ liệu trong [Tập dữ liệu trực tiếp](./live-datasets.md): `pl_orbper` theo trục ngang, `pl_bmasse` theo trục dọc, cả hai thang đo **Log**, tô màu theo `discoverymethod` và gắn nhãn theo `pl_name`. Sau đó thêm một đường cong như `y = 0.5 x^(2/3)` lên trên các điểm.

Đồ thị hiển thị dữ liệu của chúng ở mọi nơi bản trình chiếu xuất hiện: trình chỉnh sửa, Trình chiếu, liên kết chia sẻ, phiên trực tiếp, tệp HTML và PDF đã xuất, và các bản trình chiếu được xuất bản lên GitHub hoặc Zenodo. Bản trình chiếu mang theo các cột mà đồ thị của nó vẽ, nên nó hoạt động ngoại tuyến và không bao giờ phải chờ nguồn dữ liệu (xem [Tập dữ liệu trực tiếp](./live-datasets.md#data-in-presented-decks)).

## Nhập hình từ matplotlib

Một hình bạn đã lưu từ matplotlib có thể được đưa vào trang chiếu với các lớp xuất hiện và biến mất từng bước một: **Chèn › Biểu đồ › Biểu đồ từ SVG/PDF…** (hoặc **Tệp › Nhập › Biểu đồ từ hình PDF hoặc SVG…**). Hoặc thả tệp PDF hay SVG lên trang chiếu: tệp được đưa vào nguyên vẹn, thành một hình ảnh, và **Chỉnh sửa các lớp của hình…** trong menu chuột phải sẽ tách nó thành các lớp, xếp chồng ngay tại chỗ. (Một tệp SVG không phải hình matplotlib được đưa vào dưới dạng hình ảnh, và một tệp PDF không phải hình matplotlib sẽ đề xuất các trang của nó.) Parallax đọc hình ngay trong trình duyệt của bạn và hiển thị những gì nó tìm thấy bên cạnh: các trục, cùng thang đo (tuyến tính hoặc log), phạm vi và nhãn, và từng lớp, được đặt tên theo chú giải. Mỗi lớp có thể được đổi tên, bỏ qua, và đặt bước xuất hiện và bước biến mất; **Mỗi bước một lớp** đưa các lớp vào theo thứ tự của chú giải. Sau đó chọn cách dùng hình:

- **Giữ nguyên hình**: hình giữ đúng như matplotlib đã vẽ. Hình được cắt, theo thứ tự matplotlib đã vẽ, thành các hình ảnh xếp chồng trong một nhóm: SVG thành các hình ảnh SVG, PDF thành các hình ảnh PNG. Mỗi lớp bị ẩn cho đến bước của nó, và ẩn lại từ bước nó biến mất, bằng một trạng thái thông thường và các bước trạng thái. Ở chỗ matplotlib vẽ một lớp đè một phần lên lớp khác (chẳng hạn một đường nằm giữa thanh sai số và điểm đánh dấu của một chuỗi dữ liệu) hoặc vẽ chú giải đè lên dữ liệu, các hình ảnh của lớp đó giữ nguyên vị trí trong chồng, nên khi mọi lớp đều hiển thị, trang chiếu khớp với hình. Mục chú giải của mỗi lớp xuất hiện và biến mất cùng lớp đó, và khung chú giải hiển thị từ bước mục đầu tiên xuất hiện cho đến khi mục cuối cùng biến mất. Một lớp bị bỏ qua sẽ bị gỡ khỏi hình, kể cả mục chú giải (khung vẫn giữ kích thước). **Nền trong suốt** bỏ phần nền trắng phía sau hình và phía sau các trục, như `savefig(transparent=True)`, và cả bên trong hộp chú giải, để trang chiếu hiện ra phía sau (hộp vẫn giữ đường viền). **Trục và chữ: Tối** chuẩn bị hình cho trang chiếu tối: chữ, đường trục và vạch chia màu đen chuyển sang trắng, và mọi sắc xám khác cũng được đảo ngược (nền trắng thành đen, đường viền xám nhạt của chú giải thành xám đậm), trong khi các lớp giữ nguyên màu. Nhấp vào màu của một lớp để vẽ lớp đó bằng màu khác: đường hoặc điểm đánh dấu, thanh sai số và mục chú giải của lớp thay đổi, nhãn thì không, và ↺ khôi phục màu gốc. (Chỉ màu chính của lớp thay đổi: đường viền hoặc thanh sai số mà matplotlib vẽ bằng màu riêng vẫn giữ màu đó.) Một mục chú giải cho toàn bộ hình sẽ nhận màu mới khi mọi lớp mà nó gọi tên đều có màu đó. Trong **Tiêu đề và nhãn**, sửa chữ trong tiêu đề của một khung, nhãn trục của nó hoặc tiêu đề của hình (`fig.suptitle`): chúng được vẽ lại theo cách matplotlib vẽ chữ, bằng phông chữ DejaVu của nó, cùng kích thước và góc, và căn giữa (hoặc căn theo một đầu) tại chỗ chữ cũ. Công thức toán trong nhãn (`$…$`) được vẽ thành văn bản thường sau khi thay đổi, nên hãy nhập trực tiếp các ký hiệu như μ. Bản xem trước hiển thị hình đúng như khi hoàn tất. Tệp được lưu cùng các hình ảnh: để đổi tên các lớp, thay đổi bước hoặc màu của chúng, khôi phục một lớp, sửa tiêu đề và nhãn, hoặc thay đổi nền hay loại trang chiếu, nhấp chuột phải vào hình và chọn **Chỉnh sửa các lớp của hình…**.
- **Tạo đồ thị từ dữ liệu của hình** (PDF hoặc SVG): dữ liệu của các lớp được đưa vào một tập dữ liệu ("dữ liệu *hình*") liên kết với bản trình chiếu, và được vẽ bằng một đồ thị Parallax theo màu của hình (hoặc màu bạn đã chọn), có thể trỏ vào, đổi kiểu và chỉnh sửa như mọi đồ thị khác. Điểm đánh dấu, cột và thanh sai số được đưa vào chính xác; đường được đưa vào qua các điểm mà tệp dùng để vẽ chúng (matplotlib bỏ qua những điểm không làm thay đổi hình; lưu với `plt.rcParams['path.simplify'] = False` để giữ lại tất cả).

Để chú thích một hình được giữ nguyên, dùng **Chú thích** trong cùng trình chỉnh sửa: **+ Mũi tên** rồi nhấp vào một điểm để thêm chữ kèm mũi tên chỉ tới điểm đó, **+ Vòng** để khoanh tròn một điểm, hoặc **+ Hộp** rồi kéo qua một đoạn dữ liệu. Mỗi lần nhấp sẽ bắt vào điểm dữ liệu gần nhất, và chữ của mũi tên ban đầu là giá trị của điểm đó. Nhập chữ, chọn bước xuất hiện và biến mất (ban đầu là sau các lớp), và kéo chữ trên hình để di chuyển. Mỗi chú thích được ghim vào vị trí của nó trong dữ liệu, trong khung của nó, kể cả trên trục log. Trên trang chiếu, chú thích là văn bản, mũi tên và hình dạng thông thường trong nhóm của hình, nên có thể đổi kiểu như mọi đối tượng khác; khi mở lại, trình chỉnh sửa giữ nguyên các kiểu đó và vị trí chữ đã di chuyển, vẽ lại mũi tên để chỉ từ chỗ chữ.

Một hình có nhiều khung (`plt.subplots`, một khung lồng) được giữ nguyên sẽ liệt kê từng khung với các lớp bên dưới. Một khung xuất hiện và biến mất trọn vẹn (các trục, nhãn và tiêu đề của nó), và các lớp của nó chỉ hiển thị khi khung hiển thị; **Mỗi bước một lớp** đưa khung đầu tiên vào cùng trang chiếu, rồi đến các lớp của nó, rồi khung tiếp theo và các lớp của khung đó. Các khung được đặt tên theo tiêu đề, hoặc theo vị trí (trên bên trái, khung lồng). Các lớp được đặt tên theo chú giải của khung, hoặc nếu không có thì theo chú giải của toàn bộ hình (`fig.legend`), mà các mục cũng xuất hiện và biến mất: mỗi mục từ bước lớp đầu tiên nó gọi tên xuất hiện (trong bất kỳ khung nào) cho đến khi lớp cuối cùng biến mất, và khung chú giải hiển thị khi còn bất kỳ mục nào. Tiêu đề của chính hình được giữ nguyên như khi vẽ.

Đồ thị tạo từ dữ liệu của hình gồm một hệ trục, có vạch chia đánh số. Với hình có nhiều khung, chọn khung trong **Tạo đồ thị từ**: bất kỳ khung nào đọc được số liệu (trục dùng chung khiến một số khung không có), bắt đầu từ khung lớn nhất; tập dữ liệu được đặt tên theo hình và khung. Tệp PNG hoặc JPEG không có dữ liệu để đọc. Các vùng tô như `fill_between`, và hình ảnh như của `imshow`, bị bỏ qua, và hộp thoại sẽ thông báo điều đó.

## Định kiểu

- **Màu**: nhấp vào chấm bên cạnh một dòng.
- **Đường**: liền, nét đứt hoặc chấm chấm, và độ dày (trong tùy chọn của dòng). Bất đẳng thức chặt (`<`, `>`) luôn có biên nét đứt.
- **Tô** (cho miền tô màu, trong tùy chọn của nó): tô đặc, hoặc gạch chéo, các đường chéo theo màu của dòng trên một sắc nhạt hơn. Phần đuôi hoặc miền gạch chéo vẫn phân biệt được với phần tô đặc khi trang chiếu được in thang xám.
- **Điểm**: một nhãn, hoặc tọa độ của chúng.
- **Màu cho trang chiếu sáng hoặc tối**: đặt lưới, trục và số cho phù hợp với trang chiếu.
- **Nền**: mặc định trong suốt, để trang chiếu hiện ra phía sau đồ thị.

## Khung nhìn

Đặt phạm vi của **x** dưới bản xem trước, hoặc kéo bản xem trước để di chuyển và cuộn để thu phóng. Những gì bản xem trước hiển thị là khung nhìn ban đầu của trang chiếu. Với **Tỷ lệ bằng nhau**, một đơn vị có cùng độ dài trên cả hai trục và chiều cao theo chiều rộng. **Đặt lại** quay về −10 ≤ x ≤ 10. **Vừa với dữ liệu** hiển thị mọi hàng của các dòng dữ liệu trong đồ thị.

Trong **Thang đo**, mỗi trục có thể là **Tuyến tính** hoặc **Log**. Trục log đặt các lũy thừa của mười cách đều nhau, nên chỉ hiển thị giá trị dương, và các số của nó nằm tại 1, 10, 100, v.v. (với 2 đến 9 ở giữa khi bạn phóng to). Đường cong theo thang đo: `y = x^2` là một đường thẳng trên hai trục log.

Bạn cũng có thể bật hoặc tắt lưới, trục, số và thanh trượt, và ghi nhãn cho các trục.

## Trình chiếu

- Kéo để di chuyển, cuộn hoặc chụm để thu phóng, và nhấp đúp để phóng to.
- Di chuột lên một đường cong để đọc giá trị, hoặc lên một điểm dữ liệu để đọc hàng của nó.
- Nút ⟲ quay về khung nhìn ban đầu.

Bật **Khóa kéo và thu phóng** để cố định khung nhìn. Thanh trượt và các điểm kéo được vẫn hoạt động.

Trong PDF, đồ thị được vẽ ở trạng thái hoàn tất: mọi bước đều hiển thị, thanh trượt ở giá trị đã lưu.
