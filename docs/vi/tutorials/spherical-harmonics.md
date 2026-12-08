---
source: f59558649e51
---

# Hàm điều hòa cầu

Đặt các hàm điều hòa cầu Yₗᵐ và tổng của chúng lên trang chiếu: dưới dạng các thùy, một mặt cầu tô màu, một bề mặt dao động, một bản đồ bầu trời, hoặc cả bảng theo ℓ và m. Bạn có thể kéo để xoay hình trong khi trình chiếu, cho hình tự quay hoặc chuyển động như sóng, và đi qua từng bước với hình biến đổi dần sang hình kế tiếp.

## Thêm hàm điều hòa cầu

Mở **Sơ đồ** trên thanh công cụ rồi nhấp **Hàm điều hòa cầu**. Một Y₂¹ phức được đặt lên trang chiếu, vẽ dưới dạng các thùy tô màu theo pha, với màu hợp với nền trang chiếu. Mọi thiết lập khác nằm ở bảng bên phải. **Bắt đầu từ** có sẵn các hình mẫu: năm orbital d theo từng bước, bảng thực và bảng phức đến ℓ = 3, các đường nút trên mặt cầu, một ngôi sao đang dao động, một orbital lai sp³ được dựng từng số hạng, một chỏm cực với giới hạn dải tăng dần qua từng bước, và một bản đồ bầu trời ngẫu nhiên.

Khi phần tử đã được chọn, **kéo trên khung vẽ để xoay**, trục z luôn giữ thẳng đứng. **Giữ góc nhìn này** lưu góc đó làm góc khởi đầu; **Đặt lại góc nhìn** trở về mặc định. Để di chuyển phần tử, hãy kéo trước khi chọn nó, hoặc dùng các phím mũi tên.

## Hàm

| Hàm | Ý nghĩa |
|---|---|
| **Một hàm** | Một hàm điều hòa đơn: chọn ℓ, m và **Dạng**. **Phức** là Yₗᵐ; **Thực** cho các hàm điều hòa thực mà các nhà hóa học vẽ thành orbital, có tên s, p_x, d_xy, f_xyz… đến ℓ = 3. |
| **Tổng** | Một tổng do bạn nhập, chẳng hạn `(s + p_x + p_y + p_z)/2` hoặc `Y(2,1) - i Y(2,-1)`. |
| **Chỏm** | Một đĩa trên mặt cầu (bằng 1 bên trong, 0 bên ngoài) tại (θ₀, φ₀) với bán kính α, giới hạn ở ℓ ≤ ℓmax. Mép đĩa bị dao động (hiện tượng Gibbs), dao động càng mịn khi ℓmax tăng. |
| **Bầu trời ngẫu nhiên** | Một trường ngẫu nhiên có phổ công suất Cℓ ∝ ℓ⁻ⁿ đến ℓmax, giống bản đồ bức xạ phông vi sóng vũ trụ. **Lấy mẫu mới** tạo một mẫu khác. Tăng ℓmax sẽ thêm chi tiết mà không làm xê dịch các cấu trúc lớn. |

Trong một tổng nhập tay:

- `Y(2,1)` là phức hay thực tùy theo nút chuyển **Dạng**; `Y_2^1` và `Y_{2}^{-1}` luôn là phức; `Y_{2,-1}` luôn là thực.
- Tên orbital là hàm thực: `s`, `p_x`, `p_y`, `p_z`, `d_xy`, `d_yz`, `d_z2` (hoặc `d_{z^2}`), `d_xz`, `d_x2-y2`, và các orbital f như `f_xyz` và `f_z3`.
- Hệ số có thể là số thập phân, phân số, `i`, `sqrt(2)` và `pi`, và có thể nhân với một biểu thức trong ngoặc: `(s + p_z)/sqrt(2)`.

Dòng bên dưới ô nhập cho biết tổng đã được hiểu như thế nào. Không được dùng tích của hai hàm điều hòa, vì nó không phải là tổng các hàm điều hòa nếu không có hệ số Clebsch–Gordan, và cũng không được dùng một số đứng riêng.

## Hiển thị

**Hiển thị** chọn đại lượng được vẽ: chính giá trị **f** (có dấu khi là số thực, tô màu theo pha khi là số phức), phần thực hoặc phần ảo của nó, |f|, hoặc |f|².

| Chế độ xem | Nội dung được vẽ |
|---|---|
| **Thùy** | r = \|f(θ, φ)\|, hình quen thuộc trong sách giáo khoa, tô màu theo dấu, hoặc theo pha khi f là số phức. |
| **Mặt cầu** | Mặt cầu đơn vị tô màu theo f, kèm các đường nút. |
| **Hình dạng** | r = 1 + εf: một ngôi sao, giọt chất lỏng hoặc hạt nhân đang dao động. **Biên độ** đặt giá trị ε. |
| **Bản đồ** | Bản đồ chiếu Mollweide hoặc plate carrée. Đánh dấu **Kinh độ tăng về bên trái** để có bản đồ bầu trời. |
| **Bảng** | Mọi hàm điều hòa đến ℓ = 1 đến 5, mỗi hàng ứng với một ℓ, dưới dạng thùy hoặc mặt cầu. |

