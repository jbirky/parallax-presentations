---
source: 96ed4067c7ad
---

# Mạng nơ-ron

Viết mạng dưới dạng văn bản, mỗi dòng một lớp. Parallax tự tính kích thước của mọi tensor và tham số của mọi lớp, đánh dấu kết nối không khớp, rồi vẽ mạng dưới dạng khối, tensor 3D, nơ-ron hoặc bảng tóm tắt. Nhấp vào một lớp để phóng to: vào các tensor của lớp đó, rồi vào các kênh và đơn vị của một tensor, rồi vào cách một đơn vị được tính, gồm tổng có trọng số và hàm kích hoạt của nó.

## Tạo mạng

1. Mở **Sơ đồ** trên thanh công cụ và nhấp **Mạng nơ-ron**.
2. Trình chỉnh sửa mở ra với LeNet-5. Bạn có thể sửa mạng này, hoặc chọn mạng khác trong **Bắt đầu từ…**: mạng kết nối đầy đủ cho MNIST, ResNet-18, U-Net, Transformer, Vision Transformer (ViT-B/16) hoặc bộ phân loại LSTM.
3. Nhấp **Chèn**.

Để sửa sau, hãy nhấp đúp vào sơ đồ, hoặc chọn sơ đồ rồi nhấp **Sửa mạng nơ-ron…** ở bảng bên phải.

## Viết đặc tả

Đặc tả nằm ở bên trái trình chỉnh sửa: mỗi dòng một lớp, hoặc nhiều lớp cách nhau bằng dấu phẩy. Tensor đi từ mỗi lớp sang lớp kế tiếp. Kích thước không gồm chiều batch và đặt kênh lên đầu, giống như PyTorch.

| Viết | Dùng cho |
|---|---|
| `784 -> 128 relu -> 10` | Một mạng kết nối đầy đủ trên một dòng: một đầu vào, rồi các lớp tuyến tính, mỗi lớp kèm những gì theo sau nó |
| `input 3x224x224` | Một ảnh. `input 784` là một vectơ, `input 64 tokens` là các id token, `input 50x300` là một chuỗi 50 vectơ, mỗi vectơ 300 chiều |
| `conv 64 k3 s2 p1` | 64 bộ lọc 3×3, bước 2, đệm 1. Ngoài ra còn có `same`, `d2` (độ giãn), `g32` (nhóm), `nobias` |
| `bn @main` | Đặt tên cho tensor mà lớp này tạo ra. Một dòng chỉ có `@r` sẽ đặt tên cho tensor tính đến lúc đó |
| `add @x`, `concat @e1` | Một kết nối phần dư, hoặc kết nối tắt của U-Net, nối tensor hiện tại với một tensor đã đặt tên. `addnorm @r` là Add & Norm của transformer |
| `from @x` | Bắt đầu một nhánh từ một tensor đã đặt tên, vẽ bên cạnh đường chính: một lối tắt chiếu, hoặc một nhánh của mô-đun Inception |
| `block "Encoder" x6 collapsed` … `end` | Một khối, được đóng khung với 6× bên cạnh và được tính sáu lần; `collapsed` vẽ khối thành một hộp cho đến khi được mở. Khối lặp lại phải trả về đúng kích thước mà nó nhận vào |
| `column "Decoder"` | Một chồng thứ hai bên cạnh chồng đầu tiên, có đầu vào riêng; `crossattn 8 @enc` đọc từ chồng đầu tiên |
| `turn` | Đưa mạng quay ngược lại theo hướng đã đi, căn các lớp thẳng hàng với các tensor mà chúng nhận vào: hình chữ U của U-Net |
| `"Label"` | Nội dung hiển thị trong hộp của lớp, thay cho tên được tạo tự động |
| `# …` | Chú thích |

Các lớp gồm `linear`, `conv`, `convT`, `maxpool`, `avgpool`, `gap`, `upsample`, `flatten`, `bn`, `ln`, `gn`, `dropout`, `relu`, `gelu`, `silu`, `sigmoid`, `tanh`, `leakyrelu`, `softmax`, `add`, `concat`, `addnorm`, `embed`, `pos`, `attn`, `crossattn`, `ffn`, `patch`, `cls`, `takecls`, `meanpool`, `lstm` và `gru`, cùng các tên gọi khác quen thuộc (`dense`, `fc`, `conv2d`, `mha`).

Bên dưới đặc tả, trình chỉnh sửa đếm số tham số của mạng, tức các tham số có thể huấn luyện theo cách PyTorch đếm. Mỗi lỗi, chẳng hạn kết nối tắt giữa hai tensor không khớp nhau, được liệt kê kèm dòng và cách sửa; nhấp vào lỗi để chọn dòng đó.

## Bốn chế độ xem

Bên dưới khung vẽ, hãy chọn cách vẽ:

- **Khối**: mỗi lớp một hộp, tô màu theo loại, với kích thước ghi trên các mũi tên. Mạng chạy xuống, lên (như trong bài báo Transformer) hoặc sang phải; một chuỗi dài chạy sang phải sẽ được ngắt thành nhiều dòng để lấp đầy trang chiếu. Kết nối tắt chạy dọc bên cạnh xuống một ⊕, các nhánh nằm trong làn riêng bên cạnh đường chính, và các khối được đóng khung. **Gộp chuẩn hóa và hàm kích hoạt** đưa BatchNorm, ReLU và Dropout vào lớp đứng trước chúng thành dòng thứ hai, như hình vẽ trong phần lớn các bài báo.
- **Tensor**: đầu ra của mỗi lớp là một khối 3D, có kích thước theo số kênh, chiều cao và chiều rộng, theo phong cách hình vẽ của AlexNet.
- **Nơ-ron**: mỗi đơn vị một hình tròn với đầy đủ các kết nối, dành cho các mạng kết nối đầy đủ nhỏ.
- **Bảng**: kích thước đầu ra và số tham số của mỗi lớp, kèm tổng cộng.

