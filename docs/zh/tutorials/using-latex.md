---
source: ac0898a3fbb4
---

# LaTeX 与数学公式

本页深入介绍如何在 Parallax 中编写数学符号和示意图，从简单的行内表达式到复杂的 TikZ 图形。

## 插入 LaTeX 块

**LaTeX 块**是专门用于行间公式和示意图的幻灯片元素。

1. 在工具栏中打开 **插入**。
2. 在 **公式与代码** 下，选择 **LaTeX 和 TikZ**。
3. 幻灯片上会放置一个 LaTeX 元素，右侧随即打开 **LaTeX 编辑面板**。
4. 面板分为两栏：左栏是编辑器，右栏是实时预览。

关闭面板后，可以像其他元素一样移动 LaTeX 块并调整其大小。

### 输出示例

<div style="border: 1px solid #333; border-radius: 8px; overflow: hidden; margin: 16px 0;">
  <iframe src="/parallax-presentations/demos/latex-equation.html" style="width:100%;height:100px;border:none"></iframe>
</div>

## 编写行间公式

使用标准的 LaTeX 定界符编写行间公式。以下写法均可使用：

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

### 对齐的多行公式

```latex
\begin{align}
  \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
  \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t}
\end{align}
```

### 矩阵

```latex
\[
  \mathbf{A} = \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix},
  \quad
  \det(\mathbf{A}) = a_{11}a_{22} - a_{12}a_{21}
\]
```

### 分段函数

```latex
\[
  f(x) = \begin{cases}
    x^2 & \text{if } x \geq 0 \\
    -x  & \text{if } x < 0
  \end{cases}
\]
```

## 使用 TikZ 绘制示意图

TikZJax 借助 WebAssembly 在浏览器中运行。请使用 `tikzpicture` 环境：

### 简单节点图

```latex
\begin{tikzpicture}[>=stealth, node distance=2.5cm]
  \node[circle, draw] (x) {$x$};
  \node[circle, draw, right of=x] (f) {$f$};
  \node[circle, draw, right of=f] (y) {$y$};
  \draw[->] (x) -- (f) node[midway, above] {\small input};
  \draw[->] (f) -- (y) node[midway, above] {\small output};
\end{tikzpicture}
```

### 交换图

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

### 绘图 / 函数曲线

```latex
\begin{tikzpicture}[scale=1.2]
  \draw[->] (-0.2,0) -- (3.5,0) node[right] {$x$};
  \draw[->] (0,-0.2) -- (0,2.5) node[above] {$y$};
  \draw[domain=0:3, smooth, thick, blue] plot (\x, {exp(-\x)*2});
  \node at (2.5,1.2) [blue] {$y=2e^{-x}$};
\end{tikzpicture}
```

## 文字元素中的行内公式

在任意 **文本框** 中，用 `$...$` 包围表达式：

- `The variance is $\sigma^2 = \frac{1}{N}\sum_i (x_i - \mu)^2$.`
- `Set $\alpha = 0.05$ for a 95% confidence interval.`

退出文本编辑器（按 `Escape`）后，行内公式会通过 KaTeX 渲染。

## 常用 KaTeX 宏包和命令

KaTeX 内置支持最常用的 LaTeX 宏包。部分示例：

| 宏包 / 功能 | 示例 |
|---|---|
| `amsmath` | `\begin{align}`、`\begin{cases}`、`\text{}` |
| `amssymb` | `\mathbb{R}`、`\mathcal{L}`、`\varnothing` |
| `boldsymbol` | `\boldsymbol{\theta}`、`\boldsymbol{\mu}` |
| `physics`（部分） | `\bra{}`、`\ket{}`、`\braket{}` |
| `cancel` | `\cancel{x}`、`\bcancel{x}` |
| `color` | `\color{red}{x}` |
| `mhchem` | `\ce{H2O}`、`\pu{9.81 m/s^2}` |

完整的支持函数列表请参阅 [KaTeX 支持表](https://katex.org/docs/support_table.html)。

### 化学方程式

mhchem 宏包中的 `\ce{…}` 用于书写化学式和化学反应，`\pu{…}` 用于书写物理单位：

| 输入 | 效果 |
|---|---|
| `\ce{H2O}` | H₂O |
| `\ce{2H2 + O2 -> 2H2O}` | 2H₂ + O₂ → 2H₂O |
| `\ce{N2 + 3H2 <=> 2NH3}` | 平衡反应，带 ⇌ |
| `\ce{SO4^2-}` | SO₄²⁻ |
| `\ce{^{14}_{6}C}` | 碳-14，带质量数和原子序数 |
| `\ce{CaCO3 ->[\Delta] CaO + CO2}` | 箭头上方标注条件 |
| `\pu{25 kJ mol-1}` | 25 kJ mol⁻¹ |

凡是能使用公式的地方都能使用它们：文本框中的行内公式、LaTeX 块、方程和示意图标签，在编辑器中和演示时均可。TikZ 示意图编辑器是例外，因为其标签是为 LaTeX 编写的，需要 `\usepackage{mhchem}`。如需三维结构，请参阅[分子](/tutorials/molecules)。

## 渲染问题排查

**预览中出现“Unknown command”错误**
KaTeX 不支持该命令。请查阅 KaTeX 支持表并寻找等效命令。例如，用 `\mathbf` 代替 `\bm`。

**公式已渲染但显示不全**
LaTeX 块元素太小。拖动角上的控点调整其大小。

**TikZ 示意图空白（无输出，也无错误）**
- 确认已写上 `\begin{tikzpicture}` 和 `\end{tikzpicture}`。
- 部分 TikZ 库（`tikz-cd`、`pgfplots`）在 TikZJax 中可能不可用。如果添加了 `\usetikzlibrary{...}` 调用，请尝试将其删除——基本的 TikZ 无需这些库即可使用。

**输入后行内公式未渲染**
请先按 `Escape` 退出文本编辑器。行内公式仅在查看模式下渲染。
