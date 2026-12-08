---
source: c00e86215957
---

# Bảng ký hiệu phương trình

Bảng ký hiệu phương trình là công cụ chọn ký hiệu trực quan được tích hợp trong trình soạn thảo LaTeX. Bạn có thể chèn ký hiệu toán học, chữ cái Hy Lạp và cấu trúc phương trình chỉ bằng cách nhấp chuột, không cần nhớ các lệnh LaTeX.

## Mở bảng ký hiệu phương trình

1. Thêm một phần tử **LaTeX** vào trang chiếu (từ menu thả xuống Văn bản trên thanh công cụ).
2. Nhấp đúp vào phần tử LaTeX để mở trình soạn thảo.
3. Bảng ký hiệu phương trình xuất hiện dưới dạng thanh có các thẻ ở cuối ngăn bên trái của trình soạn thảo, bên dưới vùng văn bản.

## Sử dụng bảng ký hiệu

1. Đặt con trỏ vào vị trí trong vùng văn bản LaTeX mà bạn muốn chèn ký hiệu.
2. Nhấp vào một **thẻ danh mục** (Hy Lạp, Toán tử, Quan hệ, v.v.).
3. Nhấp vào một **nút ký hiệu** để chèn lệnh LaTeX tương ứng tại vị trí con trỏ.
4. Ngăn xem trước ở bên phải sẽ cập nhật ngay lập tức.

Di chuột qua bất kỳ nút nào để xem lệnh LaTeX của nút đó trong chú thích.

## Danh mục

| Danh mục | Nội dung | Ví dụ |
|---|---|---|
| **Hy Lạp** | Chữ cái Hy Lạp viết thường và viết hoa | α β γ δ Σ Ω |
| **Toán tử** | Toán tử số học, giải tích và tập hợp | × ÷ ± ∇ ∂ ∞ |
| **Quan hệ** | Quan hệ bằng, bất đẳng thức và quan hệ tập hợp | ≠ ≤ ≥ ≈ ∝ ∈ ⊂ |
| **Mũi tên** | Mũi tên chỉ hướng | → ← ⇒ ⇔ ↦ |
| **Hàm** | Các hàm toán học thông dụng | sin cos tan log lim |
| **Dấu** | Dấu trang trí trên biến | x̂ x̄ x⃗ ẋ x̃ |
| **Cấu trúc** | Phân số, căn, ma trận, tích phân | frac, sqrt, sum, int, matrix, cases |
| **Khác** | Ký hiệu vật lý, logic và các ký hiệu khác | ℏ ℓ ⟨⟩ ∀ ∃ ∅ |

## Mẫu cấu trúc

Danh mục **Cấu trúc** chứa các mẫu chèn những cấu trúc LaTeX gồm nhiều phần:

- **Phân số**: `\frac{a}{b}` — thay `a` và `b` bằng nội dung của bạn
- **Căn bậc hai**: `\sqrt{x}`
- **Căn bậc n**: `\sqrt[n]{x}`
- **Tổng**: `\sum_{i=1}^{n}` — có cận dưới và cận trên
- **Tích phân**: `\int_{a}^{b}`
- **Ma trận**: `\begin{pmatrix} a & b \\ c & d \end{pmatrix}` — mẫu ma trận 2x2
- **Trường hợp**: `\begin{cases} a & \text{if } x > 0 \\ b & \text{otherwise} \end{cases}`

Sau khi chèn một cấu trúc, hãy chỉnh sửa các giá trị giữ chỗ trực tiếp trong vùng văn bản.

::: tip
Bạn có thể kết hợp việc nhấp vào bảng ký hiệu với gõ tay. Ví dụ: nhấp vào nút phân số để chèn `\frac{a}{b}`, sau đó chọn `a` và gõ tử số. Bảng ký hiệu chèn tại vị trí con trỏ, nên bạn có thể xây dựng các biểu thức phức tạp từng bước một.
:::

## Sử dụng với công thức toán nội dòng

Bảng ký hiệu phương trình cũng hữu ích khi chỉnh sửa các nút công thức toán nội dòng trong phần tử văn bản. Mặc dù bảng ký hiệu chỉ có trong hộp thoại trình soạn thảo LaTeX đầy đủ, bạn có thể:

1. Tạo một phần tử LaTeX chứa phương trình của bạn.
2. Sao chép mã nguồn LaTeX.
3. Dán vào một nút công thức toán nội dòng bằng trình soạn thảo công thức trong Bảng thuộc tính.
