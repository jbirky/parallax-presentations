---
source: ac0898a3fbb4
---

# LaTeX và công thức toán học

Trang này hướng dẫn chi tiết cách viết ký hiệu toán học và sơ đồ trong Parallax, từ các biểu thức nội dòng đơn giản đến những hình TikZ phức tạp.

## Chèn khối LaTeX

**Khối LaTeX** là một phần tử chuyên dụng trên trang chiếu dành cho công thức hiển thị riêng dòng và sơ đồ.

1. Mở **Chèn** trên thanh công cụ.
2. Trong mục **Toán và mã**, chọn **LaTeX và TikZ**.
3. Một phần tử LaTeX được đặt lên trang chiếu và **bảng soạn thảo LaTeX** mở ra ở phía bên phải.
4. Bảng này có hai ngăn: ngăn bên trái là trình soạn thảo, ngăn bên phải là bản xem trước trực tiếp.

Sau khi đóng bảng, bạn có thể di chuyển và đổi kích thước khối LaTeX như mọi phần tử khác.

### Ví dụ kết quả

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## Viết công thức hiển thị riêng dòng

Dùng các dấu phân cách LaTeX tiêu chuẩn cho công thức hiển thị riêng dòng. Tất cả các cách sau đều dùng được:

```latex
\[ E = mc^2 \]
```

```latex
\begin{equation}
  \oint_{\partial \Sigma} \mathbf{B} \cdot d\boldsymbol{\ell} = \mu_0 I_{\text{enc}}
\end{equation}
```

```latex
\begin{equation*}
  \hat{H} \left| \psi \right\rangle = E \left| \psi \right\rangle
\end{equation*}
```

### Phương trình nhiều dòng được căn thẳng hàng

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### Ma trận

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### Trường hợp (hàm từng khúc)

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## Dùng TikZ để vẽ sơ đồ

TikZJax chạy trong trình duyệt bằng WebAssembly. Hãy dùng môi trường `tikzpicture`:

### Sơ đồ nút đơn giản

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### Sơ đồ giao hoán

```latex
\begin{tikzpicture}
  \node (A) at (0,2) {$A$};
  \node (B) at (2,2) {$B$};
  \node (C) at (0,0) {$C$};
  \node (D) at (2,0) {$D$};
  \draw[->] (A) -- node[above] {$f$} (B);
  \draw[->] (A) -- node[left]  {$g$} (C);
  \draw[->] (B) -- node[right] {$h$} (D);
  \draw[->] (C) -- node[below] {$k$} (D);
\end{tikzpicture}
```

### Đồ thị / đường cong hàm số

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## Công thức nội dòng trong phần tử văn bản

Trong bất kỳ **hộp văn bản** nào, hãy đặt biểu thức giữa `$...$`:

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

Công thức nội dòng được hiển thị qua KaTeX khi bạn thoát khỏi trình soạn thảo văn bản (nhấn `Escape`).

## Các gói và lệnh KaTeX thông dụng

KaTeX hỗ trợ sẵn các gói LaTeX thông dụng nhất. Một số ví dụ:

| Gói / tính năng | Ví dụ |
|---|---|
| `amsmath` | `\begin{align}`, `\begin{cases}`, `\text{}` |
| `amssymb` | `\mathbb{R}`, `\mathcal{L}`, `\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`, `\boldsymbol{\mu}` |
| `physics` (một phần) | `\bra{}`, `\ket{}`, `\braket{}` |
| `cancel` | `\cancel{x}`, `\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`, `\pu{9.81 m/s^2}` |

Xem [bảng hỗ trợ của KaTeX](https://katex.org/docs/support_table.html) để có danh sách đầy đủ các hàm được hỗ trợ.

### Phương trình hóa học

`\ce{…}`, thuộc gói mhchem, dùng để viết công thức và phản ứng hóa học, còn `\pu{…}` dùng để viết đơn vị vật lý:

| Bạn gõ | Bạn nhận được |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | một cân bằng, với ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | cacbon-14, kèm số khối và số hiệu nguyên tử |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | một điều kiện phía trên mũi tên |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

Các lệnh này dùng được ở mọi nơi có công thức toán: công thức nội dòng trong hộp văn bản, khối LaTeX, phương trình và nhãn sơ đồ, cả trong trình soạn thảo lẫn khi trình chiếu. Ngoại lệ là trình soạn thảo sơ đồ TikZ, vì nhãn trong đó được viết cho LaTeX, vốn cần `\usepackage{mhchem}`. Với cấu trúc 3D, hãy xem [Phân tử](/tutorials/molecules).

## Khắc phục sự cố hiển thị

**Lỗi "Unknown command" trong bản xem trước**
Lệnh này không được KaTeX hỗ trợ. Hãy tra bảng hỗ trợ của KaTeX và tìm lệnh tương đương. Ví dụ: dùng `\mathbf` thay cho `\bm`.

**Phương trình hiển thị nhưng bị cắt mất một phần**
Phần tử khối LaTeX quá nhỏ. Hãy đổi kích thước bằng cách kéo các tay nắm ở góc.

**Sơ đồ TikZ trống (không có kết quả, không có lỗi)**
- Đảm bảo bạn có `\begin{tikzpicture}` và `\end{tikzpicture}`.
- Một số thư viện TikZ (`tikz-cd`, `pgfplots`) có thể không có trong TikZJax. Hãy thử xóa các lệnh `\usetikzlibrary{...}` nếu bạn đã thêm, vì TikZ cơ bản vẫn hoạt động mà không cần chúng.

**Công thức nội dòng không hiển thị sau khi gõ**
Trước tiên, hãy nhấn `Escape` để thoát khỏi trình soạn thảo văn bản. Công thức nội dòng chỉ hiển thị ở chế độ xem.