Màu sắc tùy thuộc vào loại giá trị. Giá trị thực có màu cam khi dương và màu xanh lam khi âm, chuyển qua màu xám trong các chế độ mặt cầu, hình dạng và bản đồ, để các nút được nhận ra là bằng 0. Giá trị phức được tô màu theo pha trên một vòng màu, bắt đầu từ cùng màu cam ở pha 0 và đến màu xanh lam ở π; trên mặt cầu và bản đồ, màu tối dần khi |f| tiến về 0. **Chú giải màu** ở góc cho biết bảng màu đang dùng.

**Chuyển động** cho hình **Tự quay** quanh trục z, hoặc chuyển động như **Sóng**, nhân với e^(−iωt): một Yₗᵐ phức sẽ lan truyền quanh trục, còn một hàm thực là sóng đứng tại chỗ. Khi tùy chọn giảm chuyển động được bật trong cài đặt hệ thống, hình sẽ đứng yên.

**Nhãn** đặt tên hàm ở góc trên bên trái, hoặc tên kèm công thức chính xác. Có thể tắt **Đường nút**, **Trục** và **Chú giải màu**.

## Công thức

Bên dưới các thiết lập, bảng hiển thị dạng tường minh chính xác của một hàm điều hòa đơn theo các quy ước hiện tại, chẳng hạn

Y₂¹(θ, φ) = −½ √(15/2π) sin θ cos θ e^(iφ)

Một hàm điều hòa thực còn có thêm dạng Descartes, chẳng hạn d_xy = ½ √(15/π) xy/r², và số lượng nút của nó. **Sao chép TeX** sao chép công thức. **Sao chép Python** sao chép một đoạn mã vẽ cùng hình đó bằng NumPy, SciPy và Matplotlib.

## Quy ước

θ là góc cực tính từ +z và φ là góc phương vị tính từ +x, như trong sách vật lý và hàm `sph_harm_y` của SciPy. Trong mục **Quy ước**:

- **Pha Condon–Shortley** (bật theo mặc định) là thừa số (−1)ᵐ trong Yₗᵐ với m > 0. Tắt đi để Yₗ⁻ᵐ là liên hợp phức của Yₗᵐ, như trong trắc địa học và một số sách hóa học.
- **Chuẩn hóa**: trực chuẩn (∫|Y|² dΩ = 1, như trong cơ học lượng tử), 4π (trắc địa học), bán chuẩn hóa Schmidt (4π/(2ℓ + 1), địa từ học), hoặc không chuẩn hóa (Pₗᵐ(cos θ) e^(imφ)).

Các hàm điều hòa thực là √2 (−1)ᵐ Re Yₗᵐ với m > 0 và √2 (−1)ᵐ Im Yₗ^|m| với m < 0, nên thùy dương của p_x luôn nằm trên +x dù dùng quy ước pha nào. Một hàm điều hòa đơn luôn được vẽ co giãn cho vừa khung; các quy ước làm thay đổi công thức của nó và trọng số của các số hạng trong một tổng.

## Các bước

Mỗi bước là một hình hoàn chỉnh: hàm, chế độ xem, đại lượng hiển thị, chuyển động và góc nhìn của nó, kèm chú thích bên dưới. Dải các bước trong bảng cho biết bước nào đang được chỉnh bằng các thiết lập, và khung vẽ hiển thị bước đó.

- **Thêm bước** đặt một bản sao của hình hiện tại ngay sau nó để bạn chỉnh sửa. **↑** và **↓** sắp xếp lại các bước, còn **Xóa** xóa một bước.
- **Dựng dần** tạo cả một chuỗi từ hình hiện tại: từng m với ℓ của nó; ℓ = 0, 1, … đến ℓ của nó; giới hạn dải 1, 2, 4, … cho chỏm hoặc bầu trời; hoặc một tổng thêm từng số hạng, được chuẩn hóa khi tăng dần.
- **Bước đầu tiên tại bước trang chiếu** đặt các bước vào giữa các hiệu ứng động khác của trang chiếu.

Khi chuyển sang một bước, hình sẽ biến đổi dần thành hình kế tiếp. Giữa bản đồ và hình 3D, hoặc khi chuyển sang hay rời khỏi bảng, hình sẽ mờ dần sang hình mới.

## In và xuất

- **PDF**: hình lúc mở ra và tại mỗi bước, ở trạng thái đứng yên, với độ phân giải gấp đôi màn hình.
- **HTML ngoại tuyến**: hoạt động như khi trình chiếu, không cần internet.
- **PowerPoint (.pptx)**: một ảnh của hình lúc mở ra, kèm tên dưới dạng văn bản thường.

Hình được vẽ bằng WebGL 2, có sẵn trong các trình duyệt hiện nay. Nơi WebGL 2 bị tắt, phần tử sẽ thông báo điều đó. Vì kéo dùng để xoay hình, phần tử này không thể có hành động nhấp riêng; tuy vậy, thao tác nhấp hoặc di chuột trên một phần tử khác vẫn có thể hiện hoặc ẩn nó.