Nhấp vào một khối đang thu gọn để mở, và nhấp vào tên của một khối đang mở để đóng. Các khối giữ nguyên trạng thái mở hoặc đóng trên trang chiếu như khi bạn để lại.

## Phóng to

Nhấp vào một lớp để phóng to. Cấp mới mở rộng ra từ chỗ bạn đã nhấp, và đường dẫn phía trên cho phép quay lại; Esc thu nhỏ một cấp.

| Cấp | Nội dung hiển thị | Nhấp để đến |
|---|---|---|
| Lớp | Những gì đi vào, mỗi phép toán là một mũi tên có nhãn, những gì mỗi bước tạo ra, và những gì lớp học được ở bên dưới: bộ lọc và độ lệch của phép tích chập, γ và β của BatchNorm đã gộp, W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> và trọng số chú ý của cơ chế chú ý. Thẻ cho biết công thức của từng phép toán | Bất kỳ tensor nào |
| Tensor | Một vectơ dưới dạng các đơn vị, một ảnh dưới dạng lưới các kênh, một chuỗi hoặc ma trận trọng số dưới dạng bản đồ nhiệt | Một kênh hoặc một đơn vị |
| Kênh | Một bản đồ đặc trưng, mỗi đơn vị là một ô | Một đơn vị |
| Đơn vị | Các đầu vào, mỗi trọng số là một đường có độ dày theo độ lớn và màu theo dấu, đi vào Σ cùng độ lệch; tiếp đến là từng bước đã gộp; đồ thị hàm kích hoạt với z và f(z) của đơn vị này được đánh dấu; rồi đến đầu ra. Đơn vị của phép tích chập cho thấy vùng nó nhìn trên đầu vào, của max pool cho thấy đầu vào nào thắng, của softmax cho thấy tỉ lệ của nó so với các lớp khác | Một đầu vào: đơn vị đã tạo ra nó, ở lớp trước đó |

Nhấp ngược qua các đầu vào của một đơn vị sẽ lần theo một giá trị ngược về qua mạng, từng đơn vị một, tức là một lượt lan truyền xuôi được làm bằng tay.

Các giá trị chỉ mang tính minh họa và được ghi rõ như vậy. Trọng số là các số ngẫu nhiên có hạt giống cố định, bộ lọc tích chập có trung bình bằng không để bản đồ đặc trưng phản ứng với các cạnh, và mỗi lớp được tính chính xác từ lớp bên dưới ở những chỗ tính nhanh được, nhờ đó các cấp khớp với nhau. Trong LeNet-5, mọi con số, từ đầu vào đến xác suất các lớp, đều là một lượt lan truyền xuôi thực sự qua một mạng ngẫu nhiên.

Thẻ **Thẻ** ở bên phải mô tả thứ bạn đang trỏ vào, hoặc cấp bạn đang ở.

## Trên trang chiếu

Trên thẻ **Cài đặt**:

- **Tiêu đề**: tên của mạng, hiển thị trong thẻ và ở đầu đường dẫn.
- **Màu**, cho trang chiếu nền tối hoặc nền sáng.
- **Trên trang chiếu**: trang chiếu hiển thị toàn bộ mạng, hoặc bạn phóng to đến một chỗ rồi nhấp **Hiển thị cấp này trên trang chiếu** để dừng tại đó.
- **Khi trình chiếu**: với **Nhấp để phóng to**, trang chiếu khi trình chiếu hoạt động giống khung vẽ của trình chỉnh sửa: trỏ vào một lớp để xem thẻ, nhấp để phóng to, nhấp vào đường dẫn để quay ra. **Chỉ thẻ** giữ trang chiếu cố định.

## Dựng dần

Trên thẻ **Các bước**, hãy thêm các bước theo thứ tự xuất hiện:

- **Dựng từng lớp một**: mỗi lớp một bước trang chiếu.
- **Lan truyền xuôi** và **Lan truyền ngược**: mỗi loại lần lượt làm sáng các lớp theo thứ tự, mỗi lớp một bước trang chiếu; lan truyền ngược chạy từ đầu ra trở về bằng một màu khác.
- **Mở** hoặc **đóng** một khối.
- **Phóng to tại đây thành một bước**: phóng to đến một chỗ trên khung vẽ, rồi thêm bước này, và trang chiếu sẽ phóng to đến đó ở bước tương ứng. **Thu nhỏ về toàn mạng** đưa trở lại.

Một bước có khối hoặc vị trí không còn tồn tại sau khi chỉnh sửa sẽ được đánh dấu. Nhấp **Xem trước quá trình dựng** để đi qua từng bước giống như khi trình chiếu (→ và ←). **Bước đầu tiên tại bước trang chiếu**, ở bảng bên phải, đặt các bước này xen giữa các hiệu ứng khác của trang chiếu. Trong PDF, mỗi bước có một trang riêng, còn PowerPoint nhận sơ đồ ở trạng thái dừng.

## PyTorch

Thẻ **PyTorch** viết một `nn.Module` cho đặc tả: các khối lặp lại trở thành lớp riêng trong một `ModuleList`, các tensor đã đặt tên trở thành biến, và đầu ra bộ mã hóa của bộ giải mã được truyền vào dưới dạng đối số. **Sao chép mã** đưa mã vào bộ nhớ tạm.
